import { describe, expect, it, vi } from "vitest";
import { latestDashboard, saveAndRefresh } from "./dashboard";

describe("dashboard refresh", () => {
    it.each(["success", "failure"])("ignores a late %s after another summon", async (outcome) => {
        let finish!: () => void;
        const old = new Promise<number>((resolve, reject) => {
            finish = () => outcome === "success" ? resolve(1) : reject(new Error("old"));
        });
        const read = vi.fn().mockReturnValueOnce(old).mockResolvedValueOnce(2);
        const publish = vi.fn();
        const refresh = latestDashboard(read, publish);
        const pending = refresh();
        await refresh();
        finish();
        await pending;
        expect(publish.mock.calls).toEqual([[2]]);
    });

    it("clears stale data on failure and supports a read-only retry", async () => {
        const publish = vi.fn();
        const refresh = latestDashboard(
            vi.fn().mockRejectedValueOnce("offline").mockResolvedValueOnce(3),
            publish,
        );
        const save = vi.fn().mockResolvedValue(undefined);
        const result = await saveAndRefresh(save, refresh);
        expect(result).toEqual({
            outcome: "refresh-error",
            message: "Saved, but refresh failed. Press R to reload. offline",
        });
        await refresh();
        expect(save).toHaveBeenCalledTimes(1);
        expect(publish.mock.calls).toEqual([[null], [3]]);
    });

    it("preserves command errors without running the success refresh", async () => {
        const error = { message: "Mission already exists" };
        const refresh = vi.fn();
        expect(await saveAndRefresh(async () => { throw error; }, refresh))
            .toEqual({ outcome: "write-error", error });
        expect(refresh).not.toHaveBeenCalled();
    });

    it("refreshes after a successful write", async () => {
        const calls: string[] = [];
        const result = await saveAndRefresh(
            async () => { calls.push("save"); },
            async () => { calls.push("read"); },
        );
        expect(result.outcome).toBe("success");
        expect(calls).toEqual(["save", "read"]);
    });
});
