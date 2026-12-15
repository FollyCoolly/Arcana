<script lang="ts">
    import type { AchievementData } from "$lib/types/achievement";
    import { formatDifficultyLabel } from "$lib/utils/achievements";
    import { findAchievement, getAchievementName } from "$lib/utils/skills";

    let {
        detailAchievementId, achievementData, toggleBusy, toggleError, closeNodeDetail, toggleAchievement,
    }: {
        detailAchievementId: string;
        achievementData: AchievementData | null;
        toggleBusy: boolean;
        toggleError: string | null;
        closeNodeDetail: () => void;
        toggleAchievement: () => Promise<void>;
    } = $props();

    let ach = $derived(findAchievement(achievementData, detailAchievementId));
    let prog = $derived(achievementData?.progress[detailAchievementId]);
    let unlocked = $derived(prog?.status === "achieved");
</script>

<div
    class="arcana-node-modal-backdrop"
    role="presentation"
    onclick={closeNodeDetail}
>
    <div
        class="arcana-node-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Achievement detail"
        tabindex="-1"
        onclick={(e) => e.stopPropagation()}
        onkeydown={(e) => e.stopPropagation()}
    >
        <header class="arcana-node-modal-header">
            <span class="arcana-node-modal-status-icon"
                >{unlocked ? "✓" : "○"}</span
            >
            <span class="arcana-node-modal-title"
                >{ach?.name ??
                    getAchievementName(achievementData, detailAchievementId)}</span
            >
            {#if ach}
                <span
                    class="arcana-difficulty arcana-difficulty--{ach.difficulty}"
                    >{formatDifficultyLabel(ach.difficulty)}</span
                >
            {/if}
        </header>

        {#if ach}
            <p class="arcana-node-modal-desc">{ach.description}</p>
        {:else}
            <p class="arcana-node-modal-desc arcana-node-modal-missing">
                Achievement metadata not found.
            </p>
        {/if}

        <dl class="arcana-node-modal-meta">
            <div class="arcana-node-modal-meta-row">
                <dt>Status</dt>
                <dd>
                    {#if unlocked && prog?.status === "achieved"}
                        <span class="arcana-node-modal-badge arcana-unlocked"
                            >Achieved</span
                        >
                    {:else if prog?.status === "tracked"}
                        <span class="arcana-node-modal-badge arcana-tracked"
                            >Tracked</span
                        >
                    {:else}
                        <span class="arcana-node-modal-badge arcana-locked"
                            >Locked</span
                        >
                    {/if}
                </dd>
            </div>

            {#if prog?.achieved_at}
                <div class="arcana-node-modal-meta-row">
                    <dt>Achieved</dt>
                    <dd>{prog.achieved_at}</dd>
                </div>
            {/if}

            {#if ach && ach.tags.length > 0}
                <div class="arcana-node-modal-meta-row">
                    <dt>Tags</dt>
                    <dd>
                        <div class="arcana-node-modal-tags">
                            {#each ach.tags as tag}
                                <span class="arcana-node-modal-tag"
                                    >{tag}</span
                                >
                            {/each}
                        </div>
                    </dd>
                </div>
            {/if}

            {#if ach && ach.prerequisites.length > 0}
                <div class="arcana-node-modal-meta-row">
                    <dt>Prereqs</dt>
                    <dd>
                        <div class="arcana-node-modal-tags">
                            {#each ach.prerequisites as prereq}
                                <span class="arcana-node-modal-tag"
                                    >{prereq
                                        .split("::")[1]
                                        ?.replace(/_/g, " ") ??
                                        prereq}</span
                                >
                            {/each}
                        </div>
                    </dd>
                </div>
            {/if}
        </dl>

        {#if ach?.enabled}
            <div class="arcana-node-modal-actions">
                <button
                    type="button"
                    class="arcana-node-modal-action"
                    class:arcana-node-modal-action--lock={unlocked &&
                        prog?.status === "achieved"}
                    disabled={toggleBusy}
                    onclick={toggleAchievement}
                >
                    {#if toggleBusy}
                        …
                    {:else if unlocked && prog?.status === "achieved"}
                        Revoke
                    {:else}
                        Mark achieved
                    {/if}
                </button>
                {#if toggleError}
                    <span class="arcana-node-modal-action-error"
                        >{toggleError}</span
                    >
                {/if}
            </div>
        {/if}

    </div>
</div>

<style>
    /* ── Node detail modal ── */
    .arcana-node-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.72);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100;
        padding: 2rem;
        animation: arcana-node-modal-fade 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    @keyframes arcana-node-modal-fade {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    .arcana-node-modal {
        position: relative;
        background: var(--arcana-black);
        color: var(--arcana-white);
        width: min(920px, 94vw);
        max-height: 88vh;
        overflow-y: auto;
        padding: clamp(2rem, 2.8vw, 3.6rem) clamp(2.2rem, 3.2vw, 4.2rem)
            clamp(2.2rem, 3vw, 3.8rem);
        clip-path: polygon(0% 2%, 98% 0%, 100% 96%, 2% 100%);
        transform: rotate(-0.6deg);
        border: 30px solid var(--arcana-white);
        animation: arcana-node-modal-pop 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    @keyframes arcana-node-modal-pop {
        from {
            opacity: 0;
            transform: rotate(-0.6deg) scale(0.94);
        }
        to {
            opacity: 1;
            transform: rotate(-0.6deg) scale(1);
        }
    }

    .arcana-node-modal-header {
        display: flex;
        align-items: center;
        gap: clamp(0.4rem, 0.6vw, 0.9rem);
        background: var(--arcana-white);
        color: var(--arcana-black);
        padding: clamp(0.45rem, 0.6vw, 0.9rem) clamp(0.9rem, 1.2vw, 1.8rem);
        margin: 0 0 clamp(0.8rem, 1.2vw, 1.6rem);
        clip-path: polygon(0% 0%, 100% 0%, 98% 100%, 1% 100%);
    }

    .arcana-node-modal-status-icon {
        font-size: clamp(1rem, 1vw, 1.5rem);
        font-weight: 800;
        color: var(--arcana-red);
        flex-shrink: 0;
    }

    .arcana-node-modal-title {
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-size: clamp(1.3rem, 1.5vw, 2.2rem);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        line-height: 1.2;
        flex: 1;
    }

    .arcana-node-modal-desc {
        margin: 0 0 clamp(1rem, 1.4vw, 1.8rem);
        padding: 0 clamp(0.4rem, 0.5vw, 0.8rem);
        font-size: clamp(1.05rem, 1.05vw, 1.5rem);
        color: rgba(255, 255, 255, 0.78);
        line-height: 1.55;
    }

    .arcana-node-modal-missing {
        color: rgba(255, 255, 255, 0.4);
        font-style: italic;
    }

    .arcana-node-modal-meta {
        margin: 0 0 clamp(0.6rem, 1vw, 1.2rem);
        padding: 0 clamp(0.4rem, 0.5vw, 0.8rem);
        display: flex;
        flex-direction: column;
        gap: clamp(0.35rem, 0.5vw, 0.7rem);
    }

    .arcana-node-modal-meta-row {
        display: grid;
        grid-template-columns: clamp(70px, 7vw, 110px) 1fr;
        align-items: center;
        gap: clamp(0.6rem, 0.9vw, 1.2rem);
    }

    .arcana-node-modal-meta-row dt {
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-size: clamp(0.9rem, 0.9vw, 1.25rem);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: rgba(255, 255, 255, 0.45);
    }

    .arcana-node-modal-meta-row dd {
        margin: 0;
        font-size: clamp(1rem, 1vw, 1.35rem);
        color: var(--arcana-white);
    }

    .arcana-node-modal-badge {
        display: inline-block;
        padding: 0.15em 0.6em;
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-size: clamp(0.7rem, 0.7vw, 1rem);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        clip-path: polygon(4% 0%, 100% 0%, 96% 100%, 0% 100%);
    }

    .arcana-node-modal-badge.arcana-unlocked {
        background: var(--arcana-red);
        color: var(--arcana-white);
    }

    .arcana-node-modal-badge.arcana-tracked {
        background: var(--arcana-gold, #f5a623);
        color: var(--arcana-black);
    }

    .arcana-node-modal-badge.arcana-locked {
        background: var(--arcana-gray, #2e2e2e);
        color: var(--arcana-white);
    }

    .arcana-node-modal-tags {
        display: flex;
        flex-wrap: wrap;
        gap: clamp(0.2rem, 0.3vw, 0.45rem);
    }

    .arcana-node-modal-tag {
        font-size: clamp(0.65rem, 0.6vw, 0.9rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: rgba(255, 255, 255, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.25);
        padding: 0.12rem 0.5rem;
    }

    .arcana-difficulty {
        font-size: clamp(0.65rem, 0.65vw, 1rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        flex-shrink: 0;
    }

    .arcana-difficulty--beginner {
        opacity: 0.5;
    }
    .arcana-difficulty--intermediate {
        opacity: 0.65;
    }
    .arcana-difficulty--advanced {
        opacity: 0.8;
    }
    .arcana-difficulty--expert {
        opacity: 0.9;
    }
    .arcana-difficulty--legendary {
        color: var(--arcana-red);
        opacity: 1;
    }

    /* ── Unlock / Lock action ── */
    .arcana-node-modal-actions {
        display: flex;
        align-items: center;
        gap: clamp(0.6rem, 0.9vw, 1.2rem);
        margin: clamp(0.4rem, 0.6vw, 0.9rem) clamp(0.4rem, 0.5vw, 0.8rem)
            clamp(0.8rem, 1.2vw, 1.6rem);
    }

    .arcana-node-modal-action {
        background: var(--arcana-red);
        color: var(--arcana-white);
        border: none;
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-size: clamp(1rem, 1vw, 1.5rem);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        padding: clamp(0.5rem, 0.7vw, 1rem) clamp(1.4rem, 1.8vw, 2.6rem);
        cursor: pointer;
        clip-path: polygon(4% 0%, 100% 0%, 96% 100%, 0% 100%);
        transform: rotate(-1deg);
        transition:
            transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1),
            background 120ms ease;
    }

    .arcana-node-modal-action:hover:not(:disabled) {
        transform: rotate(-1deg) scale(1.05);
    }

    .arcana-node-modal-action:disabled {
        opacity: 0.5;
        cursor: progress;
    }

    .arcana-node-modal-action--lock {
        background: var(--arcana-white);
        color: var(--arcana-black);
    }

    .arcana-node-modal-action-error {
        font-size: clamp(0.78rem, 0.78vw, 1.1rem);
        color: var(--arcana-red);
        font-weight: 700;
    }
</style>
