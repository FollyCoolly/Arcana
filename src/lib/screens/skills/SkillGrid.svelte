<script lang="ts">
    import type { SkillNode } from "$lib/types/skill";
    import type { AchievementData } from "$lib/types/achievement";
    import { isAchievementAchieved } from "$lib/utils/achievements";
    import {
        SKILL_COLUMNS,
        sortNodes,
        computeHexRows,
        getAchievementName,
    } from "$lib/utils/skills";

    let { nodes, achievementData, openNodeDetail }: {
        nodes: SkillNode[];
        achievementData: AchievementData | null;
        openNodeDetail: (id: string) => void;
    } = $props();

    let rows = $derived(computeHexRows(sortNodes(nodes, achievementData)));
</script>

<div class="arcana-skill-node-grid" style="--cols: {SKILL_COLUMNS}">
    {#each rows as row, rowIdx}
        <div
            class="arcana-hex-row"
            class:arcana-hex-row--odd={rowIdx % 2 === 1}
        >
            {#each row as node}
                {@const unlocked = isAchievementAchieved(achievementData?.progress, node.achievement_id)}
                {@const name = getAchievementName(achievementData, node.achievement_id)}
                <button
                    type="button"
                    class="arcana-hex-border"
                    class:arcana-hex-border--unlocked={unlocked}
                    onclick={() =>
                        openNodeDetail(node.achievement_id)}
                    aria-label={name}
                >
                    <span
                        class="arcana-skill-node-hex"
                        class:arcana-skill-node-hex--unlocked={unlocked}
                    >
                        <span class="arcana-node-name">{name}</span>
                        <span class="arcana-node-points"
                            >{node.points} pt</span
                        >
                    </span>
                </button>
            {/each}
        </div>
    {/each}
</div>

<style>
    .arcana-skill-node-grid {
        --hex-w: 13.5rem;
        --hex-h: calc(var(--hex-w) * 1.1547);
        --cols: 9;
        display: flex;
        flex-wrap: wrap;
        align-content: flex-start;
        width: calc(var(--hex-w) * var(--cols) + var(--hex-w) / 2);
        padding-bottom: calc(var(--hex-h) * 0.25);
    }

    .arcana-hex-row {
        display: flex;
        width: 100%;
    }

    .arcana-hex-row:not(:first-child) {
        margin-top: calc(var(--hex-h) * -0.25);
    }

    .arcana-hex-row--odd {
        padding-left: calc(var(--hex-w) / 2);
    }

    .arcana-hex-border {
        width: var(--hex-w);
        height: var(--hex-h);
        clip-path: polygon(
            50% 0%,
            100% 25%,
            100% 75%,
            50% 100%,
            0% 75%,
            0% 25%
        );
        background: var(--arcana-white);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        border: none;
        padding: 0;
        font: inherit;
        color: inherit;
        cursor: pointer;
        transition:
            background 150ms ease,
            transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .arcana-hex-border:hover {
        transform: scale(1.06);
    }

    .arcana-hex-border:focus-visible {
        outline: none;
    }

    .arcana-hex-border:focus-visible .arcana-skill-node-hex {
        background: var(--arcana-gold, #f5a623);
        color: var(--arcana-black);
    }

    .arcana-skill-node-hex {
        width: calc(100% - 10px);
        height: calc(100% - 10px);
        clip-path: polygon(
            50% 0%,
            100% 25%,
            100% 75%,
            50% 100%,
            0% 75%,
            0% 25%
        );
        background: var(--arcana-black);
        color: var(--arcana-white);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: clamp(0.1rem, 0.2vw, 0.3rem);
        padding: clamp(0.4rem, 0.5vw, 0.8rem) clamp(0.8rem, 1vw, 1.4rem);
        transition:
            background 150ms ease,
            color 150ms ease;
    }

    .arcana-skill-node-hex--unlocked {
        background: #e0093b;
        color: var(--arcana-white);
    }

    .arcana-node-name {
        font-size: clamp(0.78rem, 1.02vw, 1.38rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        text-align: center;
        line-height: 1.2;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
    }

    .arcana-node-points {
        font-size: clamp(0.72rem, 0.9vw, 1.26rem);
        font-weight: 800;
        opacity: 0.7;
    }

    .arcana-skill-node-hex--unlocked .arcana-node-points {
        opacity: 1;
    }
</style>
