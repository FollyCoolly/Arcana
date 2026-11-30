import { describe, expect, it } from "vitest";
import { SELECTION_QUAD_CONFIGS, buildLetterConfigs } from "./p5Ui";

describe("p5Ui utils", () => {
    it("generates deterministic, cached letter configs with space handling", () => {
        const first = buildLetterConfigs("Food Pack", 1);
        const second = buildLetterConfigs("Food Pack", 1);

        expect(first).toBe(second);
        expect(first).toHaveLength("Food Pack".length);
        expect(first[0].weight).toBe(800);
        expect(first[4]).toEqual({ char: " ", size: "0.5em", yOffset: 0, rotate: 0 });
    });

    it("provides non-empty polygon quad presets", () => {
        expect(SELECTION_QUAD_CONFIGS.length).toBeGreaterThan(0);
        for (const cfg of SELECTION_QUAD_CONFIGS) {
            expect(cfg.clip).toMatch(/^polygon\(/);
        }
    });
});
