import { describe, expect, it } from "vitest";
import type { GalleryData, MediaItem } from "../types/gallery";
import {
    filterAndSortGalleryItems,
    formatRating,
    getCardRotation,
    getDisplayRating,
    proxyCoverUrl,
    ratingToStars,
} from "./gallery";

const makeMedia = (overrides: Partial<MediaItem>): MediaItem => ({
    id: "m1",
    source_id: "bangumi",
    name: "Title",
    name_original: null,
    cover: null,
    rating: null,
    my_rating: null,
    date_started: null,
    date_finished: null,
    tags: [],
    episodes: null,
    extra: {},
    ...overrides,
});

describe("gallery utils", () => {
    const data: GalleryData = {
        sources: [
            { id: "bangumi", name: "Bangumi", icon: "A", media_type: "anime", item_count: 2 },
            { id: "steam", name: "Steam", icon: "G", media_type: "game", item_count: 2 },
        ],
        items: [
            makeMedia({ id: "a1", source_id: "bangumi", name: "Bocchi", rating: 8.5, my_rating: 9.0, date_finished: "2026-01-10" }),
            makeMedia({ id: "a2", source_id: "bangumi", name: "Frieren", rating: 9.2, my_rating: null, date_finished: "2026-03-01" }),
            makeMedia({ id: "g1", source_id: "steam", name: "P5R", extra: { playtime_hours: 120 } }),
            makeMedia({ id: "g2", source_id: "steam", name: "Hades", extra: { playtime_hours: 45 } }),
        ],
        stats: { total_items: 4, by_source: [] },
    };

    it("filters by category media type and sorts by rating, date, and playtime", () => {
        expect(
            filterAndSortGalleryItems(data, "anime", "rating", "desc").map((i) => i.id),
        ).toEqual(["a2", "a1"]);
        expect(
            filterAndSortGalleryItems(data, "anime", "date", "asc").map((i) => i.id),
        ).toEqual(["a1", "a2"]);
        expect(
            filterAndSortGalleryItems(data, "game", "playtime", "desc").map((i) => i.id),
        ).toEqual(["g1", "g2"]);
    });

    it("computes display ratings, star arrays, rotations, and douban cover proxy", () => {
        expect(getDisplayRating(data.items[0])).toEqual({ value: 9.0, isPersonal: true });
        expect(getDisplayRating(data.items[1])).toEqual({ value: 9.2, isPersonal: false });
        expect(getDisplayRating(data.items[2])).toBeNull();

        expect(formatRating(8.55)).toBe("8.6");
        expect(formatRating(null)).toBe("—");

        const stars = ratingToStars(7.4);
        expect(stars).toHaveLength(10);
        expect(stars.filter((s) => s === "full")).toHaveLength(7);
        expect(stars.filter((s) => s === "half")).toHaveLength(1);
        expect(stars.filter((s) => s === "empty")).toHaveLength(2);

        expect(getCardRotation(0)).toMatch(/deg$/);
        expect(proxyCoverUrl("https://img1.doubanio.com/a.jpg")).toBe(
            "http://imgproxy.localhost/https%3A%2F%2Fimg1.doubanio.com%2Fa.jpg",
        );
        expect(proxyCoverUrl("https://cdn.akamai.steamstatic.com/a.jpg")).toBe(
            "https://cdn.akamai.steamstatic.com/a.jpg",
        );
        expect(proxyCoverUrl(null)).toBeUndefined();
    });
});
