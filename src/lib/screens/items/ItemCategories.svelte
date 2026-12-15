<script lang="ts">
    import KeyHint from "$lib/KeyHint.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import MenuItem from "$lib/MenuItem.svelte";
    import type { ItemData } from "$lib/types/item";
    import { getItemCategoryLabel } from "$lib/utils/items";
    import { applySelectionQuad, buildLetterConfigs } from "$lib/utils/p5Ui";

    let { categories, itemFilterCategory, onSelect, onBack }: {
        categories: ItemData["stats"]["by_category"];
        itemFilterCategory: string | null;
        onSelect: (category: string) => void;
        onBack: () => void;
    } = $props();

    let catNavRef = $state<HTMLElement | undefined>(undefined);
    let catBtnRefs = $state<(HTMLButtonElement | undefined)[]>([]);

    $effect(() => {
        const idx = categories.findIndex((c) => c.name === itemFilterCategory);
        applySelectionQuad(catNavRef, catBtnRefs[idx], idx, "--cat-quad");
    });
</script>

<svg
    class="arcana-items-divider"
    viewBox="-700 0 800 1000"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
>
    <path
        d="M -685.48 -200 A 1993 1993 0 0 1 -685.48 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -634.27 -200 A 2041 2041 0 0 1 -634.27 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -583.24 -200 A 2089 2089 0 0 1 -583.24 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -532.37 -200 A 2137 2137 0 0 1 -532.37 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -481.63 -200 A 2185 2185 0 0 1 -481.63 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -431.02 -200 A 2233 2233 0 0 1 -431.02 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -380.53 -200 A 2281 2281 0 0 1 -380.53 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -330.16 -200 A 2329 2329 0 0 1 -330.16 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -279.88 -200 A 2377 2377 0 0 1 -279.88 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -229.7 -200 A 2425 2425 0 0 1 -229.7 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -179.6 -200 A 2473 2473 0 0 1 -179.6 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M -129.6 -200 A 2521 2521 0 0 1 -129.6 1200"
        fill="none"
        stroke="var(--arcana-gray)"
        stroke-width="48"
    />
    <path
        d="M -79.68 -200 A 2569 2569 0 0 1 -79.68 1200"
        fill="none"
        stroke="var(--arcana-black)"
        stroke-width="48"
    />
    <path
        d="M 0 0 A 2596 2596 0 0 1 0 1000"
        fill="none"
        stroke="var(--arcana-white)"
        stroke-width="6"
    />
</svg>

<div class="arcana-items-sidebar">
    <nav class="arcana-items-cat-nav" bind:this={catNavRef}>
        <ul class="arcana-items-cat-list">
            {#each categories as cat, i}
                <li
                    class="arcana-items-cat-line"
                    style:z-index={itemFilterCategory === cat.name
                        ? 10
                        : 0}
                >
                    <button
                        type="button"
                        class="arcana-items-cat-btn"
                        class:is-active={itemFilterCategory ===
                            cat.name}
                        bind:this={catBtnRefs[i]}
                        onclick={() => onSelect(cat.name)}
                        onmouseenter={() => onSelect(cat.name)}
                    >
                        <MenuItem
                            letters={buildLetterConfigs(
                                getItemCategoryLabel(cat.name),
                                i,
                            )}
                            active={itemFilterCategory === cat.name}
                        />
                    </button>
                </li>
            {/each}
        </ul>
        <div class="arcana-items-cat-quad" aria-hidden="true"></div>
    </nav>

    <button type="button" class="arcana-back-btn" onclick={onBack}>
        <KeyHint key="Esc" fontSize={36} />
        <PromptWord text="Back" fontSize={72} />
    </button>
</div>

<style>
    .arcana-items-divider {
        position: absolute;
        top: 0;
        left: clamp(26rem, 42vw, 46rem);
        height: 100vh;
        /* width derived from viewBox aspect ratio (800:1000 = 4:5) */
        width: 80vh;
        /* align viewBox x=0 (white arc's rightmost boundary) to the grid column border.
           viewBox x=0 is at 700/800 = 87.5% of SVG box width. */
        transform: translateX(-87.5%);
        z-index: 0;
        pointer-events: none;
        overflow: visible;
    }

    /* ── Left sidebar: category nav + stats ── */
    .arcana-items-sidebar {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: clamp(1.5rem, 2.5vh, 3rem) clamp(1.5rem, 2vw, 3rem)
            clamp(1rem, 1.5vh, 2rem);
        box-sizing: border-box;
        overflow-y: auto;
        position: relative;
        z-index: 1;
    }

    .arcana-items-cat-nav {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        margin-bottom: auto;
        padding: 3.2rem 0 3.2rem 0.8rem;
    }

    .arcana-items-cat-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
    }

    .arcana-items-cat-line {
        margin: -0.64rem 0;
        position: relative;
    }

    .arcana-items-cat-line:nth-child(odd) {
        margin-left: 0;
    }

    .arcana-items-cat-line:nth-child(even) {
        margin-left: 3.2vw;
    }

    .arcana-items-cat-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        border: none;
        background: var(--arcana-black);
        cursor: pointer;
        padding: 1.28rem 3.2rem 1.28rem 2.56rem;
        width: fit-content;
        transition: background-color 140ms ease;
    }

    .arcana-items-cat-btn:not(.is-active):hover {
        background: var(--arcana-red);
    }

    .arcana-items-cat-btn.is-active {
        background: var(--arcana-red);
        z-index: 1;
    }

    .arcana-items-cat-btn :global(.p5m) {
        font-size: clamp(3.2rem, 5.12vw, 4.8rem);
    }

    /* Per-item rotation + clip-path via <li> wrapper */
    .arcana-items-cat-line:nth-child(6n + 1) .arcana-items-cat-btn {
        transform: rotate(-5deg);
        clip-path: polygon(0% 8%, 100% 0%, 98% 92%, 2% 100%);
    }
    .arcana-items-cat-line:nth-child(6n + 2) .arcana-items-cat-btn {
        transform: rotate(-3deg);
        clip-path: polygon(1% 5%, 99% 0%, 97% 96%, 0% 100%);
    }
    .arcana-items-cat-line:nth-child(6n + 3) .arcana-items-cat-btn {
        transform: rotate(-1deg);
        clip-path: polygon(2% 0%, 100% 4%, 96% 100%, 0% 92%);
    }
    .arcana-items-cat-line:nth-child(6n + 4) .arcana-items-cat-btn {
        transform: rotate(1deg);
        clip-path: polygon(0% 6%, 98% 0%, 100% 94%, 3% 100%);
    }
    .arcana-items-cat-line:nth-child(6n + 5) .arcana-items-cat-btn {
        transform: rotate(2deg);
        clip-path: polygon(1% 0%, 97% 4%, 99% 100%, 2% 96%);
    }
    .arcana-items-cat-line:nth-child(6n + 6) .arcana-items-cat-btn {
        transform: rotate(-2deg);
        clip-path: polygon(0% 4%, 100% 0%, 98% 96%, 1% 100%);
    }

    .arcana-items-cat-quad {
        position: absolute;
        left: var(--cat-quad-x, -9999px);
        top: var(--cat-quad-y, -9999px);
        width: var(--cat-quad-w, 0);
        height: var(--cat-quad-h, 0);
        transform: rotate(var(--cat-quad-rot, 0deg));
        z-index: 15;
        background: var(--arcana-red);
        mix-blend-mode: difference;
        clip-path: var(
            --cat-quad-clip,
            polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)
        );
        pointer-events: none;
        transition:
            left 120ms ease,
            top 120ms ease,
            width 120ms ease,
            height 120ms ease,
            transform 120ms ease,
            clip-path 120ms ease;
    }
</style>
