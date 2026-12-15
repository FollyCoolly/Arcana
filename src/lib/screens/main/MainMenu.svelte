<script lang="ts">
    import MenuItem from "$lib/MenuItem.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import KeyHint from "$lib/KeyHint.svelte";
    import { MENU_ITEMS, MENU_LETTER_DATA, MENU_QUAD_CONFIGS } from "./menu";

    let {
        focusedMenuIndex, menuFeedback, setFocusedMenuIndex, activateMenuItem, hideInterface,
    }: {
        focusedMenuIndex: number;
        menuFeedback: string | null;
        setFocusedMenuIndex: (index: number) => void;
        activateMenuItem: (index: number) => Promise<void>;
        hideInterface: () => Promise<void>;
    } = $props();

    let commandRef = $state<HTMLElement | undefined>(undefined);
    let menuItemRefs = $state<(HTMLButtonElement | undefined)[]>([]);

    $effect(() => {
        const idx = focusedMenuIndex;
        const btn = menuItemRefs[idx];
        const container = commandRef;
        if (!btn || !container) return;

        const btnRect = btn.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();

        const centerX = btnRect.left + btnRect.width / 2 - containerRect.left;
        const centerY = btnRect.top + btnRect.height / 2 - containerRect.top;

        const quadW = btn.offsetWidth * 1.8;
        const quadH = btn.offsetHeight * 1.6;
        const cfg = MENU_QUAD_CONFIGS[idx] ?? {
            rot: 0,
            clip: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
        };

        container.style.setProperty("--quad-x", `${centerX - quadW / 2}px`);
        container.style.setProperty("--quad-y", `${centerY - quadH / 2}px`);
        container.style.setProperty("--quad-w", `${quadW}px`);
        container.style.setProperty("--quad-h", `${quadH}px`);
        container.style.setProperty("--quad-rot", `${cfg.rot}deg`);
        container.style.setProperty("--quad-clip", cfg.clip);
    });
</script>

<div class="arcana-star-left" aria-hidden="true">
    <div class="arcana-star-stack">
        <div class="arcana-star arcana-star-1"></div>
        <div class="arcana-star arcana-star-2"></div>
        <div class="arcana-star arcana-star-3"></div>
        <div class="arcana-star arcana-star-4"></div>
        <div class="arcana-star arcana-star-5"></div>
        <div class="arcana-star arcana-star-6"></div>
        <div class="arcana-star arcana-star-7"></div>
        <div class="arcana-star arcana-star-8"></div>
    </div>
    <div class="arcana-star-stack arcana-star-small">
        <div class="arcana-star arcana-sm-1"></div>
        <div class="arcana-star arcana-sm-2"></div>
        <div class="arcana-star arcana-sm-3"></div>
        <div class="arcana-star arcana-sm-4"></div>
        <div class="arcana-star arcana-sm-5"></div>
        <div class="arcana-star arcana-sm-6"></div>
    </div>
</div>
<div class="arcana-star-right" aria-hidden="true">
    <div class="arcana-star-stack">
        <div class="arcana-star arcana-star-solid"></div>
    </div>
    <div class="arcana-star-stack arcana-star-small">
        <div class="arcana-star arcana-sm-solid"></div>
    </div>
</div>
<div class="arcana-diagonal-line" aria-hidden="true"></div>

<div class="arcana-prompt-hints">
    <button
        type="button"
        class="arcana-prompt-hint"
        onclick={() => void hideInterface()}
    >
        <KeyHint key="Esc" fontSize={36} />
        <PromptWord text="Hide" fontSize={72} />
    </button>
    <button
        type="button"
        class="arcana-prompt-hint"
        onclick={() => void activateMenuItem(focusedMenuIndex)}
    >
        <KeyHint key="↵" fontSize={36} />
        <PromptWord text="Confirm" fontSize={72} />
    </button>
</div>

<aside class="arcana-command" bind:this={commandRef}>
    <ul class="arcana-menu">
        {#each MENU_ITEMS as item, index}
            <li
                class="arcana-menu-line"
                style:position="relative"
                style:z-index={focusedMenuIndex === index ? 10 : 0}
            >
                <button
                    type="button"
                    class="arcana-menu-item"
                    class:is-focused={focusedMenuIndex === index}
                    class:is-disabled={!item.enabled}
                    aria-disabled={!item.enabled}
                    onclick={() => void activateMenuItem(index)}
                    onmouseenter={() => setFocusedMenuIndex(index)}
                    bind:this={menuItemRefs[index]}
                >
                    <MenuItem
                        letters={MENU_LETTER_DATA[item.id]}
                        active={focusedMenuIndex === index}
                    />
                </button>
            </li>
        {/each}
    </ul>
    <div class="arcana-selection-quad" aria-hidden="true"></div>

    <footer class="arcana-command-foot">
        {#if menuFeedback}
            <p class="arcana-feedback">{menuFeedback}</p>
        {/if}
    </footer>
</aside>

<style>
    .arcana-star-stack {
        position: absolute;
        top: 50%;
        left: 35%;
        width: 80vh;
        aspect-ratio: 1;
        transform: translate(-50%, -50%) rotate(-14deg);
        z-index: 0;
        pointer-events: none;
    }

    .arcana-star {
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

    .arcana-star-1 {
        background: var(--arcana-white);
        transform: scale(0.92);
    }
    .arcana-star-2 {
        background: var(--arcana-black);
        transform: scale(0.8);
    }
    .arcana-star-3 {
        background: var(--arcana-white);
        transform: scale(0.68);
    }
    .arcana-star-4 {
        background: var(--arcana-black);
        transform: scale(0.56);
    }
    .arcana-star-5 {
        background: var(--arcana-white);
        transform: scale(0.44);
    }
    .arcana-star-6 {
        background: var(--arcana-black);
        transform: scale(0.32);
    }
    .arcana-star-7 {
        background: var(--arcana-white);
        transform: scale(0.2);
    }
    .arcana-star-8 {
        background: var(--arcana-black);
        transform: scale(0.08);
    }

    .arcana-star-solid {
        background: var(--arcana-black);
        transform: scale(0.92);
    }

    .arcana-star-small {
        top: 62%;
        left: 35%;
        transform: translate(-50%, -50%) rotate(20deg);
    }

    .arcana-sm-1 {
        background: var(--arcana-white);
        transform: scale(0.5);
    }
    .arcana-sm-2 {
        background: var(--arcana-black);
        transform: scale(0.48);
    }
    .arcana-sm-3 {
        background: var(--arcana-white);
        transform: scale(0.38);
    }
    .arcana-sm-4 {
        background: var(--arcana-black);
        transform: scale(0.28);
    }
    .arcana-sm-5 {
        background: var(--arcana-white);
        transform: scale(0.18);
    }
    .arcana-sm-6 {
        background: var(--arcana-black);
        transform: scale(0.08);
    }

    .arcana-sm-solid {
        background: var(--arcana-black);
        transform: scale(0.52);
    }

    .arcana-star-left {
        position: absolute;
        inset: 0;
        clip-path: polygon(0 0, 20% 0, 50% 100%, 0 100%);
        z-index: 0;
        pointer-events: none;
    }

    .arcana-star-right {
        position: absolute;
        inset: 0;
        clip-path: polygon(20% 0, 100% 0, 100% 100%, 50% 100%);
        z-index: 0;
        pointer-events: none;
    }

    .arcana-diagonal-line {
        position: absolute;
        inset: 0;
        clip-path: polygon(19.85% 0%, 20.15% 0%, 50.15% 100%, 49.85% 100%);
        background: var(--arcana-white);
        z-index: 1;
        pointer-events: none;
    }

    .arcana-command {
        position: absolute;
        left: 30%;
        top: 50%;
        width: min(75vw, 1200px);
        z-index: 2;
        transform: translateY(-50%);
    }

    .arcana-menu {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .arcana-menu-line {
        margin: -1rem 0;
    }

    .arcana-menu-line:nth-child(1) {
        margin-left: 1.5vw;
    }
    .arcana-menu-line:nth-child(2) {
        margin-left: 5vw;
    }
    .arcana-menu-line:nth-child(3) {
        margin-left: 1vw;
    }
    .arcana-menu-line:nth-child(4) {
        margin-left: 7.5vw;
    }
    .arcana-menu-line:nth-child(5) {
        margin-left: 7vw;
    }
    .arcana-menu-line:nth-child(6) {
        margin-left: 10vw;
    }
    .arcana-menu-line:nth-child(1) .arcana-menu-item {
        transform: rotate(-30deg);
        clip-path: polygon(0% 10%, 100% 0%, 90% 88%, 10% 96%);
    }
    .arcana-menu-line:nth-child(2) .arcana-menu-item {
        transform: rotate(-27deg);
        clip-path: polygon(0% 5%, 99% 10%, 96% 94%, 2% 100%);
    }
    .arcana-menu-line:nth-child(3) .arcana-menu-item {
        transform: rotate(-20deg);
        clip-path: polygon(2% 0%, 100% 8%, 98% 100%, 0% 90%);
    }
    .arcana-menu-line:nth-child(4) .arcana-menu-item {
        transform: rotate(-8deg);
        clip-path: polygon(0% 6%, 98% 0%, 100% 92%, 1% 100%);
    }
    .arcana-menu-line:nth-child(5) .arcana-menu-item {
        transform: rotate(-2deg);
        clip-path: polygon(1% 0%, 100% 4%, 97% 96%, 0% 100%);
    }
    .arcana-menu-line:nth-child(6) .arcana-menu-item {
        transform: rotate(2deg);
        clip-path: polygon(0% 8%, 99% 0%, 100% 100%, 3% 92%);
    }
    .arcana-menu-item {
        width: fit-content;
        border: 0;
        padding: 1rem 4rem;
        display: flex;
        align-items: center;
        gap: 0.2rem;
        cursor: pointer;
        color: var(--arcana-white);
        background: var(--arcana-black);
        transition: background-color 140ms ease;
    }

    .arcana-menu-item:not(.is-disabled):hover,
    .arcana-menu-item.is-focused {
        background: var(--arcana-red);
    }

    .arcana-menu-item.is-disabled {
        cursor: default;
    }

    .arcana-menu-item:focus-visible {
        outline: 0.16rem solid var(--arcana-white);
        outline-offset: 0.12rem;
    }

    .arcana-selection-quad {
        position: absolute;
        left: var(--quad-x);
        top: var(--quad-y);
        width: var(--quad-w);
        height: var(--quad-h);
        transform: rotate(var(--quad-rot));
        z-index: 15;
        background: var(--arcana-red);
        mix-blend-mode: difference;
        clip-path: var(
            --quad-clip,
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

    .arcana-command-foot {
        margin-top: 1rem;
        transform: rotate(2deg);
    }

    .arcana-feedback {
        margin: 0;
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--arcana-white);
        background: var(--arcana-red);
        display: inline-block;
        padding: 0.24rem 0.42rem;
    }

    .arcana-prompt-hints {
        position: fixed;
        bottom: clamp(1.5rem, 3vh, 3.5rem);
        left: clamp(1.5rem, 3vw, 4rem);
        z-index: 10;
        display: flex;
        flex-direction: row;
        gap: 0.5rem;
    }

    .arcana-prompt-hint {
        display: flex;
        align-items: center;
        gap: 0;
        background: none;
        border: none;
        padding: 0;
        cursor: pointer;
        transition: transform 120ms ease;
    }

    .arcana-prompt-hint:hover {
        transform: scale(1.06);
    }

    .arcana-prompt-hint :global(.p5-prompt-word) {
        margin-left: -1rem;
    }

    @media (max-width: 980px) {
        .arcana-command {
            position: relative;
            left: auto;
            top: auto;
            width: 100%;
            max-width: 660px;
            margin: 0.9rem auto 0;
            transform: rotate(0);
            padding: 0 0.6rem;
            box-sizing: border-box;
        }

        .arcana-selection-quad {
            display: none;
        }
    }
</style>
