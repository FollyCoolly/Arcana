<script lang="ts">
    import { onMount } from "svelte";
    import { latestDashboard } from "$lib/utils/dashboard";
    import { invoke } from "@tauri-apps/api/core";
    import type { UnlistenFn } from "@tauri-apps/api/event";
    import { getCurrentWindow } from "@tauri-apps/api/window";
    import Calendar from "$lib/Calendar.svelte";
    import MainMenu from "$lib/screens/main/MainMenu.svelte";
    import MissionBoard from "$lib/screens/main/MissionBoard.svelte";
    import { DEFAULT_FOCUS_INDEX, MENU_ITEMS, type MenuItem } from "$lib/screens/main/menu";
    import type { StatusData } from "$lib/types/status";
    import type { AchievementData } from "$lib/types/achievement";
    import type { MissionMenuDashboardData } from "$lib/types/mission";

    import StatusScreen from "$lib/screens/StatusScreen.svelte";
    import AchievementsScreen from "$lib/screens/AchievementsScreen.svelte";
    import SkillsScreen from "$lib/screens/SkillsScreen.svelte";
    import ItemsScreen from "$lib/screens/ItemsScreen.svelte";
    import GalleryScreen from "$lib/screens/GalleryScreen.svelte";
    import MissionsScreen from "$lib/screens/MissionsScreen.svelte";

    type MenuScreen = "main" | MenuItem["id"];
    let currentScreen = $state<MenuScreen>("main");
    let focusedMenuIndex = $state(DEFAULT_FOCUS_INDEX);
    let menuFeedback = $state<string | null>(null);

    // Shared data: preloaded on mount, passed to screen components
    let statusData = $state<StatusData | null>(null);
    let summonGeneration = 0;
    let achievementData = $state<AchievementData | null>(null);
    let missionMenuData = $state<MissionMenuDashboardData | null>(null);

    let menuFeedbackTimer: ReturnType<typeof setTimeout> | null = null;
    let unlistenSummonEvent: UnlistenFn | null = null;

    function resetToMainMenu() {
        currentScreen = "main";
        focusedMenuIndex = DEFAULT_FOCUS_INDEX;
        menuFeedback = null;
    }

    function setMenuFeedback(message: string) {
        menuFeedback = message;

        if (menuFeedbackTimer) {
            clearTimeout(menuFeedbackTimer);
        }

        menuFeedbackTimer = setTimeout(() => {
            menuFeedback = null;
            menuFeedbackTimer = null;
        }, 1600);
    }

    function isMenuItemSelectable(item: MenuItem | undefined): boolean {
        return !!item && item.enabled;
    }

    function setFocusedMenuIndex(index: number) {
        if (isMenuItemSelectable(MENU_ITEMS[index])) {
            focusedMenuIndex = index;
        }
    }

    function moveMenuFocus(offset: number) {
        const itemCount = MENU_ITEMS.length;
        if (itemCount === 0) return;

        let nextIndex = focusedMenuIndex;
        for (let i = 0; i < itemCount; i += 1) {
            nextIndex = (nextIndex + offset + itemCount) % itemCount;
            if (isMenuItemSelectable(MENU_ITEMS[nextIndex])) {
                focusedMenuIndex = nextIndex;
                return;
            }
        }
    }

    async function hideInterface() {
        resetToMainMenu();
        try {
            await getCurrentWindow().hide();
        } catch (error) {
            setMenuFeedback("Hide failed");
            console.error("Failed to hide window", error);
        }
    }

    function goBack() {
        currentScreen = "main";
    }

    async function activateMenuItem(index: number) {
        if (currentScreen !== "main") return;

        const item = MENU_ITEMS[index];
        if (!item || !isMenuItemSelectable(item)) return;

        focusedMenuIndex = index;

        // For skills, also preload achievement data
        if (item.id === "skills" && !achievementData) {
            const generation = summonGeneration;
            const data = await invoke<AchievementData>(
                "load_achievement_dashboard",
            ).catch(() => null);
            if (generation !== summonGeneration || currentScreen !== "main") return;
            achievementData = data;
        }

        currentScreen = item.id;
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            // Screens handle their own Escape internally.
            // We only handle it on the main menu to hide the interface.
            if (currentScreen === "main") {
                event.preventDefault();
                void hideInterface();
            }
            return;
        }

        if (currentScreen !== "main") return;

        if (event.key === "ArrowDown") {
            event.preventDefault();
            moveMenuFocus(1);
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            moveMenuFocus(-1);
            return;
        }

        if (event.key === "Enter") {
            event.preventDefault();
            void activateMenuItem(focusedMenuIndex);
        }
    }

    const refreshStatus = latestDashboard(
        () => invoke<StatusData>("load_status_dashboard"),
        (data) => (statusData = data),
    );
    const refreshMissionMenu = latestDashboard(
        () => invoke<MissionMenuDashboardData>("load_mission_menu_dashboard"),
        (data) => (missionMenuData = data),
    );

    function refreshDashboards() {
        summonGeneration++;
        achievementData = null;
        statusData = null;
        missionMenuData = null;
        // Screens can retry independently if a background preload fails.
        void Promise.allSettled([refreshStatus(), refreshMissionMenu()]);
    }

    onMount(() => {
        const appWindow = getCurrentWindow();

        window.addEventListener("keydown", handleKeydown);

        refreshDashboards();

        appWindow
            .listen("arcana://summoned", () => {
                resetToMainMenu();
                refreshDashboards();
            })
            .then((unlisten) => {
                unlistenSummonEvent = unlisten;
            });

        return () => {
            window.removeEventListener("keydown", handleKeydown);
            if (unlistenSummonEvent) {
                unlistenSummonEvent();
            }
            if (menuFeedbackTimer) {
                clearTimeout(menuFeedbackTimer);
            }
        };
    });
</script>

<main class="arcana-overlay">
    <section class="arcana-scene">
        {#if currentScreen === "main"}
            <div class="arcana-calendar-widget">
                <Calendar />
            </div>
            <MissionBoard {missionMenuData} />
            <MainMenu
                {focusedMenuIndex}
                {menuFeedback}
                {setFocusedMenuIndex}
                {activateMenuItem}
                {hideInterface}
            />
        {/if}

        {#if currentScreen === "status"}
            <StatusScreen
                onBack={goBack}
                {statusData}
                {refreshStatus}
            />
        {/if}

        {#if currentScreen === "achievements"}
            <AchievementsScreen
                onBack={goBack}
                {achievementData}
                onAchievementDataLoaded={(data) => {
                    if (currentScreen === "achievements") achievementData = data;
                }}
            />
        {/if}

        {#if currentScreen === "skills"}
            <SkillsScreen
                onBack={goBack}
                {achievementData}
                onAchievementDataLoaded={(data) => {
                    if (currentScreen === "skills") achievementData = data;
                }}
            />
        {/if}

        {#if currentScreen === "items"}
            <ItemsScreen onBack={goBack} />
        {/if}

        {#if currentScreen === "gallery"}
            <GalleryScreen onBack={goBack} />
        {/if}

        {#if currentScreen === "missions"}
            <MissionsScreen
                onBack={goBack}
                {missionMenuData}
                {refreshMissionMenu}
            />
        {/if}

    </section>
</main>

<style>
    :global(html),
    :global(body) {
        margin: 0;
        width: 100%;
        height: 100%;
        background: transparent;
        overflow: hidden;
    }

    .arcana-overlay {
        --arcana-black: #000000;
        --arcana-white: #ffffff;
        --arcana-red: #e5191c;
        --arcana-gray: #2e2e2e;
        --arcana-gold: #f5a623;
        position: relative;
        min-height: 100vh;
        color: var(--arcana-white);
        background: rgba(30, 0, 0, 0.8);
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
    }

    .arcana-scene {
        position: relative;
        width: 100%;
        height: 100vh;
        overflow: hidden;
    }

    .arcana-calendar-widget {
        position: absolute;
        top: 1.5rem;
        left: 1.5rem;
        width: clamp(250px, 14.6vw, 600px);
        z-index: 3;
        pointer-events: none;
    }

    /* ─── Shared styles for screen components ─── */

    :global(.arcana-stage) {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        z-index: 2;
    }

    :global(.arcana-back-btn) {
        position: fixed;
        bottom: clamp(1.5rem, 3vh, 3.5rem);
        left: clamp(1.5rem, 3vw, 4rem);
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 0;
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
        transform: rotate(2deg);
        transition: transform 120ms ease;
    }

    :global(.arcana-back-btn:hover) {
        transform: rotate(2deg) scale(1.06);
    }

    :global(.arcana-back-btn .p5-prompt-word) {
        margin-left: -1rem;
    }

    :global(.state-text) {
        margin: 0.85rem 0 0;
        color: rgba(255, 255, 255, 0.7);
    }

    :global(.state-text.error) {
        color: var(--arcana-red);
        font-weight: 700;
    }

    /* Tarot card styles — :global because nebula cards are created programmatically outside Svelte template */
    :global(.arcana-nebula-card.arcana-tarot-card) {
        cursor: pointer;
        transition: scale 160ms ease;
    }

    :global(.arcana-nebula-card.arcana-tarot-card:hover) {
        scale: 1.12;
        z-index: 5;
    }

    :global(.arcana-tarot-card) {
        display: block;
        border: none;
        background: none;
        cursor: pointer;
        padding: 0;
        width: clamp(120px, 10vw, 200px);
        transform: rotate(var(--card-rot, 0deg));
        transition: transform 200ms ease;
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        color: var(--arcana-white);
    }

    :global(.arcana-tarot-card:hover) {
        transform: translateY(-6px) rotateX(4deg) rotate(var(--card-rot, 0deg));
        z-index: 5;
    }

    :global(.arcana-tarot-card-inner) {
        aspect-ratio: 0.6 / 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border: 2px solid rgba(255, 255, 255, 0.15);
    }

    :global(.arcana-tarot-top) {
        background: #ffffff;
        color: #000000;
        padding: 3px 5px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-shrink: 0;
    }

    :global(.arcana-tarot-level) {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
    }

    :global(.arcana-tarot-pack) {
        font-size: 7px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        opacity: 0.5;
        text-align: right;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 60%;
    }

    :global(.arcana-tarot-art) {
        flex: 1;
        background: #000000;
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0.35;
    }

    :global(.arcana-tarot-card--leveled .arcana-tarot-art) {
        opacity: 1;
    }

    :global(.arcana-nebula-image-card) {
        width: 160px;
        height: 320px;
        background: #ffffff;
        display: grid;
        grid-template-columns: 1fr 18fr 1fr;
        grid-template-rows: 1fr 32fr 7fr;
    }

    :global(.arcana-nebula-title-area),
    :global(.arcana-image-card-title-area) {
        grid-column: 1 / -1;
        grid-row: 3;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        transform: translateY(-50%);
    }

    :global(.arcana-nebula-image-card img) {
        grid-column: 2;
        grid-row: 2;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        min-width: 0;
        min-height: 0;
    }

    :global(.arcana-skill-image-card) {
        width: 40rem;
        aspect-ratio: 768 / 1376;
        margin-top: 3rem;
        flex-shrink: 0;
    }

    :global(.arcana-skill-image-card img) {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        min-width: 0;
        min-height: 0;
    }

    :global(.arcana-tarot-star-stack) {
        position: absolute;
        width: 70%;
        aspect-ratio: 1;
    }

    :global(.arcana-tarot-star) {
        position: absolute;
        inset: 0;
        clip-path: polygon(
            50% 0%,
            61.2% 34.5%,
            97.6% 34.5%,
            68.2% 55.9%,
            79.4% 90.5%,
            50% 69.1%,
            20.6% 90.5%,
            31.8% 55.9%,
            2.4% 34.5%,
            38.8% 34.5%
        );
    }

    :global(.arcana-ts-1) {
        background: #ffffff;
        transform: scale(0.85);
    }
    :global(.arcana-ts-2) {
        background: #000000;
        transform: scale(0.68);
    }
    :global(.arcana-ts-3) {
        background: #ffffff;
        transform: scale(0.51);
    }
    :global(.arcana-ts-4) {
        background: #000000;
        transform: scale(0.34);
    }
    :global(.arcana-ts-5) {
        background: #ffffff;
        transform: scale(0.17);
    }

    :global(.arcana-tarot-stripe) {
        position: absolute;
        top: 0;
        left: 40%;
        width: 35%;
        height: 100%;
        background: #e5191c;
        opacity: 0.35;
        transform: skewX(-20deg);
    }

    :global(.arcana-tarot-card--leveled .arcana-tarot-stripe) {
        opacity: 0.7;
    }

    :global(.arcana-tarot-name-strip) {
        background: #e5191c;
        padding: 2px 5px;
        flex-shrink: 0;
        overflow: hidden;
    }

    :global(.arcana-tarot-name) {
        display: block;
        font-size: 8px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    :global(.arcana-tarot-bottom) {
        background: #000000;
        padding: 3px 5px;
        display: flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
    }

    :global(.arcana-tarot-progress) {
        flex: 1;
        height: 4px;
        background: rgba(255, 255, 255, 0.15);
        overflow: hidden;
    }

    :global(.arcana-tarot-progress-fill) {
        height: 100%;
        background: #e5191c;
        transition: width 300ms ease;
    }

    :global(.arcana-tarot-lv) {
        font-size: 7px;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: rgba(255, 255, 255, 0.6);
        flex-shrink: 0;
    }

    :global(.arcana-tarot-card:not(.arcana-tarot-card--leveled) .arcana-tarot-card-inner) {
        border-color: rgba(255, 255, 255, 0.08);
    }

    :global(.arcana-tarot-card:not(.arcana-tarot-card--leveled) .arcana-tarot-top) {
        background: rgba(255, 255, 255, 0.3);
    }

    :global(.arcana-tarot-card:not(.arcana-tarot-card--leveled) .arcana-tarot-name-strip) {
        background: rgba(229, 25, 28, 0.35);
    }

    :global(.arcana-tarot-card:not(.arcana-tarot-card--leveled) .arcana-tarot-lv) {
        color: rgba(255, 255, 255, 0.3);
    }

    :global(.arcana-tarot-card--large) {
        width: clamp(400px, 27.5vw, 625px);
        margin-top: clamp(4rem, 10vh, 12rem);
        cursor: default;
        transform: none;
    }

    :global(.arcana-tarot-card--large:hover) {
        transform: none;
    }

</style>
