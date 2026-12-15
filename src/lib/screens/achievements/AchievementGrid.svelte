<script lang="ts">
    import type { Achievement, AchievementData } from "$lib/types/achievement";
    import { formatDifficultyLabel, isAchievementAchieved } from "$lib/utils/achievements";

    let { achievements, progressById, changingAchievementId, toggleAchievement }: {
        achievements: Achievement[];
        progressById: AchievementData["progress"];
        changingAchievementId: string | null;
        toggleAchievement: (achievement: Achievement) => Promise<void>;
    } = $props();
</script>

<div class="arcana-ach-card-scroll">
    {#if achievements.length === 0}
        <p class="arcana-ach-empty">
            No achievements match the current filters.
        </p>
    {:else}
        <div class="arcana-achievement-grid">
            {#each achievements as achievement}
                {@const unlocked = isAchievementAchieved(progressById, achievement.id)}
                {@const progress = progressById[achievement.id]}
                <article
                    class="arcana-achievement-card"
                    class:is-unlocked={!!unlocked}
                >
                    <div class="arcana-achievement-card-header">
                        <span
                            class="arcana-achievement-status-icon"
                            >{unlocked ? "✓" : "○"}</span
                        >
                        <span class="arcana-achievement-name"
                            >{achievement.name}</span
                        >
                        <span
                            class="arcana-difficulty arcana-difficulty--{achievement.difficulty}"
                            >{formatDifficultyLabel(
                                achievement.difficulty,
                            )}</span
                        >
                    </div>
                    <p class="arcana-achievement-desc">
                        {achievement.description}
                    </p>
                    {#if progress?.achieved_at}
                        <p class="arcana-achievement-date">
                            {progress.achieved_at}
                        </p>
                    {/if}
                    {#if achievement.prerequisites.length > 0}
                        <div class="arcana-achievement-prereqs">
                            {#each achievement.prerequisites as prereq}
                                <span class="arcana-prereq-tag"
                                    >{prereq
                                        .split("::")[1]
                                        ?.replace(
                                            /_/g,
                                            " ",
                                        ) ?? prereq}</span
                                >
                            {/each}
                        </div>
                    {/if}
                    {#if achievement.enabled}
                        <button
                            type="button"
                            class="arcana-achievement-action"
                            class:is-revoke={unlocked}
                            disabled={changingAchievementId !==
                                null}
                            onclick={() =>
                                void toggleAchievement(
                                    achievement,
                                )}
                        >
                            {changingAchievementId ===
                            achievement.id
                                ? "…"
                                : unlocked
                                  ? "Revoke"
                                  : "Mark achieved"}
                        </button>
                    {/if}
                </article>
            {/each}
        </div>
    {/if}
</div>

<style>
    /* Scrollable card region */
    .arcana-ach-card-scroll {
        flex: 1;
        overflow-y: auto;
        padding-right: clamp(8rem, 14vw, 20rem);
        padding-bottom: clamp(6rem, 10vh, 10rem);
        scrollbar-gutter: stable;
    }

    .arcana-ach-card-scroll::-webkit-scrollbar {
        width: 14px;
    }
    .arcana-ach-card-scroll::-webkit-scrollbar-track {
        background: var(--arcana-black, #000);
        border: 4px solid var(--arcana-white, #fff);
        border-radius: 0;
        margin-top: 12vh;
        margin-bottom: 12vh;
    }
    .arcana-ach-card-scroll::-webkit-scrollbar-thumb {
        background: var(--arcana-white, #fff);
        border-radius: 0;
        border: none;
    }
    .arcana-ach-card-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--arcana-white, #fff);
    }

    .arcana-ach-empty {
        margin: clamp(1.5rem, 2vw, 3rem) 0;
        font-size: clamp(0.7rem, 0.65vw, 1.1rem);
        color: rgba(255, 255, 255, 0.35);
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-weight: 700;
    }

    /* ── Achievement grid ── */

    .arcana-achievement-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(max(240px, 14vw), 1fr));
        gap: clamp(0.6rem, 0.6vw, 1.2rem);
    }

    .arcana-achievement-card {
        background: var(--arcana-black);
        padding: 0;
        display: flex;
        flex-direction: column;
        transform: rotate(-0.5deg);
        clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 3% 100%);
        opacity: 0.55;
        transition: opacity 120ms ease;
    }

    .arcana-achievement-card:nth-child(even) {
        transform: rotate(0.5deg);
    }

    .arcana-achievement-card.is-unlocked {
        opacity: 1;
    }

    .arcana-achievement-card-header {
        display: flex;
        align-items: center;
        gap: clamp(0.3rem, 0.4vw, 0.6rem);
        background: var(--arcana-white);
        color: var(--arcana-black);
        padding: clamp(0.3rem, 0.4vw, 0.7rem) clamp(0.7rem, 0.9vw, 1.6rem);
        margin: clamp(0.2rem, 0.25vw, 0.45rem) clamp(0.2rem, 0.25vw, 0.45rem) 0;
        clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 1.5% 100%);
    }

    .arcana-achievement-status-icon {
        font-size: clamp(0.8rem, 0.7vw, 1.2rem);
        font-weight: 800;
        flex-shrink: 0;
    }

    .arcana-achievement-card.is-unlocked .arcana-achievement-status-icon {
        color: var(--arcana-red);
    }

    .arcana-achievement-name {
        font-size: clamp(0.7rem, 0.65vw, 1.2rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        line-height: 1.2;
        flex: 1;
    }

    .arcana-difficulty {
        font-size: clamp(0.55rem, 0.5vw, 0.9rem);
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

    .arcana-achievement-desc {
        margin: 0;
        padding: clamp(0.25rem, 0.35vw, 0.6rem) clamp(0.7rem, 0.9vw, 1.6rem)
            clamp(0.25rem, 0.35vw, 0.6rem) clamp(1.2rem, 1.4vw, 2.4rem);
        font-size: clamp(0.65rem, 0.58vw, 1rem);
        color: rgba(255, 255, 255, 0.7);
        line-height: 1.4;
        white-space: pre-line;
    }

    .arcana-achievement-date {
        margin: 0;
        padding: 0 clamp(0.7rem, 0.9vw, 1.6rem) clamp(0.15rem, 0.2vw, 0.35rem)
            clamp(1.2rem, 1.4vw, 2.4rem);
        font-size: clamp(0.58rem, 0.5vw, 0.9rem);
        color: var(--arcana-red);
        font-weight: 700;
        letter-spacing: 0.04em;
    }

    .arcana-achievement-prereqs {
        display: flex;
        flex-wrap: wrap;
        gap: clamp(0.2rem, 0.25vw, 0.4rem);
        padding: clamp(0.15rem, 0.2vw, 0.35rem) clamp(0.7rem, 0.9vw, 1.6rem)
            clamp(0.3rem, 0.4vw, 0.6rem) clamp(1.2rem, 1.4vw, 2.4rem);
    }

    .arcana-prereq-tag {
        font-size: clamp(0.5rem, 0.45vw, 0.75rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: rgba(255, 255, 255, 0.35);
        border: 1px solid rgba(255, 255, 255, 0.15);
        padding: 0.1rem 0.4rem;
    }

    .arcana-achievement-action {
        align-self: flex-end;
        margin: auto clamp(0.7rem, 0.9vw, 1.6rem) clamp(0.6rem, 0.7vw, 1rem);
        border: 0;
        background: var(--arcana-white, #fff);
        color: var(--arcana-black, #000);
        padding: 0.35em 0.7em;
        font: 800 clamp(0.6rem, 0.58vw, 1rem) "p5hatty", "Orbitron", sans-serif;
        text-transform: uppercase;
        cursor: pointer;
    }

    .arcana-achievement-action.is-revoke {
        background: var(--arcana-red, #e5191c);
        color: var(--arcana-white, #fff);
    }

    .arcana-achievement-action:disabled {
        cursor: wait;
        opacity: 0.6;
    }
</style>
