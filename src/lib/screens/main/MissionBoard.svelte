<script lang="ts">
    import PhanSiteProgress from "$lib/PhanSiteProgress.svelte";
    import type { MissionMenuDashboardData } from "$lib/types/mission";

    let { missionMenuData }: { missionMenuData: MissionMenuDashboardData | null } = $props();
</script>

<div class="arcana-task-panel">
    {#if missionMenuData?.countdown && missionMenuData.countdown.days_remaining <= 99}
        {@const cd = missionMenuData.countdown}
        {@const labelLen = cd.label.length}
        {@const daysStr = String(cd.days_remaining).padStart(
            2,
            "0",
        )}
        {@const boardSrc =
            labelLen <= 2
                ? "/ui/board/countdown_2wc.png"
                : "/ui/board/countdown_4wc.png"}
        <div
            class="arcana-countdown"
            aria-label="Mission countdown"
            data-label-len={labelLen <= 2 ? "2" : "4"}
            style:background-image="url({boardSrc})"
        >
            <div class="arcana-cd-mission-bg">
                <span class="arcana-cd-mission-text">{cd.short_desc}</span>
            </div>
            <span class="arcana-cd-prefix">距离</span>
            {#if labelLen <= 2}
                <span class="arcana-cd-label-a">{cd.label}</span>
            {:else}
                <span class="arcana-cd-label-a"
                    >{cd.label.slice(0, 2)}</span
                >
                <span class="arcana-cd-label-b"
                    >{cd.label.slice(2, 4)}</span
                >
            {/if}
            <span class="arcana-cd-middle">还有</span>
            <div class="arcana-cd-days-bg-1" aria-hidden="true"></div>
            <div class="arcana-cd-days-bg-2" aria-hidden="true"></div>
            <span class="arcana-cd-days-1">{daysStr[0]}</span>
            <span class="arcana-cd-days-2">{daysStr[1]}</span>
            <span class="arcana-cd-suffix">天</span>
        </div>
    {/if}

    {#if missionMenuData?.hints}
        {#each missionMenuData.hints as hint, i}
            <div
                class="arcana-hint-board"
                data-board={i === 0 ? "fat" : "slim"}
                style:background-image="url(/ui/board/{i === 0
                    ? 'board_fat'
                    : 'board_slim'}.png)"
                aria-label="Mission hint"
            >
                <span class="arcana-hint-text">{hint.short_desc}</span>
            </div>
        {/each}
    {/if}
</div>
{#if missionMenuData?.progress}
    <PhanSiteProgress
        question={missionMenuData.progress.label}
        progress={missionMenuData.progress.progress}
    />
{/if}

<style>
    .arcana-task-panel {
        position: absolute;
        top: 2rem;
        right: 2rem;
        z-index: 3;
        display: flex;
        flex-direction: column;
        gap: 0;
        align-items: flex-end;
        pointer-events: none;
    }

    .arcana-countdown {
        width: 52rem;
        height: 16.9rem;
        background-repeat: no-repeat;
        background-size: 100% 100%;
        background-position: center;
        position: relative;
    }

    .arcana-hint-board {
        width: 52rem;
        height: 8rem;
        background-repeat: no-repeat;
        background-size: 100% 100%;
        background-position: center;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .arcana-task-panel > * + * {
        margin-top: -1rem;
    }

    .arcana-hint-board[data-board="slim"] {
        width: 52rem;
        height: 7rem;
    }

    .arcana-hint-text {
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", "Microsoft YaHei", sans-serif;
        font-weight: 900;
        color: #ffffff;
        font-size: clamp(1rem, 1.8vw, 1.8rem);
        white-space: nowrap;
        line-height: 1;
        -webkit-text-stroke: 0.03em #000000;
        paint-order: stroke fill;
    }

    .arcana-cd-mission-bg {
        position: absolute;
        top: 61%; /* ← 位置 */
        left: 10%; /* ← 位置 */
        width: 80%; /* ← 宽度 */
        height: 27%; /* ← 高度 */
        background: var(--arcana-red);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
    }

    .arcana-cd-mission-text {
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", "Microsoft YaHei", sans-serif;
        font-weight: 900;
        color: #000000;
        font-size: clamp(1rem, 2vw, 2rem);
        white-space: nowrap;
        line-height: 1;
    }

    .arcana-cd-prefix,
    .arcana-cd-middle,
    .arcana-cd-label-a,
    .arcana-cd-label-b,
    .arcana-cd-days-1,
    .arcana-cd-days-2,
    .arcana-cd-suffix {
        position: absolute;
        font-family:
            "Source Han Sans SC", "Noto Sans SC", "方正兰亭黑_GBK", "Microsoft YaHei", sans-serif;
        font-weight: 900;
        color: var(--arcana-red);
        letter-spacing: 0.02em;
        line-height: 1;
        white-space: nowrap;
        display: inline-block;
    }

    /* ── 2字 布局 ── */
    .arcana-countdown[data-label-len="2"] .arcana-cd-prefix {
        top: 8%;
        left: 30%;
        font-size: clamp(1.4rem, 2.8vw, 2.8rem);
        transform: rotate(-14deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-label-a {
        top: 14%;
        left: 38%;
        font-size: clamp(3rem, 6vw, 6rem);
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-middle {
        top: 42%;
        left: 61%;
        font-size: clamp(1.2rem, 2.4vw, 2.4rem);
        font-weight: 400;
        transform: rotate(-12deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-days-bg-1 {
        position: absolute;
        top: 20%;
        right: 16%;
        width: 12%;
        height: 40%;
        background: var(--arcana-red);
        transform: rotate(-14deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-days-bg-2 {
        position: absolute;
        top: 20%;
        right: 7%;
        width: 15%;
        height: 38%;
        background: var(--arcana-red);
        transform: rotate(-14deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-days-1 {
        top: 14%;
        right: 17%;
        font-size: clamp(4rem, 8vw, 8rem);
        color: #000000;
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-days-2 {
        top: 12%;
        right: 8%;
        font-size: clamp(4rem, 8vw, 8rem);
        color: #000000;
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="2"] .arcana-cd-suffix {
        top: 33%;
        right: 1%;
        font-size: clamp(1.4rem, 2.8vw, 2.8rem);
        transform: rotate(-8deg);
        z-index: 1;
    }

    /* ── 4字 布局 ── */
    .arcana-countdown[data-label-len="4"] .arcana-cd-prefix {
        top: 7%;
        left: 8.5%;
        font-size: clamp(1.4rem, 2.8vw, 2.8rem);
        transform: rotate(-14deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-label-a {
        top: 15%;
        left: 13%;
        font-size: clamp(3rem, 6vw, 6rem);
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-label-b {
        top: 15%;
        left: 38%;
        font-size: clamp(3rem, 6vw, 6rem);
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-middle {
        top: 43%;
        left: 60%;
        font-size: clamp(1.2rem, 2.4vw, 2.4rem);
        font-weight: 400;
        transform: rotate(-12deg);
        z-index: 1;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-days-bg-1 {
        position: absolute;
        top: 20%; /* ← 位置 */
        right: 18%; /* ← 位置 */
        width: 12%; /* ← 宽度 */
        height: 40%; /* ← 高度 */
        background: var(--arcana-red);
        transform: rotate(-14deg); /* ← 角度 */
        z-index: 1;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-days-bg-2 {
        position: absolute;
        top: 20%; /* ← 位置 */
        right: 9%; /* ← 位置 */
        width: 15%; /* ← 宽度 */
        height: 38%; /* ← 高度 */
        background: var(--arcana-red);
        transform: rotate(-14deg); /* ← 角度 */
        z-index: 1;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-days-1 {
        top: 14%;
        right: 19%;
        font-size: clamp(4rem, 8vw, 8rem);
        color: #000000;
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-days-2 {
        top: 12%;
        right: 10%;
        font-size: clamp(4rem, 8vw, 8rem);
        color: #000000;
        transform: rotate(-14deg);
        z-index: 2;
    }
    .arcana-countdown[data-label-len="4"] .arcana-cd-suffix {
        top: 36%;
        right: 2%;
        font-size: clamp(1.4rem, 2.8vw, 2.8rem);
        transform: rotate(-13deg);
        z-index: 1;
    }
</style>
