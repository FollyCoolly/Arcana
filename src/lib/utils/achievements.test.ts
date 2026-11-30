import { describe, expect, it } from "vitest";
import type { Achievement, AchievementProgress } from "../types/achievement";
import {
    filterAndSortAchievements,
    formatDifficultyLabel,
    getAchievementSortIndicator,
    nextAchievementSort,
} from "./achievements";

const makeAchievement = (overrides: Partial<Achievement>): Achievement => ({
    id: "pack::a",
    name: "Alpha",
    description: "desc",
    difficulty: "beginner",
    tags: [],
    prerequisites: [],
    related_record_definition_ids: [],
    enabled: true,
    availability: "available",
    unmet_prerequisite_ids: [],
    ...overrides,
});

describe("achievements utils", () => {
    const items: Achievement[] = [
        makeAchievement({ id: "p::1", name: "Beta", difficulty: "advanced" }),
        makeAchievement({ id: "p::2", name: "Alpha", difficulty: "beginner" }),
        makeAchievement({ id: "p::3", name: "Gamma", difficulty: "legendary" }),
    ];
    const progress: Record<string, AchievementProgress> = {
        "p::1": { status: "tracked" },
        "p::3": { status: "achieved", achieved_at: "2026-08-01" },
    };

    it("filters by difficulty set and unlocked-only flag", () => {
        const res = filterAndSortAchievements(items, progress, {
            selectedDifficulties: new Set(["beginner", "legendary"]),
            showUnlockedOnly: true,
            sortKey: "default",
            sortDir: "asc",
        });
        expect(res.map((a) => a.id)).toEqual(["p::3"]);
    });

    it("sorts by name, difficulty, and unlocked status", () => {
        const allDiffs = new Set(["beginner", "advanced", "legendary"]);

        expect(
            filterAndSortAchievements(items, progress, {
                selectedDifficulties: allDiffs,
                showUnlockedOnly: false,
                sortKey: "name",
                sortDir: "asc",
            }).map((a) => a.name),
        ).toEqual(["Alpha", "Beta", "Gamma"]);

        expect(
            filterAndSortAchievements(items, progress, {
                selectedDifficulties: allDiffs,
                showUnlockedOnly: false,
                sortKey: "difficulty",
                sortDir: "desc",
            }).map((a) => a.difficulty),
        ).toEqual(["legendary", "advanced", "beginner"]);

        expect(
            filterAndSortAchievements(items, progress, {
                selectedDifficulties: allDiffs,
                showUnlockedOnly: false,
                sortKey: "unlocked",
                sortDir: "asc",
            })[0].id,
        ).toBe("p::3");
    });

    it("cycles sort states asc -> desc -> default and formats indicators/labels", () => {
        expect(nextAchievementSort("default", "asc", "name")).toEqual({
            sortKey: "name",
            sortDir: "asc",
        });
        expect(nextAchievementSort("name", "asc", "name")).toEqual({
            sortKey: "name",
            sortDir: "desc",
        });
        expect(nextAchievementSort("name", "desc", "name")).toEqual({
            sortKey: "default",
            sortDir: "asc",
        });

        expect(getAchievementSortIndicator("name", "asc", "name")).toBe(" ▲");
        expect(getAchievementSortIndicator("name", "desc", "name")).toBe(" ▼");
        expect(getAchievementSortIndicator("name", "asc", "difficulty")).toBe("");
        expect(formatDifficultyLabel("legendary")).toBe("Legendary");
    });
});
