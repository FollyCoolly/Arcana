<script lang="ts">
    import MenuItem from "$lib/MenuItem.svelte";
    import type { PackAchievements } from "$lib/types/achievement";
    import { applySelectionQuad, buildLetterConfigs } from "$lib/utils/p5Ui";

    let { packs, selectedPackIndex, selectPack }: {
        packs: PackAchievements[];
        selectedPackIndex: number;
        selectPack: (index: number) => void;
    } = $props();

    let sidebarRef = $state<HTMLElement | undefined>(undefined);
    let packBtnRefs = $state<(HTMLButtonElement | undefined)[]>([]);

    $effect(() => {
        applySelectionQuad(
            sidebarRef,
            packBtnRefs[selectedPackIndex],
            selectedPackIndex,
            "--pack-quad",
        );
    });
</script>

<nav class="arcana-ach-sidebar" bind:this={sidebarRef}>
    <ul class="arcana-ach-pack-list">
        {#each packs as pack, pi}
            <li
                class="arcana-ach-pack-line"
                style:z-index={pi === selectedPackIndex ? 10 : 0}
            >
                <button
                    type="button"
                    class="arcana-ach-pack-btn"
                    class:is-active={pi === selectedPackIndex}
                    onclick={() => selectPack(pi)}
                    onmouseenter={() => selectPack(pi)}
                    bind:this={packBtnRefs[pi]}
                >
                    <MenuItem
                        letters={buildLetterConfigs(
                            pack.pack_name,
                            pi,
                        )}
                        active={pi === selectedPackIndex}
                    />
                </button>
            </li>
        {/each}
    </ul>
    <div class="arcana-ach-pack-quad" aria-hidden="true"></div>
</nav>

<style>
    /* ── Sidebar (main menu style) ── */

    .arcana-ach-sidebar {
        position: relative;
        overflow-y: auto;
        height: 100%;
        padding: clamp(1.5rem, 2.5vh, 4rem) clamp(1.2rem, 2vw, 3rem)
            clamp(6rem, 10vh, 10rem) clamp(1.5rem, 2.5vw, 4rem);
        box-sizing: border-box;
        scrollbar-gutter: stable;
    }

    .arcana-ach-sidebar::-webkit-scrollbar {
        width: 14px;
    }
    .arcana-ach-sidebar::-webkit-scrollbar-track {
        background: var(--arcana-black, #000);
        border: 4px solid var(--arcana-white, #fff);
        border-radius: 0;
        margin-top: 12vh;
        margin-bottom: 12vh;
    }
    .arcana-ach-sidebar::-webkit-scrollbar-thumb {
        background: var(--arcana-white, #fff);
        border-radius: 0;
        border: none;
    }
    .arcana-ach-sidebar::-webkit-scrollbar-thumb:hover {
        background: var(--arcana-white, #fff);
    }

    .arcana-ach-pack-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
    }

    .arcana-ach-pack-line {
        margin: -1.2rem 0;
        position: relative;
    }

    .arcana-ach-pack-line:nth-child(odd) {
        margin-left: 0;
    }
    .arcana-ach-pack-line:nth-child(even) {
        margin-left: 3vw;
    }

    .arcana-ach-pack-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        border: none;
        background: var(--arcana-black);
        cursor: pointer;
        padding: 1.1rem 2.8rem 1.1rem 2.4rem;
        width: fit-content;
        transition: background-color 140ms ease;
    }

    .arcana-ach-pack-btn:not(.is-active):hover {
        background: var(--arcana-red);
    }

    .arcana-ach-pack-btn.is-active {
        background: var(--arcana-red);
    }

    /* Per-item rotation + clip-path */
    .arcana-ach-pack-line:nth-child(6n + 1) .arcana-ach-pack-btn {
        transform: rotate(-5deg);
        clip-path: polygon(0% 8%, 100% 0%, 98% 92%, 2% 100%);
    }
    .arcana-ach-pack-line:nth-child(6n + 2) .arcana-ach-pack-btn {
        transform: rotate(-3deg);
        clip-path: polygon(1% 5%, 99% 0%, 97% 96%, 0% 100%);
    }
    .arcana-ach-pack-line:nth-child(6n + 3) .arcana-ach-pack-btn {
        transform: rotate(-1deg);
        clip-path: polygon(2% 0%, 100% 4%, 96% 100%, 0% 92%);
    }
    .arcana-ach-pack-line:nth-child(6n + 4) .arcana-ach-pack-btn {
        transform: rotate(1deg);
        clip-path: polygon(0% 6%, 98% 0%, 100% 94%, 3% 100%);
    }
    .arcana-ach-pack-line:nth-child(6n + 5) .arcana-ach-pack-btn {
        transform: rotate(2deg);
        clip-path: polygon(1% 0%, 97% 4%, 99% 100%, 2% 96%);
    }
    .arcana-ach-pack-line:nth-child(6n + 6) .arcana-ach-pack-btn {
        transform: rotate(-2deg);
        clip-path: polygon(0% 4%, 100% 0%, 98% 96%, 1% 100%);
    }

    .arcana-ach-pack-btn :global(.p5m) {
        font-size: clamp(3.6rem, 7vw, 5.6rem);
    }

    .arcana-ach-pack-quad {
        position: absolute;
        left: var(--pack-quad-x);
        top: var(--pack-quad-y);
        width: var(--pack-quad-w);
        height: var(--pack-quad-h);
        transform: rotate(var(--pack-quad-rot));
        z-index: 15;
        background: var(--arcana-red);
        mix-blend-mode: difference;
        clip-path: var(
            --pack-quad-clip,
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
