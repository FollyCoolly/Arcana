<script lang="ts">
    import { onMount } from "svelte";
    import { saveAndRefresh } from "$lib/utils/dashboard";
    import { invoke } from "@tauri-apps/api/core";
    import KeyHint from "$lib/KeyHint.svelte";
    import PhanSiteProgress from "$lib/PhanSiteProgress.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import type {
        DashboardMissionSlot,
        MissionDashboardData,
        MissionMenuDashboardData,
    } from "$lib/types/mission";
    import { dataCommandErrorMessage } from "$lib/types/data_platform";
    import {
        MISSION_SORT_OPTIONS as SORT_OPTIONS,
        sortMissions,
        sortProposedMissions,
    } from "$lib/utils/missions";
    import MissionList from "./missions/MissionList.svelte";
    import MissionDetail from "./missions/MissionDetail.svelte";
    import MissionSortBar from "./missions/MissionSortBar.svelte";
    import { MissionNavigation } from "./missions/navigation.svelte";

    let {
        onBack,
        missionMenuData = null,
        refreshMissionMenu,
    }: {
        onBack: () => void;
        missionMenuData?: MissionMenuDashboardData | null;
        refreshMissionMenu: () => Promise<void>;
    } = $props();

    let loading = $state(false);
    let error = $state<string | null>(null);
    let missionData = $state<MissionDashboardData | null>(null);
    let updating = $state(false);
    let actionError = $state<string | null>(null);
    const nav = new MissionNavigation();
    let scrollRef = $state<HTMLElement | undefined>(undefined);
    let scrollRatio = $state(0);
    let thumbRatio = $state(1);

    let rows = $derived(
        nav.phanMode
            ? sortProposedMissions(missionData?.suggestions ?? [])
            : sortMissions(missionData?.missions ?? [], SORT_OPTIONS[nav.sortIndex].key),
    );

    $effect(() => {
        nav.clamp(rows.length);
    });

    $effect(() => {
        void rows;
        const frame = requestAnimationFrame(updateScrollIndicator);
        return () => cancelAnimationFrame(frame);
    });

    function updateScrollIndicator() {
        if (!scrollRef) return;
        const max = scrollRef.scrollHeight - scrollRef.clientHeight;
        scrollRatio = max > 0 ? scrollRef.scrollTop / max : 0;
        thumbRatio =
            scrollRef.scrollHeight > 0
                ? Math.min(1, scrollRef.clientHeight / scrollRef.scrollHeight)
                : 1;
    }

    function openDetail(index: number) {
        nav.select(index);
        nav.detail = rows[index] ?? null;
        actionError = null;
    }

    function closeDetail() {
        nav.detail = null;
        actionError = null;
    }

    async function loadDashboards() {
        const [dashboard, menu] = await Promise.allSettled([
            invoke<MissionDashboardData>("load_mission_dashboard"),
            refreshMissionMenu(),
        ]);
        if (dashboard.status === "rejected") throw dashboard.reason;
        missionData = dashboard.value;
        if (menu.status === "rejected") throw menu.reason;
    }

    async function updateMission(
        save: () => Promise<unknown>,
        fallback: string,
        menuOnly = false,
    ) {
        if (updating || loading || error) return;
        updating = true;
        actionError = null;
        try {
            const result = await saveAndRefresh(
                save,
                menuOnly ? refreshMissionMenu : loadDashboards,
            );
            if (result.outcome === "write-error") {
                actionError = dataCommandErrorMessage(result.error, fallback);
                return;
            }
            if (!menuOnly || result.outcome === "refresh-error") {
                closeDetail();
            }
            if (result.outcome === "refresh-error") {
                missionData = null;
                error = result.message;
            }
        } finally {
            updating = false;
        }
    }

    function runMissionCommand(
        command: "complete_mission" | "archive_mission",
        missionId: string,
    ) {
        return updateMission(
            () => invoke(command, { missionId }),
            "Failed to update Mission.",
        );
    }

    function runSuggestionCommand(
        command: "accept_mission_suggestion" | "reject_mission_suggestion",
        suggestionId: string,
    ) {
        return updateMission(
            () => invoke(command, { suggestionId }),
            "Failed to update Mission suggestion.",
        );
    }

    function isDashboardSlotSelected(
        slot: DashboardMissionSlot,
        missionId: string,
    ): boolean {
        return missionMenuData?.selections[slot]?.mission_id === missionId;
    }

    function toggleDashboardSlot(slot: DashboardMissionSlot, missionId: string) {
        return updateMission(
            () => isDashboardSlotSelected(slot, missionId)
                ? invoke("clear_mission_dashboard_slot", { slot })
                : invoke("select_mission_dashboard_slot", {
                      slot,
                      missionId,
                      label: null,
                  }),
            "Failed to update Dashboard selection.",
            true,
        );
    }

    async function refreshMissions(initial = false) {
        if (loading || updating) return;
        loading = true;
        error = null;
        closeDetail();
        missionData = null;
        try {
            if (initial && missionMenuData) {
                missionData = await invoke<MissionDashboardData>("load_mission_dashboard");
            } else {
                await loadDashboards();
            }
        } catch (e) {
            missionData = null;
            error = dataCommandErrorMessage(e, "Failed to load Missions.");
        } finally {
            loading = false;
        }
    }

    function handleKeydown(event: KeyboardEvent) {
        if (updating) return;
        const key = event.key.toLowerCase();
        switch (key) {
            case "escape":
                nav.back(onBack);
                break;
            case "p":
                nav.toggleMode();
                break;
            case "enter":
                if (!nav.phanMode && nav.detail) closeDetail();
                else if (rows.length) openDetail(nav.index);
                break;
            case "q":
            case "e":
                if (!nav.phanMode) nav.cycleSort(key === "q" ? -1 : 1);
                break;
            case "r":
                void refreshMissions();
                break;
            case "arrowdown":
            case "arrowup":
                nav.move(key === "arrowdown" ? 1 : -1, rows.length);
                break;
            default:
                return;
        }
        event.preventDefault();
    }

    onMount(() => {
        window.addEventListener("keydown", handleKeydown);

        void refreshMissions(true);

        return () => {
            window.removeEventListener("keydown", handleKeydown);
        };
    });
</script>

<section class="arcana-stage" inert={updating} aria-busy={updating}>
    <div class="arcana-missions-bg-poly" aria-hidden="true"></div>

    <div class="arcana-missions-panel">
        <MissionSortBar sortIndex={nav.sortIndex} cycleSort={(step) => nav.cycleSort(step)} />

        <!-- Column headers -->
        <div class="arcana-missions-col-headers">
            <span class="arcana-col-header arcana-col-status">State</span>
            <span class="arcana-col-header arcana-col-name">Mission Name</span>
            <span class="arcana-col-header arcana-col-grade">Difficulty</span>
        </div>

        <!-- Mission list -->
        <div
            class="arcana-missions-scroll"
            bind:this={scrollRef}
            onscroll={updateScrollIndicator}
        >
            {#if loading}
                <p class="state-text">Loading...</p>
            {:else if error}
                <p class="state-text error" role="alert">{error}</p>
            {:else}
                <MissionList
                    {rows}
                    selectedIndex={nav.index}
                    phanMode={nav.phanMode}
                    onSelect={(index) => nav.select(index)}
                    onOpen={openDetail}
                />
            {/if}
        </div>
    </div>

    <!-- Scroll indicator -->
    <div
        class="arcana-missions-scroll-indicator"
        aria-hidden="true"
        style="--thumb-ratio: {thumbRatio}; --scroll-ratio: {scrollRatio};"
    >
        <div class="arcana-missions-scroll-track">
            <div class="arcana-missions-scroll-thumb"></div>
        </div>
    </div>

    {#if nav.detail}
        <MissionDetail
            mission={nav.detail}
            {updating}
            {actionError}
            {closeDetail}
            {isDashboardSlotSelected}
            {toggleDashboardSlot}
            onComplete={(id) => runMissionCommand("complete_mission", id)}
            onArchive={(id) => runMissionCommand("archive_mission", id)}
            onAccept={(id) => runSuggestionCommand("accept_mission_suggestion", id)}
            onReject={(id) => runSuggestionCommand("reject_mission_suggestion", id)}
        />
    {/if}

    <!-- P key: toggle phan mode -->
    <button type="button" class="arcana-phan-mode-btn" onclick={() => nav.toggleMode()}>
        <KeyHint key="P" fontSize={36} />
        <PromptWord text={nav.phanMode ? "tracked" : "phansite"} fontSize={72} />
    </button>

    {#if missionMenuData?.progress}
        <PhanSiteProgress
            question={missionMenuData.progress.label}
            progress={missionMenuData.progress.progress}
            placement="missions"
        />
    {/if}

    <button
        type="button"
        class="arcana-back-btn arcana-back-btn--missions"
        onclick={() => onBack()}
    >
        <KeyHint key="Esc" fontSize={36} />
        <PromptWord text="Back" fontSize={72} />
    </button>
</section>

<style>
    :global(.arcana-stage) {
        --missions-bg-clip: polygon(
            40% 0%,
            93% 0%,
            100% 25%,
            100% 90%,
            50% 100%,
            42% 100%,
            20% 15%
        );
    }

    .arcana-missions-bg-poly {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: #000000;
        clip-path: var(--missions-bg-clip);
    }

    /* ── Panel ── */
    .arcana-missions-panel {
        --missions-content-left: clamp(12rem, 16vw, 40rem);
        --missions-content-right: clamp(3rem, 6vw, 15rem);
        --missions-content-width: min(
            115rem,
            calc(
                100% - var(--missions-content-left) -
                    var(--missions-content-right)
            )
        );
        --mission-status-col: clamp(12rem, 18%, 20rem);
        --mission-grade-col: clamp(16rem, 22%, 28rem);
        --mission-grid-columns: var(--mission-status-col) minmax(0, 1fr)
            var(--mission-grade-col);
        position: absolute;
        top: 0;
        right: 0;
        width: 75%;
        height: 100%;
        transform-origin: bottom right;
        transform: rotate(-3deg);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: transparent;
        z-index: 1;
    }

    /* ── Column headers ── */
    .arcana-missions-col-headers {
        flex-shrink: 0;
        position: relative;
        display: grid;
        grid-template-columns: var(--mission-grid-columns);
        width: var(--missions-content-width);
        height: clamp(2.5rem, 3.2vw, 4rem);
        margin-left: var(--missions-content-left);
        padding: 0;
        background: transparent;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;
        font-weight: 600;
    }

    .arcana-col-header {
        position: relative;
        width: 100%;
        height: var(--col-h);
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 0 var(--col-pad-x);
        background: #ffffff;
        color: #000000;
        font-size: var(--col-font-size);
        font-weight: 900;
        letter-spacing: 0;
        line-height: 1;
        white-space: nowrap;
        transform: rotate(var(--col-rot));
        transform-origin: center;
    }

    .arcana-col-status {
        --col-h: clamp(3.5rem, 7vw, 7rem);
        --col-rot: -1deg;
        --col-font-size: clamp(1.6rem, 2.5vw, 5rem);
        --col-pad-x: clamp(0.5rem, 0.7vw, 1rem);
        top: clamp(2rem, 4vw, 4rem);
    }

    .arcana-col-name {
        --col-h: clamp(3.5rem, 7vw, 7rem);
        --col-rot: -2deg;
        --col-font-size: clamp(1.6rem, 2.5vw, 5rem);
        --col-pad-x: clamp(0.7rem, 0.9vw, 1.2rem);
        top: clamp(1rem, 2vw, 2rem);
    }

    .arcana-col-grade {
        --col-h: clamp(3.5rem, 7vw, 7rem);
        --col-rot: -3deg;
        --col-font-size: clamp(1.6rem, 2.5vw, 5rem);
        --col-pad-x: clamp(0.5rem, 0.7vw, 1rem);
        top: clamp(1rem, 2vw, 2rem);
        text-align: center;
    }

    /* ── Scroll area ── */
    .arcana-missions-scroll {
        flex: 1;
        overflow-x: visible;
        overflow-y: auto;
        scrollbar-width: none;
    }

    .arcana-missions-scroll::-webkit-scrollbar {
        display: none;
    }

    /* ── Custom scroll indicator ── */
    .arcana-missions-scroll-indicator {
        position: absolute;
        top: 20vh;
        right: clamp(10rem, 20vw, 20rem);
        transform: translate(0, 0) rotate(-10deg);
        transform-origin: left top;
        z-index: 10;
        pointer-events: none;
        height: 30vh;
        width: 28px;
    }

    .arcana-missions-scroll-track {
        position: relative;
        width: 100%;
        height: 100%;
        background: var(--arcana-black);
        border: 4px solid var(--arcana-white);
        box-sizing: border-box;
    }

    .arcana-missions-scroll-thumb {
        position: absolute;
        left: 0;
        right: 0;
        height: calc(var(--thumb-ratio, 1) * 100%);
        top: calc(
            var(--scroll-ratio, 0) * (100% - var(--thumb-ratio, 1) * 100%)
        );
        background: var(--arcana-white);
    }

    .arcana-back-btn--missions {
        left: auto;
        right: clamp(1.5rem, 3vw, 4rem);
    }

    /* ── P key: phan mode toggle button ── */
    .arcana-phan-mode-btn {
        position: fixed;
        top: clamp(0rem, 0vh, 0rem);
        right: clamp(10rem, 18vw, 20rem);
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 0;
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
        transform: rotate(-4deg);
        transition: transform 120ms ease;
    }

    .arcana-phan-mode-btn:hover {
        transform: rotate(-5deg) scale(1.06);
    }

    .arcana-phan-mode-btn :global(.p5-prompt-word) {
        margin-left: -1rem;
    }
</style>
