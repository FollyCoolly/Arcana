<script lang="ts">
    import KeyHint from "$lib/KeyHint.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import { MISSION_SORT_OPTIONS as SORT_OPTIONS, getMissionSortCarousel } from "$lib/utils/missions";

    let { sortIndex, cycleSort }: {
        sortIndex: number;
        cycleSort: (step: number) => void;
    } = $props();

    let sortCarousel = $derived(getMissionSortCarousel(sortIndex));
</script>

<header class="arcana-missions-sort-bar">
    <div class="arcana-sort-side-label arcana-sort-side-label--prev">
        <PromptWord
            text={SORT_OPTIONS[sortCarousel[0]].label}
            fontSize={44}
        />
    </div>
    <button
        type="button"
        class="arcana-sort-key-btn arcana-sort-key-btn--prev"
        onclick={() => cycleSort(-1)}
        aria-label="Previous sort"
    >
        <KeyHint key="Q" fontSize={30} />
    </button>
    <div class="arcana-sort-current-label">
        <PromptWord
            text={`Sort by ${SORT_OPTIONS[sortCarousel[1]].label}`}
            fontSize={54}
        />
    </div>
    <button
        type="button"
        class="arcana-sort-key-btn arcana-sort-key-btn--next"
        onclick={() => cycleSort(1)}
        aria-label="Next sort"
    >
        <KeyHint key="E" fontSize={30} />
    </button>
    <div class="arcana-sort-side-label arcana-sort-side-label--next">
        <PromptWord
            text={SORT_OPTIONS[sortCarousel[2]].label}
            fontSize={44}
        />
    </div>
</header>

<style>
    /* ── Sort prompts ── */
    .arcana-missions-sort-bar {
        --sort-side-slot: clamp(8rem, 10vw, 13rem);
        --sort-current-slot: clamp(18rem, 24vw, 30rem);
        flex-shrink: 0;
        display: grid;
        grid-template-columns:
            var(--sort-side-slot) auto var(--sort-current-slot) auto
            var(--sort-side-slot);
        align-items: center;
        justify-content: center;
        background: transparent;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;
        font-weight: 600;
        padding: clamp(0.25rem, 0.4vw, 0.6rem) clamp(1rem, 1.2vw, 2rem);
        column-gap: clamp(0.2rem, 0.45vw, 0.7rem);
        transform: translate(-30rem, 2rem) rotate(-2deg);
    }

    .arcana-sort-side-label,
    .arcana-sort-current-label {
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 0;
        pointer-events: none;
    }

    .arcana-sort-side-label--prev {
        justify-content: flex-end;
    }

    .arcana-sort-side-label--next {
        justify-content: flex-start;
    }

    .arcana-sort-key-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        padding: 0;
        background: transparent;
        cursor: pointer;
        transition: transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .arcana-sort-key-btn:hover {
        transform: scale(1.08) rotate(-2deg);
    }

    .arcana-sort-key-btn:focus-visible {
        outline: 0.16rem solid #ffffff;
        outline-offset: 0.16rem;
    }

    .arcana-sort-side-label :global(.p5-prompt-word) {
        max-width: 100%;
        height: auto;
    }

    .arcana-sort-current-label :global(.p5-prompt-word) {
        max-width: 100%;
        height: auto;
    }
</style>
