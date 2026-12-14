import { dataCommandErrorMessage } from "../types/data_platform";

export function latestDashboard<T>(
    read: () => Promise<T>,
    publish: (data: T | null) => void,
) {
    let revision = 0;
    return async () => {
        const request = ++revision;
        try {
            const data = await read();
            if (request === revision) publish(data);
        } catch (error) {
            if (request !== revision) return;
            publish(null);
            throw error;
        }
    };
}

export async function saveAndRefresh(
    save: () => Promise<unknown>,
    refresh: () => Promise<void>,
) {
    try {
        await save();
    } catch (error) {
        return { outcome: "write-error", error } as const;
    }
    try {
        await refresh();
        return { outcome: "success" } as const;
    } catch (error) {
        const reason = dataCommandErrorMessage(error, "Dashboard unavailable.");
        return {
            outcome: "refresh-error",
            message: "Saved, but refresh failed. Press R to reload. " + reason,
        } as const;
    }
}
