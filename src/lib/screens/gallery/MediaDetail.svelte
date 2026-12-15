<script lang="ts">
    import type { MediaItem } from "$lib/types/gallery";
    import { formatRating, proxyCoverUrl as proxyCover } from "$lib/utils/gallery";

    let { selectedMedia, mediaType }: {
        selectedMedia: MediaItem;
        mediaType: string;
    } = $props();
</script>

<div class="arcana-gallery-detail">
    <div class="arcana-gallery-detail-inner">
        <div class="arcana-gallery-detail-cover">
            {#if selectedMedia.cover}
                <img
                    src={proxyCover(selectedMedia.cover)}
                    alt={selectedMedia.name}
                    class="arcana-gallery-detail-img"
                />
            {:else}
                <div
                    class="arcana-gallery-card-placeholder arcana-gallery-detail-placeholder"
                >
                    <span class="arcana-gallery-card-placeholder-text"
                        >{selectedMedia.name.charAt(0)}</span
                    >
                </div>
            {/if}
        </div>
        <div class="arcana-gallery-detail-info">
            <h2 class="arcana-gallery-detail-title">
                {selectedMedia.name}
            </h2>
            {#if selectedMedia.name_original}
                <p class="arcana-gallery-detail-original">
                    {selectedMedia.name_original}
                </p>
            {/if}

            {#if mediaType === "game"}
                <!-- Game-specific detail -->
                <div class="arcana-gallery-detail-meta">
                    {#if selectedMedia.extra.playtime_hours != null}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >PLAYTIME</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.extra
                                    .playtime_hours}h</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.extra.achievement_total}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >ACHIEVEMENTS</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.extra
                                    .achievement_unlocked ?? 0} / {selectedMedia
                                    .extra.achievement_total}</span
                            >
                        </div>
                        <div class="arcana-gallery-detail-ach-bar">
                            <div
                                class="arcana-gallery-detail-ach-fill"
                                style="width: {(
                                    (((selectedMedia.extra
                                        .achievement_unlocked as number) ??
                                        0) /
                                        (selectedMedia.extra
                                            .achievement_total as number)) *
                                    100
                                ).toFixed(0)}%"
                            ></div>
                        </div>
                    {/if}
                    {#if selectedMedia.extra.release_date}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >RELEASE</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.extra
                                    .release_date}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.rating !== null}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >METACRITIC</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{formatRating(
                                    selectedMedia.rating,
                                )}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.extra.steam_url}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >STEAM</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.extra.steam_url}</span
                            >
                        </div>
                    {/if}
                </div>
            {:else}
                <!-- Default (anime/media) detail -->
                <div class="arcana-gallery-detail-meta">
                    {#if selectedMedia.rating !== null}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >RATING</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{formatRating(
                                    selectedMedia.rating,
                                )}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.my_rating !== null}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >MY RATING</span
                            >
                            <span
                                class="arcana-gallery-detail-value arcana-gallery-detail-myrating"
                                >{formatRating(
                                    selectedMedia.my_rating,
                                )}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.episodes !== null}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >EPISODES</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.episodes}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.date_started}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >STARTED</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.date_started}</span
                            >
                        </div>
                    {/if}
                    {#if selectedMedia.date_finished}
                        <div class="arcana-gallery-detail-row">
                            <span class="arcana-gallery-detail-label"
                                >FINISHED</span
                            >
                            <span class="arcana-gallery-detail-value"
                                >{selectedMedia.date_finished}</span
                            >
                        </div>
                    {/if}
                </div>
            {/if}

            {#if selectedMedia.tags.length > 0}
                <div class="arcana-gallery-detail-tags">
                    {#each selectedMedia.tags as tag}
                        <span class="arcana-gallery-detail-tag">{tag}</span>
                    {/each}
                </div>
            {/if}
        </div>
    </div>
</div>

<style>
    /* ── Gallery detail ── */
    .arcana-gallery-detail {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: clamp(2rem, 4vh, 6rem) clamp(2rem, 4vw, 6rem);
        box-sizing: border-box;
        overflow-y: auto;
        height: 100%;
        scrollbar-gutter: stable;
        margin-right: clamp(1rem, 2vw, 3rem);
    }

    .arcana-gallery-detail::-webkit-scrollbar {
        width: 14px;
    }
    .arcana-gallery-detail::-webkit-scrollbar-track {
        background: var(--arcana-black, #000);
        border: 4px solid var(--arcana-white, #fff);
        border-radius: 0;
        margin-top: 12vh;
        margin-bottom: 12vh;
    }
    .arcana-gallery-detail::-webkit-scrollbar-thumb {
        background: var(--arcana-white, #fff);
        border-radius: 0;
        border: none;
    }
    .arcana-gallery-detail::-webkit-scrollbar-thumb:hover {
        background: var(--arcana-white, #fff);
    }

    .arcana-gallery-detail-inner {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: clamp(1.5rem, 2.5vw, 4rem);
        max-width: 70%;
        width: 100%;
    }

    .arcana-gallery-detail-cover {
        width: clamp(330px, 33vw, 780px);
        flex-shrink: 0;
    }

    .arcana-gallery-detail-img {
        display: block;
        width: 100%;
        height: auto;
        clip-path: polygon(3% 0%, 100% 2%, 97% 100%, 0% 97%);
    }

    .arcana-gallery-detail-placeholder {
        aspect-ratio: 3 / 4;
    }

    .arcana-gallery-detail-info {
        display: flex;
        flex-direction: column;
        gap: clamp(0.75rem, 1.2vw, 1.8rem);
    }

    .arcana-gallery-detail-title {
        margin: 0;
        font-size: clamp(2.1rem, 2.7vw, 4.5rem);
        font-weight: 900;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        line-height: 1.1;
    }

    .arcana-gallery-detail-original {
        margin: 0;
        font-size: clamp(0.975rem, 0.9vw, 1.5rem);
        color: rgba(255, 255, 255, 0.45);
        font-weight: 600;
        letter-spacing: 0.03em;
    }

    .arcana-gallery-detail-meta {
        display: flex;
        flex-direction: column;
        gap: clamp(0.225rem, 0.3vw, 0.45rem);
    }

    .arcana-gallery-detail-row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        padding: clamp(0.225rem, 0.3vw, 0.525rem) 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .arcana-gallery-detail-label {
        font-size: clamp(0.825rem, 0.75vw, 1.275rem);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: rgba(255, 255, 255, 0.5);
    }

    .arcana-gallery-detail-value {
        font-size: clamp(0.975rem, 0.9vw, 1.5rem);
        font-weight: 800;
        letter-spacing: 0.04em;
    }

    .arcana-gallery-detail-myrating {
        color: var(--arcana-red);
    }

    .arcana-gallery-detail-tags {
        display: flex;
        flex-wrap: wrap;
        gap: clamp(0.3rem, 0.4vw, 0.6rem);
        margin-top: clamp(0.3rem, 0.4vw, 0.6rem);
    }

    .arcana-gallery-detail-tag {
        font-size: clamp(0.75rem, 0.69vw, 1.125rem);
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--arcana-white);
        background: rgba(229, 25, 28, 0.2);
        clip-path: polygon(4% 0%, 100% 0%, 96% 100%, 0% 100%);
        padding: clamp(0.15rem, 0.2vw, 0.3rem) clamp(0.5rem, 0.6vw, 1rem);
    }

    /* ── Game detail achievement bar ── */
    .arcana-gallery-detail-ach-bar {
        width: 100%;
        height: clamp(6px, 0.5vw, 10px);
        background: var(--arcana-black);
        position: relative;
        clip-path: polygon(1% 0%, 100% 0%, 99% 100%, 0% 100%);
        margin-top: clamp(0.15rem, 0.2vw, 0.3rem);
    }

    .arcana-gallery-detail-ach-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        background: var(--arcana-red);
    }
</style>
