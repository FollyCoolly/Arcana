<script lang="ts">
    import { onMount } from "svelte";
    import { invoke } from "@tauri-apps/api/core";
    import MenuItem from "$lib/MenuItem.svelte";
    import type {
        GalleryData,
        MediaItem,
        GallerySortKey,
        GallerySortOrder,
        GalleryCategory,
    } from "$lib/types/gallery";
    import KeyHint from "$lib/KeyHint.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import {
        GALLERY_CATEGORIES,
        GALLERY_CATEGORY_LETTERS,
        filterAndSortGalleryItems,
        getMediaTypeForItem,
    } from "$lib/utils/gallery";
    import { applySelectionQuad } from "$lib/utils/p5Ui";
    import CoverWall from "./gallery/CoverWall.svelte";
    import MediaDetail from "./gallery/MediaDetail.svelte";

    let { onBack }: { onBack: () => void } = $props();

    let galleryLoading = $state(false);
    let galleryError = $state<string | null>(null);
    let galleryData = $state<GalleryData | null>(null);
    let selectedMedia = $state<MediaItem | null>(null);

    // Sidebar refs for selection quad
    let sidebarRef = $state<HTMLElement | undefined>(undefined);
    let catBtnRefs = $state<(HTMLButtonElement | undefined)[]>([]);

    let gallerySortKey = $state<GallerySortKey>("rating");
    let gallerySortOrder = $state<GallerySortOrder>("desc");
    let galleryActiveCategory = $state<GalleryCategory>("anime");

    function selectGalleryCategory(id: GalleryCategory) {
        galleryActiveCategory = id;
        const cat = GALLERY_CATEGORIES.find((c) => c.id === id)!;
        gallerySortKey = cat.sortOptions[0].key;
        gallerySortOrder = "desc";
    }

    function getActiveSortOptions(): { key: GallerySortKey; label: string }[] {
        return (
            GALLERY_CATEGORIES.find((c) => c.id === galleryActiveCategory)
                ?.sortOptions ?? []
        );
    }

    function toggleGallerySort(key: GallerySortKey) {
        if (gallerySortKey === key) {
            gallerySortOrder = gallerySortOrder === "asc" ? "desc" : "asc";
        } else {
            gallerySortKey = key;
            gallerySortOrder = "desc";
        }
    }

    function getMediaType(item: MediaItem): string {
        return getMediaTypeForItem(galleryData, item);
    }

    let filteredItems = $derived(
        filterAndSortGalleryItems(
            galleryData,
            galleryActiveCategory,
            gallerySortKey,
            gallerySortOrder,
        ),
    );
    function handleKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            event.preventDefault();
            if (selectedMedia) {
                selectedMedia = null;
            } else {
                onBack();
            }
        }
    }

    async function loadGalleryData() {
        galleryLoading = true;
        galleryError = null;

        try {
            galleryData = await invoke<GalleryData>("load_gallery");
        } catch (error) {
            galleryError =
                typeof error === "string"
                    ? error
                    : "Failed to load gallery data.";
            galleryData = null;
        } finally {
            galleryLoading = false;
        }
    }

    // Selection quad effect for sidebar
    $effect(() => {
        const idx = GALLERY_CATEGORIES.findIndex(
            (c) => c.id === galleryActiveCategory,
        );
        applySelectionQuad(sidebarRef, catBtnRefs[idx], idx, "--pack-quad");
    });

    onMount(() => {
        if (!galleryData && !galleryLoading) {
            void loadGalleryData();
        }

        window.addEventListener("keydown", handleKeydown);
        return () => {
            window.removeEventListener("keydown", handleKeydown);
        };
    });
</script>

<section class="arcana-stage">
    <button
        type="button"
        class="arcana-back-btn"
        onclick={() => {
            if (selectedMedia) {
                selectedMedia = null;
            } else {
                onBack();
            }
        }}
    >
        <KeyHint key="Esc" fontSize={36} />
        <PromptWord text="Back" fontSize={72} />
    </button>

    {#if galleryLoading}
        <p class="state-text" style="padding: 2rem;">Loading gallery...</p>
    {:else if galleryError}
        <p class="state-text error" style="padding: 2rem;">{galleryError}</p>
    {:else if galleryData && !selectedMedia}
        <div class="arcana-gallery-layout">
            <!-- LEFT: category nav + sort -->
            <div class="arcana-gallery-sidebar" bind:this={sidebarRef}>
                <ul class="arcana-gallery-pack-list">
                    {#each GALLERY_CATEGORIES as cat, ci}
                        <li
                            class="arcana-gallery-pack-line"
                            style:z-index={galleryActiveCategory === cat.id ? 10 : 0}
                        >
                            <button
                                type="button"
                                class="arcana-gallery-pack-btn"
                                class:is-active={galleryActiveCategory === cat.id}
                                onclick={() => selectGalleryCategory(cat.id)}
                                onmouseenter={() => selectGalleryCategory(cat.id)}
                                bind:this={catBtnRefs[ci]}
                            >
                                <MenuItem
                                    letters={GALLERY_CATEGORY_LETTERS[cat.id]}
                                    active={galleryActiveCategory === cat.id}
                                />
                            </button>
                        </li>
                    {/each}
                </ul>
                <div class="arcana-gallery-pack-quad" aria-hidden="true"></div>

                <div class="arcana-gallery-filters">
                    <div class="arcana-gallery-filter-row">
                        <PromptWord text="Sort" fontSize={36} />
                        {#each getActiveSortOptions() as opt}
                            <button
                                type="button"
                                class="arcana-gallery-tab"
                                class:active={gallerySortKey === opt.key}
                                onclick={() => toggleGallerySort(opt.key)}
                            >
                                {opt.label}{#if gallerySortKey === opt.key}{gallerySortOrder === "asc" ? " ▲" : " ▼"}{/if}
                            </button>
                        {/each}
                    </div>
                </div>
            </div>

            <CoverWall
                items={filteredItems}
                {getMediaType}
                onSelect={(item) => (selectedMedia = item)}
            />
        </div>
    {:else if galleryData && selectedMedia}
        <MediaDetail {selectedMedia} mediaType={getMediaType(selectedMedia)} />
    {:else}
        <p class="state-text" style="padding: 2rem;">
            Gallery data is not available yet.
        </p>
    {/if}
</section>
<style>

    /* ── Gallery filter tabs ── */
    .arcana-gallery-filters {
        display: flex;
        flex-direction: column;
        gap: clamp(0.5rem, 0.6vw, 1rem);
    }

    .arcana-gallery-filter-row {
        display: flex;
        align-items: center;
        gap: clamp(0.3rem, 0.5vw, 0.8rem);
        flex-wrap: wrap;
    }

    .arcana-gallery-tab {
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

    .arcana-gallery-tab::before {
        content: "";
        position: absolute;
        inset: 4px;
        background: var(--arcana-black);
        clip-path: polygon(0% 0%, 100% 0%, 96% 100%, 4% 100%);
        z-index: -1;
        transition: background 120ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .arcana-gallery-tab:hover {
        transform: scale(1.06);
    }

    .arcana-gallery-tab.active {
        background: var(--arcana-white);
        color: var(--arcana-black);
    }

    .arcana-gallery-tab.active::before {
        background: var(--arcana-white);
    }

    /* ── Gallery ── */
    .arcana-gallery-layout {
        flex: 1;
        display: grid;
        grid-template-columns: auto 1fr;
        overflow: hidden;
        height: 100%;
    }

    .arcana-gallery-sidebar {
        position: relative;
        overflow-y: auto;
        height: 100%;
        padding: clamp(1.5rem, 2.5vh, 4rem) clamp(1.2rem, 2vw, 3rem)
            clamp(6rem, 10vh, 10rem) clamp(1.5rem, 2.5vw, 4rem);
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: clamp(1.5rem, 2.5vh, 3rem);
        scrollbar-gutter: stable;
    }

    .arcana-gallery-sidebar::-webkit-scrollbar {
        width: 14px;
    }
    .arcana-gallery-sidebar::-webkit-scrollbar-track {
        background: var(--arcana-black, #000);
        border: 4px solid var(--arcana-white, #fff);
        border-radius: 0;
        margin-top: 12vh;
        margin-bottom: 12vh;
    }
    .arcana-gallery-sidebar::-webkit-scrollbar-thumb {
        background: var(--arcana-white, #fff);
        border-radius: 0;
        border: none;
    }
    .arcana-gallery-sidebar::-webkit-scrollbar-thumb:hover {
        background: var(--arcana-white, #fff);
    }

    .arcana-gallery-pack-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
    }

    .arcana-gallery-pack-line {
        margin: -1.2rem 0;
        position: relative;
    }

    .arcana-gallery-pack-line:nth-child(odd) {
        margin-left: 0;
    }
    .arcana-gallery-pack-line:nth-child(even) {
        margin-left: 3vw;
    }

    .arcana-gallery-pack-btn {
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

    .arcana-gallery-pack-btn:not(.is-active):hover {
        background: var(--arcana-red);
    }

    .arcana-gallery-pack-btn.is-active {
        background: var(--arcana-red);
    }

    /* Per-item rotation + clip-path */
    .arcana-gallery-pack-line:nth-child(6n + 1) .arcana-gallery-pack-btn {
        transform: rotate(-5deg);
        clip-path: polygon(0% 8%, 100% 0%, 98% 92%, 2% 100%);
    }
    .arcana-gallery-pack-line:nth-child(6n + 2) .arcana-gallery-pack-btn {
        transform: rotate(-3deg);
        clip-path: polygon(1% 5%, 99% 0%, 97% 96%, 0% 100%);
    }
    .arcana-gallery-pack-line:nth-child(6n + 3) .arcana-gallery-pack-btn {
        transform: rotate(-1deg);
        clip-path: polygon(2% 0%, 100% 4%, 96% 100%, 0% 92%);
    }
    .arcana-gallery-pack-line:nth-child(6n + 4) .arcana-gallery-pack-btn {
        transform: rotate(1deg);
        clip-path: polygon(0% 6%, 98% 0%, 100% 94%, 3% 100%);
    }
    .arcana-gallery-pack-line:nth-child(6n + 5) .arcana-gallery-pack-btn {
        transform: rotate(2deg);
        clip-path: polygon(1% 0%, 97% 4%, 99% 100%, 2% 96%);
    }
    .arcana-gallery-pack-line:nth-child(6n + 6) .arcana-gallery-pack-btn {
        transform: rotate(-2deg);
        clip-path: polygon(0% 4%, 100% 0%, 98% 96%, 1% 100%);
    }

    .arcana-gallery-pack-btn :global(.p5m) {
        font-size: clamp(3.6rem, 7vw, 5.6rem);
    }

    .arcana-gallery-pack-quad {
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
