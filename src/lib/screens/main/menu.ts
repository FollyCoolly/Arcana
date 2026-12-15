import type { LetterConfig } from "$lib/MenuItem.svelte";

type MenuItemId =
    | "status"
    | "skills"
    | "achievements"
    | "items"
    | "gallery"
    | "missions";

export type MenuItem = {
    id: MenuItemId;
    label: string;
    description: string;
    enabled: boolean;
};

export const MENU_ITEMS: MenuItem[] = [
    {
        id: "status",
        label: "Status",
        description: "Record-driven dimensions from the local SQLite runtime.",
        enabled: true,
    },
    {
        id: "skills",
        label: "Skills",
        description: "Skill tree progression linked to achievements.",
        enabled: true,
    },
    {
        id: "achievements",
        label: "Achievements",
        description: "Milestones and timeline tracking.",
        enabled: true,
    },
    {
        id: "items",
        label: "Items",
        description: "Personal inventory and purchase awareness.",
        enabled: true,
    },
    {
        id: "gallery",
        label: "Gallery",
        description: "Books, media, and games aggregation hub.",
        enabled: true,
    },
    {
        id: "missions",
        label: "Missions",
        description: "Daily and long-term mission tracking.",
        enabled: true,
    },
];

export const MENU_LETTER_DATA: Record<MenuItemId, LetterConfig[]> = {
    status: [
        { char: "S", size: "1.18em", yOffset: -3, rotate: -6, weight: 800 },
        {
            char: "t",
            size: "0.82em",
            yOffset: 4,
            rotate: 4,
            color: "black",
            outline: true,
        },
        { char: "A", size: "0.85em", yOffset: 1, rotate: -2 },
        {
            char: "t",
            size: "0.92em",
            yOffset: -1,
            rotate: 5,
            color: "black",
            rounded: true,
        },
        { char: "U", size: "0.7em", yOffset: 3, rotate: -4 },
        {
            char: "s",
            size: "0.78em",
            yOffset: -2,
            rotate: 6,
            color: "black",
        },
    ],
    skills: [
        { char: "S", size: "1.15em", yOffset: -2, rotate: -4, weight: 800 },
        { char: "K", size: "0.78em", yOffset: 3, rotate: 5 },
        {
            char: "i",
            size: "0.88em",
            yOffset: -1,
            rotate: -3,
            color: "black",
            rounded: true,
        },
        { char: "L", size: "1.1em", yOffset: 2, rotate: 4 },
        {
            char: "l",
            size: "0.80em",
            yOffset: -2,
            rotate: -5,
            color: "black",
            outline: true,
        },
        { char: "S", size: "0.76em", yOffset: 1, rotate: 3 },
    ],
    achievements: [
        { char: "A", size: "1.18em", yOffset: -3, rotate: -5, weight: 800 },
        {
            char: "c",
            size: "0.82em",
            yOffset: 3,
            rotate: 4,
            color: "black",
        },
        { char: "H", size: "1.0em", yOffset: -1, rotate: -3 },
        {
            char: "i",
            size: "0.88em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            outline: true,
        },
        { char: "E", size: "0.82em", yOffset: -2, rotate: -2 },
        {
            char: "v",
            size: "0.95em",
            yOffset: 4,
            rotate: 3,
            color: "black",
            rounded: true,
        },
        { char: "E", size: "1.12em", yOffset: -1, rotate: -4 },
        { char: "M", size: "0.75em", yOffset: 2, rotate: 2 },
        {
            char: "e",
            size: "0.78em",
            yOffset: -3,
            rotate: -3,
            color: "black",
        },
        { char: "N", size: "1.1em", yOffset: 1, rotate: 5 },
        {
            char: "t",
            size: "0.92em",
            yOffset: -2,
            rotate: -4,
            color: "black",
            outline: true,
        },
        { char: "S", size: "0.88em", yOffset: 3, rotate: 3 },
    ],
    items: [
        { char: "I", size: "1.15em", yOffset: -2, rotate: -5, weight: 800 },
        {
            char: "t",
            size: "0.85em",
            yOffset: 3,
            rotate: 4,
            color: "black",
            outline: true,
        },
        { char: "E", size: "0.80em", yOffset: -1, rotate: -3 },
        {
            char: "m",
            size: "0.97em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            rounded: true,
        },
        { char: "S", size: "1.08em", yOffset: -3, rotate: -4 },
    ],
    gallery: [
        { char: "G", size: "1.18em", yOffset: -3, rotate: -6, weight: 800 },
        {
            char: "a",
            size: "0.88em",
            yOffset: 4,
            rotate: 3,
            color: "black",
            rounded: true,
        },
        { char: "L", size: "0.78em", yOffset: -1, rotate: -4 },
        {
            char: "l",
            size: "0.76em",
            yOffset: 2,
            rotate: 5,
            color: "black",
            outline: true,
        },
        { char: "E", size: "1.1em", yOffset: -2, rotate: -3 },
        {
            char: "r",
            size: "0.93em",
            yOffset: 3,
            rotate: 4,
            color: "black",
        },
        { char: "Y", size: "1.02em", yOffset: -1, rotate: -5 },
    ],
    missions: [
        { char: "M", size: "1.18em", yOffset: -3, rotate: -6, weight: 800 },
        {
            char: "i",
            size: "0.82em",
            yOffset: 4,
            rotate: 4,
            color: "black",
            outline: true,
        },
        { char: "S", size: "1.08em", yOffset: -1, rotate: -3 },
        {
            char: "s",
            size: "0.88em",
            yOffset: 3,
            rotate: 5,
            color: "black",
            rounded: true,
        },
        { char: "I", size: "0.85em", yOffset: -2, rotate: -4 },
        {
            char: "o",
            size: "0.78em",
            yOffset: 2,
            rotate: 3,
            color: "black",
        },
        { char: "N", size: "1.1em", yOffset: -1, rotate: -5 },
        {
            char: "s",
            size: "0.76em",
            yOffset: 1,
            rotate: 4,
            color: "black",
            outline: true,
        },
    ],
};

export const DEFAULT_FOCUS_INDEX = Math.max(
    0,
    MENU_ITEMS.findIndex((item) => item.enabled),
);

export const MENU_QUAD_CONFIGS: { rot: number; clip: string }[] = [
    { rot: -35, clip: "polygon(12% 30%, 65% 0%, 95% 99%, 15% 80%)" },
    { rot: -27, clip: "polygon(15% 35%, 65% 2%, 97% 92%, 3% 98%)" },
    { rot: -20, clip: "polygon(15% 35%, 65% 2%, 88% 100%, 18% 88%)" },
    { rot: -8, clip: "polygon(10% 40%, 60% 0%, 95% 85%, 2% 100%)" },
    { rot: -2, clip: "polygon(10% 40%, 60% 0%, 92% 90%, 30% 90%)" },
    { rot: 2, clip: "polygon(10% 45%, 50% 0%, 100% 50%, 30% 92%)" },
];
