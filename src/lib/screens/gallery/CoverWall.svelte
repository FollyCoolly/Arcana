<script lang="ts">
    import type { MediaItem } from "$lib/types/gallery";
    import {
        getCardRotation,
        getDisplayRating,
        proxyCoverUrl as proxyCover,
        ratingToStars,
    } from "$lib/utils/gallery";

    let { items, getMediaType, onSelect }: {
        items: MediaItem[];
        getMediaType: (item: MediaItem) => string;
        onSelect: (item: MediaItem) => void;
    } = $props();

    function handleCoverError(e: Event) {
        const img = e.target as HTMLImageElement;
        const retries = Number(img.dataset.retries ?? 0);
        if (retries < 3) {
            img.dataset.retries = String(retries + 1);
            setTimeout(
                () => {
                    const src = img.src;
                    img.src = "";
                    img.src = src;
                },
                1000 * (retries + 1),
            );
            return;
        }
        img.style.display = "none";
        const fallback = img.nextElementSibling as HTMLElement | null;
        if (fallback) fallback.style.display = "flex";
    }
</script>

<div class="arcana-gallery-content">
    {#if items.length === 0}
        <p class="state-text" style="padding: 2rem;">
            No items match the current filter.
        </p>
    {:else}
        <div class="arcana-gallery-wall">
            {#each items as item, i (item.id)}
                {@const displayRating = getDisplayRating(item)}
                {@const itemMediaType = getMediaType(item)}
                <button
                    type="button"
                    class="arcana-gallery-card"
                    style="transform: rotate({getCardRotation(i)});"
                    onclick={() => onSelect(item)}
                >
                    <div class="arcana-gallery-card-frame">
                        {#if item.cover}
                            <img
                                src={proxyCover(item.cover)}
                                alt={item.name}
                                class="arcana-gallery-card-img"
                                loading="lazy"
                                onerror={handleCoverError}
                            />
                            <div
                                class="arcana-gallery-card-fallback"
                                style="display:none;"
                            ></div>
                        {:else}
                            <div
                                class="arcana-gallery-card-fallback"
                            ></div>
                        {/if}
                    </div>
                    <div class="arcana-gallery-card-info">
                        <span class="arcana-gallery-card-name"
                            >{item.name}</span
                        >
                        {#if itemMediaType === "game"}
                            <div class="arcana-gallery-card-game-meta">
                                {#if item.extra.playtime_hours}
                                    <span
                                        class="arcana-gallery-card-playtime"
                                        >{item.extra
                                            .playtime_hours}h</span
                                    >
                                {/if}
                                {#if item.extra.achievement_total}
                                    <div
                                        class="arcana-gallery-card-ach"
                                    >
                                        <div
                                            class="arcana-gallery-card-ach-bar"
                                        >
                                            <div
                                                class="arcana-gallery-card-ach-fill"
                                                style="width: {(
                                                    (((item.extra
                                                        .achievement_unlocked as number) ??
                                                        0) /
                                                        (item.extra
                                                            .achievement_total as number)) *
                                                    100
                                                ).toFixed(0)}%"
                                            ></div>
                                        </div>
                                        <span
                                            class="arcana-gallery-card-ach-text"
                                            >{item.extra
                                                .achievement_unlocked ??
                                                0}/{item.extra
                                                .achievement_total}</span
                                        >
                                    </div>
                                {/if}
                            </div>
                        {:else if displayRating}
                            <div
                                class="arcana-gallery-card-stars"
                                class:is-community={!displayRating.isPersonal}
                            >
                                {#each ratingToStars(displayRating.value) as star}
                                    <span
                                        class="arcana-gallery-star arcana-gallery-star--{star}"
                                        >★</span
                                    >
                                {/each}
                            </div>
                        {/if}
                    </div>
                </button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .arcana-gallery-content {
        overflow-y: auto;
        height: 100%;
        padding: clamp(6rem, 10vh, 12rem) clamp(2rem, 3vw, 5rem)
            clamp(7rem, 12vh, 12rem) clamp(1.5rem, 2.5vw, 4rem);
        box-sizing: border-box;
        scrollbar-gutter: stable;
        margin-right: clamp(1rem, 2vw, 3rem);
    }

    .arcana-gallery-content::-webkit-scrollbar {
        width: 14px;
    }
    .arcana-gallery-content::-webkit-scrollbar-track {
        background: var(--arcana-black, #000);
        border: 4px solid var(--arcana-white, #fff);
        border-radius: 0;
        margin-top: 12vh;
        margin-bottom: 12vh;
    }
    .arcana-gallery-content::-webkit-scrollbar-thumb {
        background: var(--arcana-white, #fff);
        border-radius: 0;
        border: none;
    }
    .arcana-gallery-content::-webkit-scrollbar-thumb:hover {
        background: var(--arcana-white, #fff);
    }

    .arcana-gallery-wall {
        display: flex;
        flex-wrap: wrap;
        gap: clamp(0.8rem, 1vw, 1.6rem);
    }

    .arcana-gallery-card {
        display: block;
        width: calc((100% - 4 * clamp(0.8rem, 1vw, 1.6rem)) / 5);
        border: none;
        background: var(--arcana-white);
        cursor: pointer;
        padding: clamp(0.3rem, 0.4vw, 0.55rem);
        padding-bottom: clamp(0.4rem, 0.5vw, 0.7rem);
        box-sizing: border-box;
        transition:
            transform 120ms ease,
            box-shadow 120ms ease;
        position: relative;
        box-shadow:
            0 1px 3px rgba(0, 0, 0, 0.35),
            0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .arcana-gallery-card:hover {
        z-index: 2;
        transform: rotate(0deg) scale(1.04) !important;
        box-shadow:
            0 2px 6px rgba(0, 0, 0, 0.4),
            0 8px 20px rgba(0, 0, 0, 0.3);
    }

    .arcana-gallery-card-frame {
        position: relative;
        width: 100%;
        overflow: hidden;
        background: var(--arcana-black);
    }

    .arcana-gallery-card-img {
        display: block;
        width: 100%;
        height: auto;
        object-fit: cover;
    }

    .arcana-gallery-card-fallback {
        width: 100%;
        aspect-ratio: 3 / 4;
        background: var(--arcana-black);
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .arcana-gallery-card-info {
        padding: clamp(0.25rem, 0.35vw, 0.5rem) clamp(0.1rem, 0.15vw, 0.2rem) 0;
        display: flex;
        flex-direction: column;
        gap: clamp(0.08rem, 0.1vw, 0.15rem);
    }

    .arcana-gallery-card-name {
        font-size: clamp(0.48rem, 0.45vw, 0.75rem);
        font-weight: 800;
        color: var(--arcana-black);
        letter-spacing: 0.02em;
        text-align: left;
        line-height: 1.2;
    }

    .arcana-gallery-card-stars {
        display: flex;
        gap: 0;
        line-height: 1;
    }

    .arcana-gallery-star {
        font-size: clamp(0.38rem, 0.36vw, 0.6rem);
        line-height: 1;
    }

    .arcana-gallery-star--full {
        color: var(--arcana-red);
    }

    .arcana-gallery-star--half {
        color: var(--arcana-red);
        opacity: 0.4;
    }

    .arcana-gallery-star--empty {
        color: rgba(0, 0, 0, 0.15);
    }

    .arcana-gallery-card-stars.is-community .arcana-gallery-star--full,
    .arcana-gallery-card-stars.is-community .arcana-gallery-star--half {
        color: var(--arcana-black);
        opacity: 0.35;
    }

    /* ── Game card meta ── */
    .arcana-gallery-card-game-meta {
        display: flex;
        flex-direction: column;
        gap: clamp(0.06rem, 0.08vw, 0.12rem);
    }

    .arcana-gallery-card-playtime {
        font-size: clamp(0.42rem, 0.4vw, 0.65rem);
        font-weight: 900;
        color: var(--arcana-black);
        letter-spacing: 0.06em;
        line-height: 1;
    }

    .arcana-gallery-card-ach {
        display: flex;
        align-items: center;
        gap: clamp(0.15rem, 0.2vw, 0.3rem);
    }

    .arcana-gallery-card-ach-bar {
        flex: 1;
        height: clamp(2px, 0.2vw, 4px);
        background: var(--arcana-black);
        position: relative;
        clip-path: polygon(2% 0%, 100% 0%, 98% 100%, 0% 100%);
    }

    .arcana-gallery-card-ach-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        background: var(--arcana-red);
    }

    .arcana-gallery-card-ach-text {
        font-size: clamp(0.32rem, 0.3vw, 0.5rem);
        font-weight: 700;
        color: rgba(0, 0, 0, 0.45);
        letter-spacing: 0.04em;
        line-height: 1;
        white-space: nowrap;
    }
</style>
