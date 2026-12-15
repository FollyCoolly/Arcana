// Keep layout reads and animation frames local to the mounted list.
export function createItemFan(trackLayout: () => void) {
    let rowRefs = $state<(HTMLElement | undefined)[]>([]);
    let listRef = $state<HTMLElement | undefined>(undefined);
    let scrollRatio = $state(0);
    let thumbRatio = $state(1);

    let rafId = 0;

    function updateFanEffect() {
        if (!listRef) return;
        const rect = listRef.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const halfH = rect.height / 2;
        if (halfH === 0) return;

        for (const row of rowRefs) {
            if (!row) continue;
            const rr = row.getBoundingClientRect();
            const mid = rr.top + rr.height / 2;
            const t = Math.max(-1.2, Math.min(1.2, (mid - centerY) / halfH));
            const abs = Math.abs(t);

            // Scale: 1.0 at center → 0.8 at edges (mild perspective)
            const scale = 1.0 - abs * 0.2;
            // Fan rotation: radiate from left to right
            const rotate = t * 12;
            row.style.transform = `scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
            const hideThreshold = t < 0 ? 0.7 : 0.45;
            if (abs > hideThreshold) {
                row.style.visibility = "hidden";
                row.style.pointerEvents = "none";
            } else {
                row.style.visibility = "visible";
                row.style.pointerEvents = "";
            }
        }
    }

    function updateScrollIndicator() {
        if (!listRef) return;
        const max = listRef.scrollHeight - listRef.clientHeight;
        scrollRatio = max > 0 ? listRef.scrollTop / max : 0;
        thumbRatio =
            listRef.scrollHeight > 0
                ? Math.min(1, listRef.clientHeight / listRef.scrollHeight)
                : 1;
    }

    function onListScroll() {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            updateFanEffect();
            updateScrollIndicator();
        });
    }

    // Wire up scroll listener
    $effect(() => {
        const el = listRef;
        if (!el) return;
        el.addEventListener("scroll", onListScroll, { passive: true });
        return () => {
            el.removeEventListener("scroll", onListScroll);
            cancelAnimationFrame(rafId);
        };
    });

    $effect(() => {
        if (!listRef) return;
        trackLayout();
        updateFanEffect();
        updateScrollIndicator();
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => {
                updateFanEffect();
                updateScrollIndicator();
            });
        });
        return () => cancelAnimationFrame(frame);
    });

    return {
        get list() { return listRef; },
        set list(element: HTMLElement | undefined) { listRef = element; },
        rows: rowRefs,
        get scrollRatio() { return scrollRatio; },
        get thumbRatio() { return thumbRatio; },
    };
}
