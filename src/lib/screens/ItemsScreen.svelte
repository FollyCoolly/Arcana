<script lang="ts">
    import { onMount } from "svelte";
    import { invoke } from "@tauri-apps/api/core";
    import ItemCategories from "./items/ItemCategories.svelte";
    import { createItemFan } from "./items/itemFan.svelte";
    import type { ItemData, ItemWithComputed } from "$lib/types/item";
    import {
        filterAndSortItems,
        getItemClipPath,
        getItemPillContent,
        getItemWidthPercent,
        nextItemSort,
        type ItemSortDir as SortDir,
        type ItemSortKey as SortKey,
    } from "$lib/utils/items";

    let { onBack }: { onBack: () => void } = $props();

    let itemLoading = $state(false);
    let itemError = $state<string | null>(null);
    let itemData = $state<ItemData | null>(null);
    let selectedItem = $state<ItemWithComputed | null>(null);
    let itemFilterCategory = $state<string | null>(null);
    let selectedIndex = $state(0);
    let sortKey = $state<SortKey>("name");
    let sortDir = $state<SortDir>("asc");

    function toggleSort(key: SortKey) {
        const next = nextItemSort(sortKey, sortDir, key);
        sortKey = next.sortKey;
        sortDir = next.sortDir;
        selectedIndex = 0;
        selectedItem = null;
    }

    function getSortIndicator(key: SortKey): string {
        if (sortKey !== key) return "";
        return sortDir === "asc" ? " ▲" : " ▼";
    }

    function getPillContent(
        item: ItemWithComputed,
    ): { main: string; unit: string } | null {
        return getItemPillContent(item, sortKey);
    }

    let items = $derived(
        filterAndSortItems(itemData?.items ?? [], itemFilterCategory, sortKey, sortDir),
    );

    const fan = createItemFan(() => {
        void items;
        void selectedItem;
    });

    function selectCategory(category: string) {
        itemFilterCategory = category;
        selectedItem = null;
    }

    function selectRow(index: number) {
        selectedIndex = index;
        selectedItem = items[index];
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            event.preventDefault();
            onBack();
            return;
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        if (!items.length) return;

        const step = event.key === "ArrowDown" ? 1 : -1;
        selectRow(Math.max(0, Math.min(selectedIndex + step, items.length - 1)));
        fan.rows[selectedIndex]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    async function loadItemData() {
        itemLoading = true;
        itemError = null;

        try {
            itemData = await invoke<ItemData>("load_items");
            if (itemData.stats.by_category.length > 0) {
                itemFilterCategory = itemData.stats.by_category[0].name;
            }
        } catch (error) {
            itemError =
                typeof error === "string" ? error : "Failed to load item data.";
            itemData = null;
        } finally {
            itemLoading = false;
        }
    }

    onMount(() => {
        if (!itemData && !itemLoading) {
            void loadItemData();
        }

        window.addEventListener("keydown", handleKeydown);
        return () => {
            window.removeEventListener("keydown", handleKeydown);
        };
    });
</script>

<section class="arcana-stage">
    {#if itemLoading}
        <p class="state-text" style="padding: 2rem;">Loading items...</p>
    {:else if itemError}
        <p class="state-text error" style="padding: 2rem;">{itemError}</p>
    {:else if itemData}
        <div class="arcana-items-layout">
            <ItemCategories
                categories={itemData.stats.by_category}
                {itemFilterCategory}
                onSelect={selectCategory}
                {onBack}
            />

            <!-- Tangent scroll indicator (read-only, decorative) -->
            <div
                class="arcana-items-scroll-indicator"
                aria-hidden="true"
                style="--thumb-ratio: {fan.thumbRatio}; --scroll-ratio: {fan.scrollRatio};"
            >
                <div class="arcana-items-scroll-track">
                    <div class="arcana-items-scroll-thumb"></div>
                </div>
            </div>

            <!-- RIGHT: Sort + list + summary -->
            <div class="arcana-items-content">
                <div class="arcana-items-sort-bar">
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
                        class:active={sortKey === "days_owned"}
                        onclick={() => toggleSort("days_owned")}
                    >
                        Owned{getSortIndicator("days_owned")}
                    </button>
                    <button
                        type="button"
                        class="arcana-ach-tab"
                        class:active={sortKey === "price"}
                        onclick={() => toggleSort("price")}
                    >
                        Price{getSortIndicator("price")}
                    </button>
                    <button
                        type="button"
                        class="arcana-ach-tab"
                        class:active={sortKey === "daily_cost"}
                        onclick={() => toggleSort("daily_cost")}
                    >
                        Daily{getSortIndicator("daily_cost")}
                    </button>
                </div>
                <div class="arcana-items-list" bind:this={fan.list}>
                    {#each items as item, i}
                        {@const pill = getPillContent(item)}
                        <button
                            type="button"
                            class="arcana-item-row"
                            class:is-selected={selectedItem?.id === item.id}
                            bind:this={fan.rows[i]}
                            style="width: {getItemWidthPercent(
                                item,
                            )}%; --row-clip: {getItemClipPath(item)};"
                            onclick={() => selectRow(i)}
                            onmouseenter={() => selectRow(i)}
                        >
                            {#if selectedItem?.id === item.id}
                                <span
                                    class="arcana-item-selection-tri"
                                    aria-hidden="true"
                                ></span>
                            {/if}
                            <span class="arcana-item-row-name">{item.name}</span>
                            {#if pill}
                                <span class="arcana-item-pill" aria-hidden="true">
                                    <span class="arcana-item-pill-main"
                                        >{pill.main}</span
                                    >
                                    <span class="arcana-item-pill-unit"
                                        >{pill.unit}</span
                                    >
                                </span>
                            {/if}
                        </button>
                    {/each}
                </div>
            </div>
        </div>
    {:else}
        <p class="state-text" style="padding: 2rem;">
            Item data is not available yet.
        </p>
    {/if}
</section>

<style>
    .arcana-items-layout {
        display: grid;
        grid-template-columns: clamp(26rem, 42vw, 46rem) 1fr;
        overflow: hidden;
        height: 100vh;
        margin: 0;
        position: relative;
    }

    /* ── Tangent scroll indicator (read-only) ──
       Tangent to the white arc at viewBox (17.58, 900).
       In screen coords: 1.758vh right of divider line, at 90vh from top.
       Tangent angle from vertical: atan(400 / 2569) ≈ 8.85° to the right-up. */
    .arcana-items-scroll-indicator {
        position: absolute;
        top: 90vh;
        left: clamp(26rem, 42vw, 46rem);
        /* 1.758vh (tangent-point x offset) + 0.6vh (white arc stroke width).
           translate Y by -100% so the bar's bottom edge sits at top:90vh. */
        transform: translate(2.358vh, -100%) rotate(8.85deg);
        transform-origin: left bottom;
        z-index: 10;
        pointer-events: none;
        /* 40vh tall, 28px wide (2× achievements scrollbar size) */
        height: 40vh;
        width: 28px;
    }

    .arcana-items-scroll-track {
        position: relative;
        width: 100%;
        height: 100%;
        background: var(--arcana-black);
        border: 4px solid var(--arcana-white);
        box-sizing: border-box;
    }

    .arcana-items-scroll-thumb {
        position: absolute;
        left: 0;
        right: 0;
        /* Height: proportion of viewport/content */
        height: calc(var(--thumb-ratio, 1) * 100%);
        /* Top: scroll ratio × (track height - thumb height) */
        top: calc(
            var(--scroll-ratio, 0) * (100% - var(--thumb-ratio, 1) * 100%)
        );
        background: var(--arcana-white);
    }

    /* ── Right content: list ── */
    .arcana-items-content {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: clamp(0.5rem, 1vh, 1rem) clamp(1rem, 2vw, 3rem)
            clamp(0.5rem, 1vh, 1rem) 0;
        box-sizing: border-box;
        overflow: hidden;
    }

    /* ── Sort bar (above the list, aligned to list's visual x-start) ── */
    .arcana-items-sort-bar {
        display: flex;
        align-items: center;
        gap: clamp(0.3rem, 0.5vw, 0.8rem);
        flex-wrap: wrap;
        padding: clamp(1rem, 2vh, 2rem) 0 clamp(0.5rem, 1vh, 1rem) 11vw;
        position: relative;
        z-index: 2;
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

    /* ── Item list: radial fan from left ── */
    .arcana-items-list {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        /* Generous vertical padding so items can scroll through the center zone */
        padding: 40vh 0 40vh 0;
        padding-left: 8vw;
        transform: translate(3vw, -8vh) rotate(8.85deg);
        transform-origin: 0% 0%;
        gap: 0;
        scrollbar-width: none;
    }

    .arcana-items-list::-webkit-scrollbar {
        display: none;
    }

    .arcana-item-row {
        display: flex;
        align-items: center;
        border: none;
        color: var(--arcana-white);
        cursor: pointer;
        padding: clamp(2.4rem, 6vw, 5rem) clamp(1.2rem, 1.5vw, 2.5rem);
        margin-bottom: -2vw;
        font-family: inherit;
        font-size: clamp(1rem, 1vw, 1.6rem);
        font-weight: 800;
        text-align: left;
        flex-shrink: 0;
        position: relative;
        transform-origin: 0% 50%;
        will-change: transform;
        background: transparent;
        /* Row itself is NOT clipped, so children (triangle, text) can
           extend / stack freely. Background with clip-path lives on ::before. */
    }

    /* Row background: a clipped polygon under everything else. */
    .arcana-item-row::before {
        content: "";
        position: absolute;
        inset: 0;
        background: var(--arcana-black);
        clip-path: var(--row-clip);
        transition: background 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
        z-index: 0;
    }

    .arcana-item-row:hover::before {
        background: rgba(255, 255, 255, 0.12);
    }

    .arcana-item-row.is-selected::before,
    .arcana-item-row.is-selected:hover::before {
        background: var(--arcana-black);
    }

    /* Selection triangle — sits above the row background, below the text.
       Short slanted edge on the left (1.3× row height), tip 20% past right. */
    .arcana-item-selection-tri {
        position: absolute;
        top: -15%;
        bottom: -15%;
        left: -8%;
        right: -20%;
        background: var(--arcana-red);
        clip-path: polygon(8% 0%, 100% 70%, 0% 100%);
        pointer-events: none;
        z-index: 1;
    }

    .arcana-item-row-name {
        font-family: "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", inherit;
        font-weight: 600;
        font-size: clamp(1.3rem, 1.5vw, 2.2rem);
        letter-spacing: 0.02em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1;
        min-width: 0;
        position: relative;
        z-index: 2;
    }

    /* Reserve space for the absolutely-positioned pill so the name ellipsizes
       before running under it. Width = pill width + pill right offset + gap. */
    .arcana-item-row:has(.arcana-item-pill) .arcana-item-row-name {
        padding-right: calc(
            clamp(7.5rem, 9.5vw, 11.5rem) + clamp(1.5rem, 2vw, 3rem) +
                clamp(0.6rem, 0.8vw, 1rem)
        );
    }

    /* ── Sort-value pill (inside right side of row quadrilateral) ── */
    .arcana-item-pill {
        position: absolute;
        right: clamp(1.5rem, 2vw, 3rem);
        top: 50%;
        transform: translateY(-50%);
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: clamp(7.5rem, 9.5vw, 11.5rem);
        height: clamp(3.2rem, 4vw, 4.8rem);
        padding: 0 clamp(1.2rem, 1.4vw, 2rem);
        background: var(--arcana-white);
        color: var(--arcana-black);
        border-radius: 9999px;
        font-family: "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", inherit;
        font-size: clamp(1.8rem, 2.1vw, 2.6rem);
        font-weight: 900;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.01em;
        white-space: nowrap;
        pointer-events: none;
        z-index: 3;
    }

    .arcana-item-pill-main {
        text-align: left;
    }

    .arcana-item-pill-unit {
        text-align: right;
        font-weight: 600;
    }

</style>
