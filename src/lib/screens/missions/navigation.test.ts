import { describe, expect, it, vi } from "vitest";
import { MissionNavigation } from "./navigation.svelte";

describe("mission navigation", () => {
    it("returns from a suggestion through Phan-Site before leaving missions", () => {
        const nav = new MissionNavigation();
        const exit = vi.fn();
        nav.select(2);
        nav.toggleMode();
        nav.select(1);
        nav.detail = {
            id: "s1", title: "Request", generated_at: "2026-01-01", status: "pending",
        };

        nav.back(exit);
        expect(nav.detail).toBeNull();
        expect(nav.phanMode).toBe(true);
        expect(nav.index).toBe(1);
        nav.back(exit);
        expect(nav.phanMode).toBe(false);
        expect(nav.index).toBe(2);
        expect(exit).not.toHaveBeenCalled();
        nav.back(exit);
        expect(exit).toHaveBeenCalledOnce();

        nav.toggleMode();
        expect(nav.index).toBe(0);
    });

    it("keeps selection within a shortened or empty list in either mode", () => {
        const nav = new MissionNavigation();
        for (const mode of [false, true]) {
            if (mode) nav.toggleMode();
            nav.move(-1, 3);
            expect(nav.index).toBe(0);
            nav.select(2);
            nav.move(1, 3);
            expect(nav.index).toBe(2);
            nav.clamp(2);
            expect(nav.index).toBe(1);
            nav.move(1, 0);
            expect(nav.index).toBe(0);
        }
    });

    it("resets selection and closes the active detail when cycling sort", () => {
        const nav = new MissionNavigation();
        nav.select(3);
        nav.detail = {
            id: "m1", title: "Task", status: "active", created_at: "2026-01-01",
        };
        nav.cycleSort(-1);
        expect(nav.sortIndex).toBe(2);
        expect(nav.index).toBe(0);
        expect(nav.detail).toBeNull();
    });
});
