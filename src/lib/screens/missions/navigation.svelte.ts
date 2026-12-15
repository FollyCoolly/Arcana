import type { Mission, MissionSuggestion } from "../../types/mission";
import { cycleMissionSortIndex } from "../../utils/missions";

export type MissionRow = Mission | MissionSuggestion;

export class MissionNavigation {
    phanMode = $state(false);
    sortIndex = $state(0);
    private missionIndex = $state(0);
    private suggestionIndex = $state(0);
    detail = $state<MissionRow | null>(null);

    get index() {
        return this.phanMode ? this.suggestionIndex : this.missionIndex;
    }

    select(index: number) {
        if (this.phanMode) this.suggestionIndex = index;
        else this.missionIndex = index;
    }

    clamp(length: number) {
        if (this.index > 0 && this.index >= length) this.select(Math.max(0, length - 1));
    }

    move(step: number, length: number) {
        this.detail = null;
        this.select(Math.max(0, Math.min(this.index + step, length - 1)));
    }

    toggleMode() {
        this.phanMode = !this.phanMode;
        this.suggestionIndex = 0;
        this.detail = null;
    }

    cycleSort(step: number) {
        this.sortIndex = cycleMissionSortIndex(this.sortIndex, step);
        this.missionIndex = 0;
        if (!this.phanMode) this.detail = null;
    }

    back(onExit: () => void) {
        if (this.detail) this.detail = null;
        else if (this.phanMode) this.toggleMode();
        else onExit();
    }
}
