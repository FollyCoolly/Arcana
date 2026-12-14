pub mod application;
mod commands;
pub mod domain;
pub mod models;
pub mod storage;

use sha2::{Digest, Sha256};
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr};
use std::path::PathBuf;
use std::sync::{
    atomic::{AtomicUsize, Ordering},
    Arc,
};
use std::time::Duration;
use tauri::{Emitter, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

#[cfg(target_os = "macos")]
mod macos {
    use objc2_app_kit::{NSNormalWindowLevel, NSStatusWindowLevel};

    /// Raise the window above the macOS menu bar (level 25 = NSStatusWindowLevel).
    pub fn raise_above_menu_bar(window: &tauri::WebviewWindow) {
        if let Ok(ns_ptr) = window.ns_window() {
            let ns_window = ns_ptr as *const objc2_app_kit::NSWindow;
            unsafe { &*ns_window }.setLevel(NSStatusWindowLevel);
        }
    }

    /// Restore the window to normal level.
    pub fn restore_window_level(window: &tauri::WebviewWindow) {
        if let Ok(ns_ptr) = window.ns_window() {
            let ns_window = ns_ptr as *const objc2_app_kit::NSWindow;
            unsafe { &*ns_window }.setLevel(NSNormalWindowLevel);
        }
    }
}

fn is_forbidden_ipv4(ip: Ipv4Addr) -> bool {
    let octets = ip.octets();
    ip.is_private()
        || ip.is_loopback()
        || ip.is_link_local()
        || ip.is_broadcast()
        || ip.is_documentation()
        || ip.is_unspecified()
        || ip.is_multicast()
        || octets[0] == 0
        || (octets[0] == 100 && (octets[1] & 0b1100_0000) == 64)
}

fn is_forbidden_ipv6(ip: Ipv6Addr) -> bool {
    let first = ip.segments()[0];
    let is_unique_local = (first & 0xfe00) == 0xfc00;
    let is_unicast_link_local = (first & 0xffc0) == 0xfe80;
    ip.is_loopback()
        || ip.is_unspecified()
        || ip.is_multicast()
        || is_unique_local
        || is_unicast_link_local
        || ip.to_ipv4_mapped().is_some_and(is_forbidden_ipv4)
}

fn validate_proxy_url(raw: &str) -> Result<reqwest::Url, &'static str> {
    let url = reqwest::Url::parse(raw).map_err(|_| "invalid URL")?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("unsupported URL scheme");
    }
    if !url.username().is_empty() || url.password().is_some() {
        return Err("credentials are not allowed in proxy URL");
    }
    let Some(host) = url.host_str() else {
        return Err("missing host");
    };
    let normalized = host.trim_end_matches('.').to_ascii_lowercase();
    if normalized.is_empty()
        || normalized == "localhost"
        || normalized.ends_with(".localhost")
        || normalized.ends_with(".local")
        || normalized.ends_with(".internal")
    {
        return Err("forbidden host");
    }
    let ip_candidate = normalized.trim_start_matches('[').trim_end_matches(']');
    if let Ok(ip) = ip_candidate.parse::<IpAddr>() {
        let forbidden = match ip {
            IpAddr::V4(v4) => is_forbidden_ipv4(v4),
            IpAddr::V6(v6) => is_forbidden_ipv6(v6),
        };
        if forbidden {
            return Err("forbidden IP address");
        }
    }
    Ok(url)
}

fn infer_referer(url: &reqwest::Url) -> Option<&'static str> {
    let host = url.host_str()?.trim_end_matches('.').to_ascii_lowercase();
    if host == "doubanio.com" || host.ends_with(".doubanio.com") {
        Some("https://movie.douban.com/")
    } else {
        None
    }
}

fn url_to_cache_path(cache_dir: &std::path::Path, url: &reqwest::Url) -> PathBuf {
    let digest = Sha256::digest(url.as_str().as_bytes());
    let mut hash = String::with_capacity(digest.len() * 2);
    for byte in digest {
        use std::fmt::Write as _;
        let _ = write!(&mut hash, "{byte:02x}");
    }
    let ext = url
        .path()
        .rsplit('/')
        .next()
        .and_then(|segment| segment.rsplit_once('.'))
        .map(|(_, ext)| ext.to_ascii_lowercase())
        .filter(|ext| {
            matches!(
                ext.as_str(),
                "jpg" | "jpeg" | "png" | "webp" | "gif" | "avif"
            )
        })
        .unwrap_or_else(|| "jpg".to_string());
    cache_dir.join(format!("{hash}.{ext}"))
}

fn write_cache_atomically(cache_path: &std::path::Path, bytes: &[u8]) {
    let temp_path = cache_path.with_extension(format!("{}.tmp", uuid::Uuid::now_v7()));
    if std::fs::write(&temp_path, bytes).is_ok() && std::fs::rename(&temp_path, cache_path).is_err()
    {
        let _ = std::fs::remove_file(&temp_path);
    }
}

fn do_fetch(
    client: &reqwest::blocking::Client,
    url: &reqwest::Url,
) -> Result<(u16, String, Vec<u8>), String> {
    let mut req = client.get(url.clone());
    if let Some(referer) = infer_referer(url) {
        req = req.header("Referer", referer);
    }
    let resp = req.send().map_err(|e| e.to_string())?;
    let content_type = resp
        .headers()
        .get("content-type")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("image/jpeg")
        .to_string();
    let status = resp.status().as_u16();
    let bytes = resp.bytes().map_err(|e| e.to_string())?;
    Ok((status, content_type, bytes.to_vec()))
}

fn resolve_cache_dir() -> PathBuf {
    let settings = storage::settings::load_settings();
    let base_dir = settings
        .runtime_dir
        .as_deref()
        .map(storage::settings::expand_tilde)
        .or_else(storage::settings::default_runtime_dir)
        .unwrap_or_else(|| std::env::temp_dir().join("arcana"));
    let cache = base_dir.join("imgcache");
    let _ = std::fs::create_dir_all(&cache);
    cache
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let redirect_policy = reqwest::redirect::Policy::custom(|attempt| {
        if attempt.previous().len() >= 5 {
            return attempt.error("too many redirects");
        }
        if let Err(reason) = validate_proxy_url(attempt.url().as_str()) {
            return attempt.error(reason);
        }
        attempt.follow()
    });
    let proxy_client = Arc::new(
        reqwest::blocking::Client::builder()
            .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
            .timeout(Duration::from_secs(15))
            .redirect(redirect_policy)
            .build()
            .expect("Failed to build HTTP client"),
    );
    let inflight = Arc::new(AtomicUsize::new(0));
    let cache_dir = Arc::new(resolve_cache_dir());
    const MAX_CONCURRENT: usize = 8;

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .register_asynchronous_uri_scheme_protocol("imgproxy", move |_ctx, request, responder| {
            let uri = request.uri().to_string();
            let encoded = match uri.find("localhost/") {
                Some(pos) => &uri[pos + "localhost/".len()..],
                None => {
                    responder.respond(
                        tauri::http::Response::builder()
                            .status(400)
                            .body(b"Bad request".to_vec())
                            .unwrap(),
                    );
                    return;
                }
            };
            let decoded_url = percent_encoding::percent_decode_str(encoded)
                .decode_utf8_lossy()
                .to_string();
            let target_url = match validate_proxy_url(&decoded_url) {
                Ok(url) => url,
                Err(reason) => {
                    responder.respond(
                        tauri::http::Response::builder()
                            .status(400)
                            .body(reason.as_bytes().to_vec())
                            .unwrap(),
                    );
                    return;
                }
            };

            let client = Arc::clone(&proxy_client);
            let counter = Arc::clone(&inflight);
            let cache = Arc::clone(&cache_dir);

            std::thread::spawn(move || {
                let cache_path = url_to_cache_path(&cache, &target_url);

                // Serve from disk cache if available
                if cache_path.exists() {
                    if let Ok(bytes) = std::fs::read(&cache_path) {
                        let ext = cache_path
                            .extension()
                            .and_then(|e| e.to_str())
                            .unwrap_or("jpg");
                        let ct = match ext {
                            "png" => "image/png",
                            "webp" => "image/webp",
                            "gif" => "image/gif",
                            "avif" => "image/avif",
                            _ => "image/jpeg",
                        };
                        responder.respond(
                            tauri::http::Response::builder()
                                .status(200)
                                .header("Content-Type", ct)
                                .body(bytes)
                                .unwrap(),
                        );
                        return;
                    }
                }

                // Wait until a slot is available
                loop {
                    let current = counter.load(Ordering::Relaxed);
                    if current < MAX_CONCURRENT
                        && counter
                            .compare_exchange(
                                current,
                                current + 1,
                                Ordering::AcqRel,
                                Ordering::Relaxed,
                            )
                            .is_ok()
                    {
                        break;
                    }
                    std::thread::sleep(Duration::from_millis(50));
                }

                // Try up to 2 times
                let result = do_fetch(&client, &target_url).or_else(|_| {
                    std::thread::sleep(Duration::from_secs(1));
                    do_fetch(&client, &target_url)
                });

                counter.fetch_sub(1, Ordering::AcqRel);

                match result {
                    Ok((status, content_type, bytes)) => {
                        // Write to cache (only for successful image responses)
                        if status == 200 && content_type.to_ascii_lowercase().starts_with("image/")
                        {
                            write_cache_atomically(&cache_path, &bytes);
                        }
                        responder.respond(
                            tauri::http::Response::builder()
                                .status(status)
                                .header("Content-Type", &content_type)
                                .body(bytes)
                                .unwrap(),
                        );
                    }
                    Err(e) => {
                        eprintln!("[imgproxy] Failed: {} — {}", target_url, e);
                        responder.respond(
                            tauri::http::Response::builder()
                                .status(502)
                                .body(b"Fetch failed".to_vec())
                                .unwrap(),
                        );
                    }
                }
            });
        })
        .setup(|app| {
            let runtime =
                application::ArcanaRuntime::from_settings(&storage::settings::load_settings())?;
            runtime.ensure_initialized().map_err(|error| {
                let mut message = error.to_string();
                for issue in error.validation_issues.iter().take(8) {
                    message.push_str(&format!(
                        "\n  {} [{}]: {}",
                        issue.path, issue.code, issue.message
                    ));
                }
                std::io::Error::other(message)
            })?;
            app.manage(runtime);

            let window = app.get_webview_window("main").unwrap();

            let _ = window.set_decorations(false);
            let _ = window.set_shadow(false);

            // 填满主显示器（伪全屏，不触发 OS 全屏动画）
            let fit_to_primary = |w: &tauri::WebviewWindow| {
                if let Ok(Some(monitor)) = w.primary_monitor() {
                    let size = monitor.size();
                    let pos = monitor.position();
                    let _ = w.set_position(tauri::PhysicalPosition::new(pos.x, pos.y));
                    let _ = w.set_size(tauri::PhysicalSize::new(size.width, size.height));
                }
            };

            // 启动时就贴合主屏，避免第一次召唤前尺寸是 1200x800
            fit_to_primary(&window);

            // 分辨率/DPI 变化时重新贴合（不监听 Moved，避免自调用循环）
            let window_for_events = window.clone();
            window.on_window_event(move |event| {
                if let tauri::WindowEvent::ScaleFactorChanged { .. } = event {
                    fit_to_primary(&window_for_events);
                }
            });

            // 注册全局快捷键 Cmd+Shift+R (macOS) 或 Ctrl+Shift+R (Windows/Linux)
            #[cfg(target_os = "macos")]
            let shortcut = "Command+Shift+R";

            #[cfg(not(target_os = "macos"))]
            let shortcut = "Ctrl+Shift+R";

            app.global_shortcut()
                .on_shortcut(shortcut, move |_app, _shortcut, event| {
                    // 只在按键按下时触发，避免释放时也触发
                    if event.state == ShortcutState::Pressed {
                        if window.is_visible().unwrap_or(false) {
                            #[cfg(target_os = "macos")]
                            macos::restore_window_level(&window);
                            #[cfg(not(target_os = "macos"))]
                            let _ = window.set_always_on_top(false);
                            let _ = window.hide();
                        } else {
                            fit_to_primary(&window);
                            #[cfg(target_os = "macos")]
                            macos::raise_above_menu_bar(&window);
                            #[cfg(not(target_os = "macos"))]
                            let _ = window.set_always_on_top(true);
                            let _ = window.show();
                            let _ = window.set_focus();
                            let _ = window.emit("arcana://summoned", ());
                        }
                    }
                })?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::data_platform::load_status_dashboard,
            commands::data_platform::select_status_dimension,
            commands::data_platform::clear_status_dimension,
            commands::data_platform::load_achievement_dashboard,
            commands::data_platform::set_achievement_achieved,
            commands::data_platform::revoke_achievement_state,
            commands::data_platform::load_skill_dashboard,
            commands::data_platform::load_pack_asset,
            commands::weather::get_weather,
            commands::items::load_items,
            commands::gallery::load_gallery,
            commands::missions::load_mission_dashboard,
            commands::missions::load_mission_menu_dashboard,
            commands::missions::complete_mission,
            commands::missions::archive_mission,
            commands::missions::accept_mission_suggestion,
            commands::missions::reject_mission_suggestion,
            commands::missions::select_mission_dashboard_slot,
            commands::missions::clear_mission_dashboard_slot,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::Path;

    #[test]
    fn validate_proxy_url_allows_public_http_and_https() {
        assert!(
            validate_proxy_url("https://img1.doubanio.com/view/subject/l/public/s123.jpg?v=1")
                .is_ok()
        );
        assert!(validate_proxy_url("http://example.com/cover.webp").is_ok());
    }

    #[test]
    fn validate_proxy_url_rejects_non_http_and_local_targets() {
        for rejected in [
            "file:///etc/passwd",
            "ftp://example.com/image.jpg",
            "javascript:alert(1)",
            "http://localhost/image.jpg",
            "http://sub.localhost/image.jpg",
            "http://127.0.0.1/image.jpg",
            "http://10.0.0.1/image.jpg",
            "http://172.16.0.1/image.jpg",
            "http://192.168.1.1/image.jpg",
            "http://169.254.169.254/latest/meta-data/",
            "http://[::1]/image.jpg",
            "http://[fe80::1]/image.jpg",
            "http://[fc00::1]/image.jpg",
            "https://user:pass@example.com/image.jpg",
        ] {
            assert!(
                validate_proxy_url(rejected).is_err(),
                "expected '{rejected}' to be rejected"
            );
        }
    }

    #[test]
    fn infer_referer_matches_only_doubanio_hosts() {
        let douban = validate_proxy_url(
            "https://img9.doubanio.com/view/photo/s_ratio_poster/public/p1.webp",
        )
        .unwrap();
        let apex = validate_proxy_url("https://doubanio.com/a.jpg").unwrap();
        let spoofed_host = validate_proxy_url("https://evil-doubanio.com/a.jpg").unwrap();
        let query_mention =
            validate_proxy_url("https://example.com/img.jpg?ref=doubanio.com").unwrap();

        assert_eq!(infer_referer(&douban), Some("https://movie.douban.com/"));
        assert_eq!(infer_referer(&apex), Some("https://movie.douban.com/"));
        assert_eq!(infer_referer(&spoofed_host), None);
        assert_eq!(infer_referer(&query_mention), None);
    }

    #[test]
    fn url_to_cache_path_uses_deterministic_sha256_and_safe_extension() {
        let dir = Path::new("/tmp/cache");
        let with_query =
            validate_proxy_url("https://img1.doubanio.com/cover.PNG?size=large&v=2").unwrap();
        let path_a = url_to_cache_path(dir, &with_query);
        let path_b = url_to_cache_path(dir, &with_query);
        assert_eq!(path_a, path_b);
        assert_eq!(path_a.extension().and_then(|e| e.to_str()), Some("png"));
        assert_eq!(
            path_a.file_stem().and_then(|s| s.to_str()).map(str::len),
            Some(64)
        );

        let unknown_ext = validate_proxy_url("https://example.com/image.php?id=1").unwrap();
        assert_eq!(
            url_to_cache_path(dir, &unknown_ext)
                .extension()
                .and_then(|e| e.to_str()),
            Some("jpg")
        );

        let no_ext = validate_proxy_url("https://example.com/images/12345").unwrap();
        assert_eq!(
            url_to_cache_path(dir, &no_ext)
                .extension()
                .and_then(|e| e.to_str()),
            Some("jpg")
        );
    }
}
