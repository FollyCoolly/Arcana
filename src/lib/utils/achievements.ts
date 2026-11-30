import type {
    Achievement,
    AchievementProgress,
    Difficulty,
} from "../types/achievement";

export type AchievementSortKey = "default" | "name" | "difficulty" | "unlocked";
export type AchievementSortDir = "asc" | "desc";

export const ACHIEVEMENT_DIFFICULTIES: readonly Difficulty[] = [
    "beginner",
    "intermediate",
    "advanced",
    "expert",
    "legendary",
];

const DIFFICULTY_ORDER: Record<string, number> = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
    expert: 3,
    legendary: 4,
};

export function isAchievementAchieved(
    progress: Record<string, AchievementProgress> | undefined,
    achievementId: string,
): boolean {
    return progress?.[achievementId]?.status === "achieved";
}

export function filterAndSortAchievements(
    achievements: readonly Achievement[],
    progress: Record<string, AchievementProgress> | undefined,
    options: {
        selectedDifficulties: ReadonlySet<string>;
        showUnlockedOnly: boolean;
        sortKey: AchievementSortKey;
        sortDir: AchievementSortDir;
    },
): Achievement[] {
    const filtered = achievements.filter((achievement) => {
        if (
            options.selectedDifficulties.size > 0 &&
            !options.selectedDifficulties.has(achievement.difficulty)
        ) {
            return false;
        }
        if (
            options.showUnlockedOnly &&
            !isAchievementAchieved(progress, achievement.id)
        ) {
            return false;
        }
        return true;
    });

    if (options.sortKey === "default") return filtered;

    const dir = options.sortDir === "asc" ? 1 : -1;
    return filtered.toSorted((a, b) => {
        if (options.sortKey === "name") {
            return dir * a.name.localeCompare(b.name);
        }
        if (options.sortKey === "difficulty") {
            return (
                dir *
                ((DIFFICULTY_ORDER[a.difficulty] ?? 0) -
                    (DIFFICULTY_ORDER[b.difficulty] ?? 0))
            );
        }
        if (options.sortKey === "unlocked") {
            const ua = isAchievementAchieved(progress, a.id) ? 1 : 0;
            const ub = isAchievementAchieved(progress, b.id) ? 1 : 0;
            return dir * (ub - ua);
        }
        return 0;
    });
}

export function nextAchievementSort(
    currentKey: AchievementSortKey,
    currentDir: AchievementSortDir,
    clickedKey: AchievementSortKey,
): { sortKey: AchievementSortKey; sortDir: AchievementSortDir } {
    if (currentKey === clickedKey) {
        if (currentDir === "asc") {
            return { sortKey: currentKey, sortDir: "desc" };
        }
        return { sortKey: "default", sortDir: "asc" };
    }
    return { sortKey: clickedKey, sortDir: "asc" };
}

export function getAchievementSortIndicator(
    currentKey: AchievementSortKey,
    currentDir: AchievementSortDir,
    targetKey: AchievementSortKey,
): string {
    if (currentKey !== targetKey) return "";
    return currentDir === "asc" ? " ▲" : " ▼";
}

export function formatDifficultyLabel(difficulty: string): string {
    if (!difficulty) return "";
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}
