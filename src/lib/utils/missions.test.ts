import { describe, expect, it } from "vitest";
import type { Mission, MissionSuggestion } from "../types/mission";
import {
    cycleMissionSortIndex,
    formatDifficultyGrade,
    formatMissionStatusLabel,
    getMissionSortCarousel,
    sortMissions,
    sortProposedMissions,
} from "./missions";

const baseMission = (overrides: Partial<Mission>): Mission => ({
    id: "m1",
    title: "Test Mission",
    status: "active",
    created_at: "2026-08-01T00:00:00Z",
    ...overrides,
});

describe("missions utils", () => {
    it("computes and cycles sort carousel indices with wrap-around", () => {
        expect(getMissionSortCarousel(0)).toEqual([2, 0, 1]);
        expect(getMissionSortCarousel(1)).toEqual([0, 1, 2]);
        expect(getMissionSortCarousel(2)).toEqual([1, 2, 0]);
        expect(cycleMissionSortIndex(0, -1)).toBe(2);
        expect(cycleMissionSortIndex(2, 1)).toBe(0);
    });

    it("sorts proposed suggestions newest-first without mutating input", () => {
        const input: MissionSuggestion[] = [
            {
                id: "s1",
                title: "Older",
                generated_at: "2026-08-01T08:00:00Z",
                status: "pending",
            },
            {
                id: "s2",
                title: "Newer",
                generated_at: "2026-08-02T08:00:00Z",
                status: "pending",
            },
        ];
        const sorted = sortProposedMissions(input);
        expect(sorted.map((s) => s.id)).toEqual(["s2", "s1"]);
        expect(input.map((s) => s.id)).toEqual(["s1", "s2"]);
    });

    it("sorts missions by newest, status, and difficulty", () => {
        const missions: Mission[] = [
            baseMission({
                id: "archived_d",
                status: "archived",
                difficulty: "D",
                created_at: "2026-08-03T00:00:00Z",
            }),
            baseMission({
                id: "completed_s",
                status: "completed",
                difficulty: "S",
                created_at: "2026-08-01T00:00:00Z",
            }),
            baseMission({
                id: "active_none",
                status: "active",
                difficulty: undefined,
                created_at: "2026-08-02T00:00:00Z",
            }),
        ];

        expect(sortMissions(missions, "newest").map((m) => m.id)).toEqual([
            "archived_d",
            "active_none",
            "completed_s",
        ]);
        expect(sortMissions(missions, "status").map((m) => m.id)).toEqual([
            "active_none",
            "completed_s",
            "archived_d",
        ]);
        expect(sortMissions(missions, "difficulty").map((m) => m.id)).toEqual([
            "completed_s",
            "archived_d",
            "active_none",
        ]);
    });

    it("formats difficulty grades and status labels", () => {
        expect(formatDifficultyGrade("A")).toBe("A");
        expect(formatDifficultyGrade(undefined)).toBe("--");
        expect(formatMissionStatusLabel("active")).toBe("ACTIVE");
        expect(formatMissionStatusLabel("completed")).toBe("CLEAR!");
        expect(formatMissionStatusLabel("archived")).toBe("ARCHIVED");
        expect(formatMissionStatusLabel("custom")).toBe("CUSTOM");
    });
});
