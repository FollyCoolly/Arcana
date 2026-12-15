<script lang="ts">
    import { onMount } from "svelte";
    import { invoke } from "@tauri-apps/api/core";
    import CallingCardText from "$lib/CallingCardText.svelte";

    import PackSidebar from "./achievements/PackSidebar.svelte";
    import AchievementGrid from "./achievements/AchievementGrid.svelte";
    import type {
        AchievementData,
        Achievement,
        PackAchievements,
    } from "$lib/types/achievement";
    import KeyHint from "$lib/KeyHint.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import { dataCommandErrorMessage } from "$lib/types/data_platform";
    import {
        ACHIEVEMENT_DIFFICULTIES as DIFFICULTIES,
        filterAndSortAchievements,
        formatDifficultyLabel as getDifficultyLabel,
        getAchievementSortIndicator,
        isAchievementAchieved,
        nextAchievementSort,
        type AchievementSortDir as SortDir,
        type AchievementSortKey as SortKey,
    } from "$lib/utils/achievements";

    let {
        onBack,
        achievementData: externalData = null,
        onAchievementDataLoaded,
    }: {
        onBack: () => void;
        achievementData?: AchievementData | null;
        onAchievementDataLoaded?: (data: AchievementData) => void;
    } = $props();

    let achievementLoading = $state(false);
    let achievementError = $state<string | null>(null);
    let achievementData = $state<AchievementData | null>(null);
    let selectedPackIndex = $state(0);
    let changingAchievementId = $state<string | null>(null);

    $effect(() => {
        achievementData = externalData;
    });

    // Filter & sort state
    let selectedDifficulties = $state<Set<string>>(new Set(DIFFICULTIES));
    let showUnlockedOnly = $state(false);
    let sortKey = $state<SortKey>("unlocked");
    let sortDir = $state<SortDir>("asc");

    // Derived: filtered + sorted achievements
    let filteredAchievements = $derived.by((): Achievement[] => {
        const pack = achievementData?.packs[selectedPackIndex];
        if (!pack) return [];
        return filterAndSortAchievements(
            pack.achievements,
            achievementData?.progress,
            {
                selectedDifficulties,
                showUnlockedOnly,
                sortKey,
                sortDir,
            },
        );
    });

    function resetFilters() {
        selectedDifficulties = new Set(DIFFICULTIES);
        showUnlockedOnly = false;
        sortKey = "unlocked";
        sortDir = "asc";
    }

    function toggleSort(key: SortKey) {
        const next = nextAchievementSort(sortKey, sortDir, key);
        sortKey = next.sortKey;
        sortDir = next.sortDir;
    }

    function getSortIndicator(key: SortKey): string {
        return getAchievementSortIndicator(sortKey, sortDir, key);
    }

    function selectPack(index: number) {
        selectedPackIndex = index;
        resetFilters();
    }

    function toggleDifficulty(d: string) {
        const next = new Set(selectedDifficulties);
        if (next.has(d)) next.delete(d);
        else next.add(d);
        selectedDifficulties = next;
    }

    function getSelectedPack(): PackAchievements | null {
        return achievementData?.packs[selectedPackIndex] ?? null;
    }

    function isAchieved(achievementId: string): boolean {
        return isAchievementAchieved(achievementData?.progress, achievementId);
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            event.preventDefault();
            onBack();
        }
    }

    async function loadAchievementData() {
        achievementLoading = true;
        achievementError = null;

        try {
            achievementData =
                await invoke<AchievementData>("load_achievement_dashboard");
            if (achievementData && onAchievementDataLoaded) {
                onAchievementDataLoaded(achievementData);
            }
        } catch (error) {
            achievementError = dataCommandErrorMessage(
                error,
                "Failed to load achievement data.",
            );
            achievementData = null;
        } finally {
            achievementLoading = false;
        }
    }

    async function toggleAchievement(achievement: Achievement) {
        if (changingAchievementId) return;
        changingAchievementId = achievement.id;
        achievementError = null;
        try {
            const command = isAchieved(achievement.id)
                ? "revoke_achievement_state"
                : "set_achievement_achieved";
            await invoke(command, { achievementId: achievement.id });
            await loadAchievementData();
        } catch (error) {
            achievementError = dataCommandErrorMessage(
                error,
                "Failed to update Achievement state.",
            );
        } finally {
            changingAchievementId = null;
        }
    }

    onMount(() => {
        if (!externalData && !achievementLoading) {
            void loadAchievementData();
        }

        window.addEventListener("keydown", handleKeydown);
        return () => {
            window.removeEventListener("keydown", handleKeydown);
        };
    });
</script>

<section class="arcana-stage">
    <button type="button" class="arcana-back-btn" onclick={onBack}>
        <KeyHint key="Esc" fontSize={36} />
        <PromptWord text="Back" fontSize={72} />
    </button>

    <div class="arcana-ach-layout">
        {#if achievementLoading}
            <p class="state-text">Loading achievements...</p>
        {:else if achievementError}
            <p class="state-text error">{achievementError}</p>
        {:else if achievementData}
            <PackSidebar packs={achievementData.packs} {selectedPackIndex} {selectPack} />

            <!-- RIGHT: Achievement content -->
            <div class="arcana-ach-content">
                {#if getSelectedPack()}
                    {@const pack = getSelectedPack()!}

                    <div class="arcana-ach-content-header">
                        <CallingCardText text={pack.pack_name} fontSize={104} />
                        <CallingCardText text="Achievements" fontSize={104} />
                    </div>

                    <!-- FILTER BAR -->
                    <div class="arcana-ach-filters">
                        <div class="arcana-ach-filter-row">
                            <PromptWord text="Sort" fontSize={36} />
                            <button
                                type="button"
                                class="arcana-ach-tab"
                                class:active={sortKey === "name"}
                                onclick={() => toggleSort("name")}
                            >
                                Name{getSortIndicator("name")}
                            </button>
                            <button
                                type="button"
                                class="arcana-ach-tab"
                                class:active={sortKey === "difficulty"}
                                onclick={() => toggleSort("difficulty")}
                            >
                                Diff{getSortIndicator("difficulty")}
                            </button>
                            <button
                                type="button"
                                class="arcana-ach-tab"
                                class:active={sortKey === "unlocked"}
                                onclick={() => toggleSort("unlocked")}
                            >
                                Unlock{getSortIndicator("unlocked")}
                            </button>

                            <span class="arcana-ach-filter-divider"></span>

                            <PromptWord text="Diff" fontSize={36} />
                            {#each DIFFICULTIES as diff}
                                <button
                                    type="button"
                                    class="arcana-ach-tab"
                                    class:active={selectedDifficulties.has(
                                        diff,
                                    )}
                                    onclick={() => toggleDifficulty(diff)}
                                >
                                    {getDifficultyLabel(diff)}
                                </button>
                            {/each}

                            <span class="arcana-ach-filter-divider"></span>

                            <PromptWord text="Status" fontSize={36} />
                            <button
                                type="button"
                                class="arcana-ach-tab active"
                                onclick={() => {
                                    showUnlockedOnly = !showUnlockedOnly;
                                }}
                            >
                                {showUnlockedOnly ? "Unlocked" : "All"}
                            </button>
                        </div>
                    </div>

                    <AchievementGrid
                        achievements={filteredAchievements}
                        progressById={achievementData.progress}
                        {changingAchievementId}
                        {toggleAchievement}
                    />
                {/if}
            </div>
        {:else}
            <p class="state-text">Achievement data is not available yet.</p>
        {/if}
    </div>
</section>

<style>
    .arcana-ach-layout {
        flex: 1;
        display: grid;
        grid-template-columns: 1fr 3fr;
        overflow: hidden;
        height: 100%;
    }

    /* ── Content area ── */

    .arcana-ach-content {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        height: 100%;
        padding: clamp(1.5rem, 2.5vh, 4rem) clamp(8rem, 14vw, 20rem) 0
            clamp(1.5rem, 2.5vw, 4rem);
        box-sizing: border-box;
    }

    .arcana-ach-content-header {
        display: flex;
        align-items: baseline;
        gap: clamp(0.5rem, 0.8vw, 1.2rem);
        margin-bottom: clamp(1rem, 1.5vw, 2.5rem);
    }

    /* ── Filter bar ── */

    .arcana-ach-filters {
        display: flex;
        flex-direction: column;
        gap: clamp(0.5rem, 0.6vw, 1rem);
        margin-bottom: clamp(1rem, 1.2vw, 2rem);
        padding-bottom: clamp(0.8rem, 1vw, 1.6rem);
        border-bottom: 2px solid rgba(255, 255, 255, 0.08);
    }

    .arcana-ach-filter-row {
        display: flex;
        align-items: center;
        gap: clamp(0.3rem, 0.5vw, 0.8rem);
        flex-wrap: wrap;
    }

    .arcana-ach-filter-divider {
        width: 2px;
        height: clamp(1.2rem, 1.5vw, 2.4rem);
        background: rgba(255, 255, 255, 0.12);
        flex-shrink: 0;
        margin: 0 clamp(0.3rem, 0.5vw, 0.8rem);
    }

    .arcana-ach-tab {
        position: relative;
        z-index: 0;
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-size: clamp(1rem, 1.1vw, 1.6rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        padding: clamp(0.5rem, 0.6vw, 0.9rem) clamp(1rem, 1.2vw, 1.8rem);
        border: none;
        background: var(--arcana-white);
        color: var(--arcana-white);
        cursor: pointer;
        clip-path: polygon(0% 0%, 100% 0%, 96% 100%, 4% 100%);
        transition: all 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
        white-space: nowrap;
        flex-shrink: 0;
    }

    .arcana-ach-tab::before {
        content: "";
        position: absolute;
        inset: 4px;
        background: var(--arcana-black);
        clip-path: polygon(0% 0%, 100% 0%, 96% 100%, 4% 100%);
        z-index: -1;
        transition: background 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .arcana-ach-tab:hover {
        transform: scale(1.06);
    }

    .arcana-ach-tab.active {
        background: var(--arcana-white);
        color: var(--arcana-black);
    }

    .arcana-ach-tab.active::before {
        background: var(--arcana-white);
    }

</style>
