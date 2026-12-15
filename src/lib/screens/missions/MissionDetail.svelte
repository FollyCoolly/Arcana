<script lang="ts">
    import type { DashboardMissionSlot } from "$lib/types/mission";
    import type { MissionRow } from "./navigation.svelte";
    import {
        MISSION_DASHBOARD_SLOTS as DASHBOARD_SLOTS,
        formatDifficultyGrade as difficultyGrade,
        formatMissionStatusLabel as statusLabel,
    } from "$lib/utils/missions";

    let {
        mission,
        updating,
        actionError,
        closeDetail,
        isDashboardSlotSelected,
        toggleDashboardSlot,
        onComplete,
        onArchive,
        onAccept,
        onReject,
    }: {
        mission: MissionRow;
        updating: boolean;
        actionError: string | null;
        closeDetail: () => void;
        isDashboardSlotSelected: (slot: DashboardMissionSlot, id: string) => boolean;
        toggleDashboardSlot: (slot: DashboardMissionSlot, id: string) => void;
        onComplete: (id: string) => void;
        onArchive: (id: string) => void;
        onAccept: (id: string) => void;
        onReject: (id: string) => void;
    } = $props();

    let suggestion = $derived("generated_at" in mission);
</script>

<button
    type="button"
    class="arcana-detail-backdrop"
    aria-label={suggestion ? "Close Mission suggestion" : "Close Mission details"}
    onclick={closeDetail}
></button>
<article class="arcana-detail-card">
    <div class="arcana-detail-top">
        <span
            class="arcana-detail-stamp"
            class:stamp-active={mission.status === "active"}
            class:stamp-clear={mission.status === "completed"}
        >
            {suggestion ? "NEW!" : statusLabel(mission.status)}
        </span>
        <span class="arcana-detail-grade" data-grade={difficultyGrade(mission.difficulty)}>
            {difficultyGrade(mission.difficulty)}
        </span>
    </div>
    <h2 class="arcana-detail-title">{mission.title}</h2>
    {#if mission.description}
        <p class="arcana-detail-desc">{mission.description}</p>
    {/if}
    {#if "reason" in mission && mission.reason}
        <p class="arcana-detail-reason">
            <strong>WHY THIS MISSION</strong>
            {mission.reason}
        </p>
    {/if}
    <div class="arcana-detail-meta">
        {#if "progress" in mission && mission.progress != null}
            <div class="arcana-detail-progress-row">
                <div class="arcana-detail-track">
                    <div
                        class="arcana-detail-fill"
                        style:width="{mission.progress}%"
                    ></div>
                </div>
                <span class="arcana-detail-pct"
                    >{mission.progress}%</span
                >
            </div>
        {/if}
        {#if mission.days_remaining != null}
            <span
                class="arcana-detail-deadline"
                class:is-overdue={mission.days_remaining < 0}
            >
                {mission.days_remaining > 0
                    ? `${mission.days_remaining} DAYS LEFT`
                    : mission.days_remaining === 0
                      ? "DUE TODAY"
                      : "OVERDUE"}
            </span>
        {/if}
    </div>
    {#if suggestion}
        <div class="arcana-detail-actions">
            <button
                class="arcana-action-btn arcana-action-accept"
                disabled={updating}
                onclick={() => onAccept(mission.id)}
            >ACCEPT</button>
            <button
                class="arcana-action-btn arcana-action-reject"
                disabled={updating}
                onclick={() => onReject(mission.id)}
            >REJECT</button>
        </div>
    {:else}
        <div class="arcana-dashboard-slots">
            <span class="arcana-dashboard-slots-label">Main menu</span>
            <div class="arcana-dashboard-slot-buttons">
                {#each DASHBOARD_SLOTS as item (item.slot)}
                    {@const selected = isDashboardSlotSelected(
                        item.slot,
                        mission.id,
                    )}
                    {@const unavailable =
                        !selected &&
                        (mission.status !== "active" ||
                            (item.slot === "countdown" &&
                                !mission.deadline))}
                    <button
                        type="button"
                        class="arcana-dashboard-slot-btn"
                        class:is-selected={selected}
                        disabled={updating || unavailable}
                        title={item.slot === "countdown" &&
                        !mission.deadline
                            ? "Countdown requires a deadline"
                            : item.label}
                        onclick={() => toggleDashboardSlot(item.slot, mission.id)}
                    >
                        {selected ? "✓ " : ""}{item.label}
                    </button>
                {/each}
            </div>
        </div>
        {#if mission.status !== "archived"}
            <div class="arcana-detail-actions">
                {#if mission.status === "active"}
                    <button
                        class="arcana-action-btn arcana-action-accept"
                        disabled={updating}
                        onclick={() => onComplete(mission.id)}
                    >COMPLETE</button>
                {/if}
                <button
                    class="arcana-action-btn arcana-action-reject"
                    disabled={updating}
                    onclick={() => onArchive(mission.id)}
                >ARCHIVE</button>
            </div>
        {/if}
    {/if}
    {#if actionError}
        <p class="arcana-detail-action-error">{actionError}</p>
    {/if}
</article>

<style>
    /* ── Detail card overlay ── */
    .arcana-detail-backdrop {
        position: absolute;
        inset: 0;
        z-index: 20;
        padding: 0;
        border: 0;
        background: rgba(0, 0, 0, 0.5);
    }

    .arcana-detail-card {
        position: absolute;
        top: 50%;
        left: 55%;
        transform: translate(-50%, -50%) rotate(-1.5deg);
        z-index: 21;
        width: clamp(280px, 32vw, 520px);
        background: #000000;
        border: 3px solid rgba(255, 255, 255, 0.15);
        clip-path: polygon(0% 2%, 100% 0%, 100% 98%, 0% 100%);
        display: flex;
        flex-direction: column;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;
        font-weight: 600;
        animation: arcana-detail-pop 180ms ease-out;
    }

    @keyframes arcana-detail-pop {
        from {
            opacity: 0;
            transform: translate(-50%, -46%) rotate(-1.5deg) scale(0.92);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%) rotate(-1.5deg) scale(1);
        }
    }

    .arcana-detail-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: clamp(0.5rem, 0.6vw, 0.9rem) clamp(0.8rem, 1vw, 1.5rem);
        background: #e5191c;
        clip-path: polygon(0% 0%, 100% 0%, 100% 85%, 0% 100%);
    }

    .arcana-detail-stamp {
        font-size: clamp(0.7rem, 0.75vw, 1.1rem);
        font-weight: 900;
        font-style: italic;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #ffffff;
    }

    .arcana-detail-grade {
        font-size: clamp(1.6rem, 2vw, 2.8rem);
        font-weight: 900;
        color: #000000;
        background: #ffffff;
        padding: 0 clamp(0.4rem, 0.5vw, 0.8rem);
        line-height: 1.2;
        clip-path: polygon(6% 0%, 100% 5%, 94% 100%, 0% 95%);
    }

    .arcana-detail-grade[data-grade="S"] {
        color: #e5191c;
    }

    .arcana-detail-grade[data-grade="--"] {
        font-size: clamp(1rem, 1.2vw, 1.8rem);
        opacity: 0.4;
    }

    .arcana-detail-title {
        margin: 0;
        padding: clamp(0.6rem, 0.8vw, 1.2rem) clamp(0.8rem, 1vw, 1.5rem)
            clamp(0.3rem, 0.4vw, 0.6rem);
        font-size: clamp(1rem, 1.2vw, 1.8rem);
        font-weight: 900;
        color: #ffffff;
        letter-spacing: 0.03em;
        line-height: 1.3;
    }

    .arcana-detail-desc {
        margin: 0;
        padding: 0 clamp(0.8rem, 1vw, 1.5rem) clamp(0.6rem, 0.7vw, 1rem);
        font-size: clamp(0.7rem, 0.65vw, 1rem);
        font-weight: 600;
        color: rgba(255, 255, 255, 0.6);
        line-height: 1.5;
        white-space: pre-line;
    }

    .arcana-detail-meta {
        display: flex;
        flex-direction: column;
        gap: clamp(0.3rem, 0.4vw, 0.6rem);
        padding: clamp(0.5rem, 0.6vw, 0.9rem) clamp(0.8rem, 1vw, 1.5rem)
            clamp(0.7rem, 0.8vw, 1.2rem);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        margin-top: auto;
    }

    .arcana-detail-progress-row {
        display: flex;
        align-items: center;
        gap: clamp(0.4rem, 0.5vw, 0.8rem);
    }

    .arcana-detail-track {
        flex: 1;
        height: clamp(6px, 0.5vw, 10px);
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.15);
        overflow: hidden;
    }

    .arcana-detail-fill {
        height: 100%;
        background: #e5191c;
        transition: width 300ms ease;
    }

    .arcana-detail-pct {
        font-size: clamp(0.7rem, 0.7vw, 1.1rem);
        font-weight: 800;
        color: rgba(255, 255, 255, 0.6);
        flex-shrink: 0;
    }

    .arcana-detail-deadline {
        font-size: clamp(0.6rem, 0.6vw, 0.9rem);
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #e5191c;
    }

    .arcana-detail-deadline.is-overdue {
        color: rgba(255, 80, 80, 0.9);
    }

    .arcana-detail-reason {
        margin: 0 clamp(0.8rem, 1vw, 1.5rem) clamp(0.6rem, 0.7vw, 1rem);
        padding: clamp(0.5rem, 0.6vw, 0.9rem);
        color: rgba(255, 255, 255, 0.72);
        background: rgba(255, 255, 255, 0.06);
        border-left: 3px solid #e5191c;
        font-size: clamp(0.68rem, 0.65vw, 1rem);
        line-height: 1.45;
    }

    .arcana-detail-reason strong {
        display: block;
        margin-bottom: 0.2rem;
        color: #e5191c;
        font-size: 0.82em;
        letter-spacing: 0.08em;
    }

    .arcana-dashboard-slots {
        padding: clamp(0.45rem, 0.55vw, 0.8rem) clamp(0.8rem, 1vw, 1.5rem);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .arcana-dashboard-slots-label {
        display: block;
        margin-bottom: 0.35rem;
        color: rgba(255, 255, 255, 0.5);
        font-size: clamp(0.58rem, 0.58vw, 0.86rem);
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    .arcana-dashboard-slot-buttons {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.3rem;
    }

    .arcana-dashboard-slot-btn {
        border: 1px solid rgba(255, 255, 255, 0.18);
        padding: 0.3rem 0.45rem;
        color: rgba(255, 255, 255, 0.65);
        background: rgba(255, 255, 255, 0.06);
        font-size: clamp(0.58rem, 0.6vw, 0.88rem);
        font-weight: 800;
        text-transform: uppercase;
        cursor: pointer;
    }

    .arcana-dashboard-slot-btn.is-selected {
        border-color: #e5191c;
        color: #ffffff;
        background: rgba(229, 25, 28, 0.55);
    }

    .arcana-dashboard-slot-btn:disabled {
        opacity: 0.3;
        cursor: not-allowed;
    }

    /* ── Detail action buttons ── */
    .arcana-detail-actions {
        display: flex;
        gap: clamp(0.5rem, 0.6vw, 1rem);
        padding: clamp(0.5rem, 0.6vw, 0.9rem) clamp(0.8rem, 1vw, 1.5rem)
            clamp(0.7rem, 0.8vw, 1.2rem);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .arcana-action-btn {
        flex: 1;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", Arial,
            sans-serif;
        font-size: clamp(0.75rem, 0.8vw, 1.1rem);
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        padding: clamp(0.4rem, 0.5vw, 0.7rem) 0;
        border: none;
        cursor: pointer;
        clip-path: polygon(2% 0%, 100% 4%, 98% 100%, 0% 96%);
        transition:
            opacity 120ms ease,
            transform 120ms ease;
    }

    .arcana-action-btn:hover {
        transform: scale(1.03);
    }

    .arcana-action-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        transform: none;
    }

    .arcana-action-accept {
        background: #e5191c;
        color: #ffffff;
    }

    .arcana-action-reject {
        background: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.5);
    }

    .arcana-action-reject:hover {
        background: rgba(255, 255, 255, 0.15);
        color: rgba(255, 255, 255, 0.7);
    }

    .arcana-detail-action-error {
        margin: 0;
        padding: 0 clamp(0.8rem, 1vw, 1.5rem) clamp(0.7rem, 0.8vw, 1.2rem);
        color: #ff6b6b;
        font-size: clamp(0.65rem, 0.65vw, 0.95rem);
        font-weight: 700;
    }
</style>
