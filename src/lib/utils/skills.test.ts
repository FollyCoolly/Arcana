import { describe, expect, it } from "vitest";
import type { AchievementData } from "../types/achievement";
import { computeHexRows, getAchievementName, sortNodes } from "./skills";

const data: AchievementData = {
    packs: [{
        pack_id: "demo",
        pack_name: "Demo",
        achievements: [{
            id: "advanced",
            name: "Advanced",
            prerequisites: ["start", "other::external"],
            description: "",
            tags: [],
            difficulty: "advanced",
            related_record_definition_ids: [],
            enabled: true,
            availability: "available",
            unmet_prerequisite_ids: [],
        }],
    }],
    progress: {},
};

function node(achievement_id: string, points = 1) {
    return { achievement_id, points };
}

describe("skill grid", () => {
    it("alternates nine and eight columns without losing the last node", () => {
        const nodes = Array.from({ length: 27 }, (_, i) => node(String(i)));
        const rows = computeHexRows(nodes);
        expect(rows.map((row) => row.length)).toEqual([9, 8, 9, 1]);
        expect(rows.flat()).toEqual(nodes);
        expect(computeHexRows([])).toEqual([]);
    });

    it("orders equal-point prerequisites first without mutating the dashboard", () => {
        const nodes = [node("later", 2), node("advanced"), node("start")];
        const ids = sortNodes(nodes, data).map((n) => n.achievement_id);
        expect(ids).toEqual(["start", "advanced", "later"]);
        expect(nodes[0].achievement_id).toBe("later");
    });

    it("aligns a dependent with its prerequisite when the next row permits it", () => {
        const nodes = [
            node("first"), node("start"),
            ...Array.from({ length: 7 }, (_, i) => node(String(i))),
            node("advanced", 2), node("peer", 2),
        ];
        const rows = computeHexRows(sortNodes(nodes, data));
        expect(rows[0][1].achievement_id).toBe("start");
        expect(rows[1][1].achievement_id).toBe("advanced");
    });

    it("uses the existing display fallbacks when metadata is missing", () => {
        expect(getAchievementName(data, "advanced")).toBe("Advanced");
        expect(getAchievementName(data, "demo::first_task")).toBe("First Task");
        expect(getAchievementName(null, "demo::first_task")).toBe("demo::first_task");
    });
});
