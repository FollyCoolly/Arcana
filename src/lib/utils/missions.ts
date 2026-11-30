import type {
    DashboardMissionSlot,
    Mission,
    MissionSuggestion,
} from "../types/mission";

export type MissionSortKey = "newest" | "status" | "difficulty";
export type MissionSortOption = { key: MissionSortKey; label: string };

export const MISSION_SORT_OPTIONS: readonly MissionSortOption[] = [
    { key: "newest", label: "Pubtime" },
    { key: "status", label: "State" },
    { key: "difficulty", label: "Difficulty" },
];

export const MISSION_DASHBOARD_SLOTS: readonly {
    slot: DashboardMissionSlot;
    label: string;
}[] = [
    { slot: "countdown", label: "Countdown" },
    { slot: "progress", label: "Progress" },
    { slot: "hint_1", label: "Hint 1" },
    { slot: "hint_2", label: "Hint 2" },
];

const STATUS_ORDER: Record<string, number> = {
    active: 0,
    completed: 1,
    archived: 2,
};

const DIFFICULTY_ORDER: Record<string, number> = {
    S: 0,
    A: 1,
    B: 2,
    C: 3,
    D: 4,
};

export function getMissionSortCarousel(
    sortIndex: number,
    optionCount = MISSION_SORT_OPTIONS.length,
): readonly [number, number, number] {
    const center = ((sortIndex % optionCount) + optionCount) % optionCount;
    const left = (center - 1 + optionCount) % optionCount;
    const right = (center + 1) % optionCount;
    return [left, center, right] as const;
}

export function cycleMissionSortIndex(
    sortIndex: number,
    dir: number,
    optionCount = MISSION_SORT_OPTIONS.length,
): number {
    return (sortIndex + dir + optionCount) % optionCount;
}

export function sortProposedMissions(
    suggestions: readonly MissionSuggestion[],
): MissionSuggestion[] {
    return [...suggestions].sort((a, b) =>
        b.generated_at.localeCompare(a.generated_at),
    );
}

export function sortMissions(
    missions: readonly Mission[],
    sortKey: MissionSortKey,
): Mission[] {
    const list = [...missions];
    switch (sortKey) {
        case "newest":
            return list.sort((a, b) =>
                (b.created_at ?? "").localeCompare(a.created_at ?? ""),
            );
        case "status":
            return list.sort(
                (a, b) =>
                    (STATUS_ORDER[a.status] ?? 9) -
                    (STATUS_ORDER[b.status] ?? 9),
            );
        case "difficulty":
            return list.sort(
                (a, b) =>
                    (DIFFICULTY_ORDER[a.difficulty ?? ""] ?? 99) -
                    (DIFFICULTY_ORDER[b.difficulty ?? ""] ?? 99),
            );
        default:
            return list;
    }
}

export function formatDifficultyGrade(difficulty?: string): string {
    return difficulty ?? "--";
}

export function formatMissionStatusLabel(status: string): string {
    switch (status) {
        case "active":
            return "ACTIVE";
        case "completed":
            return "CLEAR!";
        case "archived":
            return "ARCHIVED";
        default:
            return status.toUpperCase();
    }
}
