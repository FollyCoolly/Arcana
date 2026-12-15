<script lang="ts">
    import { formatDifficultyGrade } from "$lib/utils/missions";
    import type { MissionRow } from "./navigation.svelte";

    let { rows, selectedIndex, phanMode, onSelect, onOpen }: {
        rows: MissionRow[];
        selectedIndex: number;
        phanMode: boolean;
        onSelect: (index: number) => void;
        onOpen: (index: number) => void;
    } = $props();

    let rowRefs = $state<(HTMLButtonElement | undefined)[]>([]);

    $effect(() => {
        rowRefs[selectedIndex]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
</script>

{#if rows.length}
    <div class="arcana-missions-list">
        {#each rows as mission, i (mission.id)}
            {@const stamp = phanMode ? "proposed" : mission.status}
            {@const grade = formatDifficultyGrade(mission.difficulty)}
            <button
                type="button"
                class="arcana-mission-row"
                class:is-selected={selectedIndex === i}
                class:is-completed={mission.status === "completed"}
                class:is-archived={mission.status === "archived"}
                bind:this={rowRefs[i]}
                onclick={() => onOpen(i)}
                onmouseenter={() => onSelect(i)}
                onkeydown={(event) => {
                    // Enter is handled once by the screen, including when Tab moved focus.
                    if (event.key === "Enter") onSelect(i);
                }}
            >
                <img
                    class="arcana-mission-stamp"
                    src="/ui/mission_state/{stamp === 'completed' ? 'clear' : stamp}.png"
                    alt={stamp}
                />
                <span class="arcana-mission-name">{mission.title}</span>
                <span class="arcana-mission-grade" data-grade={grade}>{grade}</span>
            </button>
        {/each}
    </div>
{:else}
    <p class="state-text">{phanMode ? "No new requests." : "No missions yet."}</p>
{/if}

<style>
    .arcana-missions-list {
        list-style: none;
        margin: 0;
        margin-left: var(--missions-content-left);
        width: var(--missions-content-width);
        padding: 0;
        padding-bottom: 4rem;
        transform: translateY(10rem);
        display: flex;
        flex-direction: column;
        gap: 0;
    }

    /* ── Mission rows ── */
    .arcana-mission-row {
        display: grid;
        grid-template-columns: var(--mission-grid-columns);
        width: 100%;
        column-gap: 0;
        align-items: center;
        height: 7rem;
        padding: 0;
        border: 0;
        color: inherit;
        background: transparent;
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition:
            color 100ms ease,
            transform 100ms ease;
        clip-path: polygon(0% 4%, 100% 0%, 100% 96%, 0% 100%);
        position: relative;
    }

    .arcana-mission-row::before {
        content: "";
        position: absolute;
        inset: 0;
        left: -3rem;
        right: -5rem;
        background: transparent;
        clip-path: polygon(1% 30%, 100% 10%, 95% 100%, 3% 90%);
        pointer-events: none;
        z-index: -1;
        transition: background 100ms ease;
    }

    .arcana-mission-row.is-selected {
        background: transparent;
        transform: scaleY(1.08);
        clip-path: none;
        z-index: 2;
    }

    .arcana-mission-row.is-selected::before {
        background: #e5191c;
    }

    .arcana-mission-row.is-completed {
        opacity: 0.55;
    }

    .arcana-mission-row.is-archived {
        opacity: 0.3;
    }

    .arcana-mission-row.is-selected.is-completed,
    .arcana-mission-row.is-selected.is-archived {
        opacity: 1;
    }

    /* ── Status stamp ── */
    .arcana-mission-stamp {
        display: block;
        width: 80%;
        height: 80%;
        object-fit: contain;
    }

    .arcana-mission-row.is-completed .arcana-mission-stamp {
        opacity: 0.9;
    }

    .arcana-mission-row.is-selected .arcana-mission-stamp {
        opacity: 1;
    }

    /* ── Mission name ── */
    .arcana-mission-name {
        min-width: 0;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;

        font-size: 3rem;
        font-weight: 1000;
        color: #ffffff;
        letter-spacing: 0.03em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* ── Grade letter ── */
    .arcana-mission-grade {
        text-align: center;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;
        font-size: 8rem;
        font-weight: 900;
        color: #ffffff;
        background: none;
        padding: 0;
        clip-path: none;
        line-height: 1;
        overflow: hidden;
    }

    .arcana-mission-grade[data-grade="S"] {
        color: #e5191c;
    }

    .arcana-mission-grade[data-grade="--"] {
        font-size: clamp(0.9rem, 1vw, 1.5rem);
        opacity: 0.3;
    }

    .arcana-mission-row.is-selected .arcana-mission-grade {
        color: #ffffff;
    }
</style>
