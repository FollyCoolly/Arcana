import type {
    GalleryCategory,
    GalleryData,
    GallerySortKey,
    GallerySortOrder,
    MediaItem,
} from "../types/gallery";
import type { LetterConfig } from "./p5Ui";

export type GalleryCategoryConfig = {
    id: GalleryCategory;
    label: string;
    icon: string;
    mediaTypes: string[];
    sortOptions: { key: GallerySortKey; label: string }[];
};

export const GALLERY_CATEGORIES: readonly GalleryCategoryConfig[] = [
    {
        id: "anime",
        label: "Anime",
        icon: "A",
        mediaTypes: ["anime"],
        sortOptions: [
            { key: "rating", label: "Rating" },
            { key: "date", label: "Consume" },
        ],
    },
    {
        id: "game",
        label: "Games",
        icon: "G",
        mediaTypes: ["game"],
        sortOptions: [
            { key: "playtime", label: "Playtime" },
            { key: "rating", label: "Rating" },
        ],
    },
    {
        id: "tv",
        label: "TV",
        icon: "T",
        mediaTypes: ["tv"],
        sortOptions: [
            { key: "rating", label: "Rating" },
            { key: "date", label: "Consume" },
        ],
    },
    {
        id: "movie",
        label: "Movie",
        icon: "M",
        mediaTypes: ["movie"],
        sortOptions: [
            { key: "rating", label: "Rating" },
            { key: "date", label: "Consume" },
        ],
    },
    {
        id: "book",
        label: "Book",
        icon: "B",
        mediaTypes: ["book"],
        sortOptions: [
            { key: "rating", label: "Rating" },
            { key: "date", label: "Consume" },
        ],
    },
];

export const GALLERY_CATEGORY_LETTERS: Record<GalleryCategory, LetterConfig[]> = {
    anime: [
        { char: "A", size: "1.15em", yOffset: -2, rotate: -5, weight: 800 },
        {
            char: "n",
            size: "0.85em",
            yOffset: 3,
            rotate: 4,
            color: "black",
            rounded: true,
        },
        { char: "i", size: "0.80em", yOffset: -1, rotate: -3 },
        {
            char: "M",
            size: "1.0em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            outline: true,
        },
        { char: "e", size: "0.78em", yOffset: -2, rotate: -4 },
    ],
    game: [
        { char: "G", size: "1.18em", yOffset: -3, rotate: -6, weight: 800 },
        {
            char: "a",
            size: "0.85em",
            yOffset: 3,
            rotate: 4,
            color: "black",
        },
        { char: "M", size: "0.80em", yOffset: -1, rotate: -3 },
        {
            char: "e",
            size: "0.92em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            rounded: true,
        },
        { char: "S", size: "1.05em", yOffset: -2, rotate: -4 },
    ],
    tv: [
        { char: "T", size: "1.2em", yOffset: -3, rotate: -5, weight: 800 },
        {
            char: "V",
            size: "1.1em",
            yOffset: 2,
            rotate: 4,
            color: "black",
            outline: true,
        },
    ],
    movie: [
        { char: "M", size: "1.15em", yOffset: -2, rotate: -5, weight: 800 },
        {
            char: "o",
            size: "0.82em",
            yOffset: 3,
            rotate: 4,
            color: "black",
            rounded: true,
        },
        { char: "V", size: "0.90em", yOffset: -1, rotate: -3 },
        {
            char: "i",
            size: "0.78em",
            yOffset: 2,
            rotate: 5,
            color: "black",
        },
        { char: "E", size: "1.05em", yOffset: -2, rotate: -4 },
    ],
    book: [
        { char: "B", size: "1.18em", yOffset: -3, rotate: -6, weight: 800 },
        {
            char: "o",
            size: "0.82em",
            yOffset: 3,
            rotate: 3,
            color: "black",
            rounded: true,
        },
        { char: "O", size: "0.90em", yOffset: -1, rotate: -4 },
        {
            char: "K",
            size: "1.05em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            outline: true,
        },
    ],
};

const CARD_ROTATIONS = [-1.2, 0.8, -0.5, 1.4, -1.0, 0.6, -1.5, 1.1, -0.3, 0.9];

export function getMediaTypeForItem(
    data: GalleryData | null,
    item: MediaItem,
): string {
    if (!data) return "unknown";
    const src = data.sources.find((s) => s.id === item.source_id);
    return src?.media_type ?? "unknown";
}

export function filterAndSortGalleryItems(
    data: GalleryData | null,
    activeCategory: GalleryCategory,
    sortKey: GallerySortKey,
    sortOrder: GallerySortOrder,
): MediaItem[] {
    if (!data) return [];

    const cat = GALLERY_CATEGORIES.find((c) => c.id === activeCategory);
    if (!cat) return [];

    const items = data.items.filter((item) =>
        cat.mediaTypes.includes(getMediaTypeForItem(data, item)),
    );

    const dir = sortOrder === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
        switch (sortKey) {
            case "rating": {
                const ar = a.my_rating ?? a.rating ?? -1;
                const br = b.my_rating ?? b.rating ?? -1;
                if (ar !== br) return dir * (ar - br);
                return a.name.localeCompare(b.name);
            }
            case "playtime": {
                const ah = (a.extra.playtime_hours as number) ?? -1;
                const bh = (b.extra.playtime_hours as number) ?? -1;
                if (ah !== bh) return dir * (ah - bh);
                return a.name.localeCompare(b.name);
            }
            case "date": {
                const ad = a.date_finished ?? "";
                const bd = b.date_finished ?? "";
                if (ad !== bd) return dir * ad.localeCompare(bd);
                return a.name.localeCompare(b.name);
            }
            default:
                return 0;
        }
    });
}

export function getCardRotation(index: number): string {
    return `${CARD_ROTATIONS[index % CARD_ROTATIONS.length]}deg`;
}

export function getDisplayRating(
    item: MediaItem,
): { value: number; isPersonal: boolean } | null {
    if (item.my_rating !== null) {
        return { value: item.my_rating, isPersonal: true };
    }
    if (item.rating !== null) {
        return { value: item.rating, isPersonal: false };
    }
    return null;
}

export function formatRating(rating: number | null | undefined): string {
    if (rating === null || rating === undefined) return "—";
    return rating.toFixed(1);
}

export function ratingToStars(
    rating: number,
): ("full" | "half" | "empty")[] {
    const stars: ("full" | "half" | "empty")[] = [];
    const rounded = Math.round(rating * 2) / 2;
    for (let i = 1; i <= 10; i++) {
        if (i <= rounded) stars.push("full");
        else if (i - 0.5 === rounded) stars.push("half");
        else stars.push("empty");
    }
    return stars;
}

export function proxyCoverUrl(
    url: string | null | undefined,
): string | undefined {
    if (!url) return undefined;
    if (url.includes("doubanio.com")) {
        return `http://imgproxy.localhost/${encodeURIComponent(url)}`;
    }
    return url;
}
