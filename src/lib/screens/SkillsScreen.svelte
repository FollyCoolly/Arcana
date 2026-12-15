<script lang="ts">
    import { onMount } from "svelte";
    import { invoke } from "@tauri-apps/api/core";
    import CollageLabel from "$lib/CollageLabel.svelte";
    import type { SkillData } from "$lib/types/skill";
    import SkillNodeDetail from "./skills/SkillNodeDetail.svelte";
    import SkillGrid from "./skills/SkillGrid.svelte";
    import type { AchievementData } from "$lib/types/achievement";
    import KeyHint from "$lib/KeyHint.svelte";
    import PromptWord from "$lib/PromptWord.svelte";
    import {
        dataCommandErrorMessage,
        type PackAssetContent,
    } from "$lib/types/data_platform";

    let {
        onBack,
        achievementData,
        onAchievementDataLoaded,
    }: {
        onBack: () => void;
        achievementData: AchievementData | null;
        onAchievementDataLoaded?: (data: AchievementData) => void;
    } = $props();

    let skillLoading = $state(false);
    let skillError = $state<string | null>(null);
    let skillData = $state<SkillData | null>(null);
    let selectedIndex = $state(0);
    let showAllSkills = $state(false);
    let skillCardImageUrl = $state("/card_examples/fool.png");
    let activeAssetObjectUrl: string | null = null;
    let assetRequestId = 0;

    /** Achievement currently shown in the detail modal, or null */
    let detailAchievementId = $state<string | null>(null);

    let detailProgress = $derived(
        detailAchievementId
            ? (achievementData?.progress[detailAchievementId] ?? null)
            : null,
    );

    function openNodeDetail(achievementId: string) {
        detailAchievementId = achievementId;
    }

    function closeNodeDetail() {
        detailAchievementId = null;
        toggleError = null;
    }

    let toggleBusy = $state(false);
    let toggleError = $state<string | null>(null);

    async function toggleAchievement() {
        if (!detailAchievementId || toggleBusy) return;
        toggleBusy = true;
        toggleError = null;
        const isAchieved = detailProgress?.status === "achieved";
        const selectedSkillId = selectedSkill?.definition.id;
        try {
            if (isAchieved) {
                await invoke("revoke_achievement_state", {
                    achievementId: detailAchievementId,
                });
            } else {
                await invoke("set_achievement_achieved", {
                    achievementId: detailAchievementId,
                });
            }
            const [freshAchievements, freshSkills] = await Promise.all([
                invoke<AchievementData>("load_achievement_dashboard"),
                invoke<SkillData>("load_skill_dashboard"),
            ]);
            onAchievementDataLoaded?.(freshAchievements);
            skillData = freshSkills;
            const refreshedVisibleSkills = showAllSkills
                ? freshSkills.skills
                : freshSkills.skills.filter((skill) => skill.level > 0);
            const refreshedIndex = refreshedVisibleSkills.findIndex(
                (skill) => skill.definition.id === selectedSkillId,
            );
            selectedIndex = refreshedIndex >= 0 ? refreshedIndex : 0;
        } catch (e) {
            toggleError = dataCommandErrorMessage(e, "Operation failed.");
        } finally {
            toggleBusy = false;
        }
    }

    let visibleSkills = $derived(
        skillData
            ? showAllSkills
                ? skillData.skills
                : skillData.skills.filter((s) => s.level > 0)
            : [],
    );

    let skillFilterPrompt = $derived(showAllSkills ? "Started" : "All");

    let selectedSkill = $derived(
        visibleSkills.length > 0 ? visibleSkills[selectedIndex] : null,
    );

    $effect(() => {
        const skill = selectedSkill;
        const assetPath = skill?.definition.card_image;
        const requestId = ++assetRequestId;
        if (!skill || !assetPath) {
            if (activeAssetObjectUrl) URL.revokeObjectURL(activeAssetObjectUrl);
            activeAssetObjectUrl = null;
            skillCardImageUrl = "/card_examples/fool.png";
            return;
        }

        void invoke<PackAssetContent>("load_pack_asset", {
            packId: skill.pack_id,
            assetPath,
        })
            .then((asset) => {
                if (requestId !== assetRequestId) return;
                const objectUrl = URL.createObjectURL(
                    new Blob([new Uint8Array(asset.content)], {
                        type: asset.media_type,
                    }),
                );
                if (activeAssetObjectUrl)
                    URL.revokeObjectURL(activeAssetObjectUrl);
                activeAssetObjectUrl = objectUrl;
                skillCardImageUrl = objectUrl;
            })
            .catch(() => {
                if (requestId !== assetRequestId) return;
                if (activeAssetObjectUrl)
                    URL.revokeObjectURL(activeAssetObjectUrl);
                activeAssetObjectUrl = null;
                skillCardImageUrl = "/card_examples/fool.png";
            });
    });

    let totalSkills = $derived(visibleSkills.length);

    function navigatePrev() {
        if (totalSkills <= 1) return;
        selectedIndex = (selectedIndex - 1 + totalSkills) % totalSkills;
    }

    function navigateNext() {
        if (totalSkills <= 1) return;
        selectedIndex = (selectedIndex + 1) % totalSkills;
    }

    function toggleSkillFilter() {
        showAllSkills = !showAllSkills;
        selectedIndex = 0;
    }

    function handleKeydown(event: KeyboardEvent) {
        if (event.key === "Escape") {
            event.preventDefault();
            if (detailAchievementId) {
                closeNodeDetail();
            } else {
                onBack();
            }
        } else if (event.key === "q" || event.key === "Q") {
            if (detailAchievementId) return;
            event.preventDefault();
            navigatePrev();
        } else if (event.key === "e" || event.key === "E") {
            if (detailAchievementId) return;
            event.preventDefault();
            navigateNext();
        } else if (event.key === "h" || event.key === "H") {
            if (detailAchievementId) return;
            event.preventDefault();
            toggleSkillFilter();
        }
    }

    async function loadSkillData() {
        skillLoading = true;
        skillError = null;

        try {
            skillData = await invoke<SkillData>("load_skill_dashboard");
            selectedIndex = 0;
            showAllSkills = false;
        } catch (error) {
            skillError = dataCommandErrorMessage(
                error,
                "Failed to load skill data.",
            );
            skillData = null;
        } finally {
            skillLoading = false;
        }
    }

    onMount(() => {
        if (!skillData && !skillLoading) {
            void loadSkillData();
        }

        window.addEventListener("keydown", handleKeydown);
        return () => {
            window.removeEventListener("keydown", handleKeydown);
            assetRequestId += 1;
            if (activeAssetObjectUrl)
                URL.revokeObjectURL(activeAssetObjectUrl);
        };
    });
</script>

<section class="arcana-stage">
    <!-- Bottom-left key hints -->
    <div class="arcana-skills-hints">
        <button
            type="button"
            class="arcana-back-btn arcana-back-btn--inline"
            onclick={() => onBack()}
        >
            <KeyHint key="Esc" fontSize={36} />
            <PromptWord text="Back" fontSize={72} />
        </button>

        {#if totalSkills > 1 || (skillData && skillData.skills.length > 0)}
            <div class="arcana-nav-hint-group">
                {#if totalSkills > 1}
                    <button
                        type="button"
                        class="arcana-nav-hint-btn"
                        onclick={() => navigatePrev()}
                    >
                        <KeyHint key="Q" fontSize={36} />
                        <PromptWord text="Prev" fontSize={72} />
                    </button>

                    <button
                        type="button"
                        class="arcana-nav-hint-btn"
                        onclick={() => navigateNext()}
                    >
                        <KeyHint key="E" fontSize={36} />
                        <PromptWord text="Next" fontSize={72} />
                    </button>
                {/if}

                <button
                    type="button"
                    class="arcana-nav-hint-btn"
                    onclick={() => toggleSkillFilter()}
                >
                    <KeyHint key="H" fontSize={36} />
                    <PromptWord text={skillFilterPrompt} fontSize={72} />
                </button>
            </div>
        {/if}
    </div>

    {#if skillLoading}
        <p class="state-text" style="padding: 2rem;">Loading skills...</p>
    {:else if skillError}
        <p class="state-text error" style="padding: 2rem;">{skillError}</p>
    {:else if skillData && selectedSkill}
        <div class="arcana-skill-detail">
            <div class="arcana-skill-detail-left">
                <div class="arcana-skill-detail-header">
                    <CollageLabel text={selectedSkill.definition.name} />
                    <span class="arcana-skill-level-badge">
                        <span
                            class="arcana-skill-lv-frag"
                            style:transform="rotate(-3deg)">Lv.</span
                        >
                        <span
                            class="arcana-skill-lv-frag arcana-skill-lv-inv"
                            style:transform="rotate(4deg)"
                            >{selectedSkill.level >= 5
                                ? "MAX"
                                : selectedSkill.level}</span
                        >
                    </span>
                </div>

                <div class="arcana-skill-image-card">
                    <img
                        src={skillCardImageUrl}
                        alt={selectedSkill.definition.name}
                    />
                </div>

                {#if selectedSkill.definition.description}
                    <p class="arcana-skill-description">
                        {selectedSkill.definition.description}
                    </p>
                {/if}
            </div>

            <div class="arcana-skill-detail-right">
                <SkillGrid nodes={selectedSkill.nodes} {achievementData} {openNodeDetail} />
            </div>
        </div>
    {:else}
        <p class="state-text" style="padding: 2rem;">
            No skills available yet.
        </p>
    {/if}

    {#if detailAchievementId}
        <SkillNodeDetail
            {detailAchievementId}
            {achievementData}
            {toggleBusy}
            {toggleError}
            {closeNodeDetail}
            {toggleAchievement}
        />
    {/if}
</section>

<style>
    /* ── Bottom-left hints container ── */
    .arcana-skills-hints {
        position: fixed;
        bottom: clamp(1.5rem, 3vh, 3.5rem);
        left: clamp(1.5rem, 3vw, 4rem);
        z-index: 10;
        display: flex;
        align-items: flex-end;
        gap: clamp(1.5rem, 2vw, 3rem);
    }

    /* Override the global .arcana-back-btn positioning so it flows inline */
    .arcana-back-btn--inline {
        position: static;
        display: flex;
        align-items: center;
        gap: 0;
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
        transform: rotate(2deg);
        transition: transform 120ms ease;
    }
    .arcana-back-btn--inline:hover {
        transform: rotate(2deg) scale(1.06);
    }
    .arcana-back-btn--inline :global(.p5-prompt-word) {
        margin-left: -1rem;
    }

    .arcana-nav-hint-group {
        display: flex;
        align-items: center;
        gap: clamp(0.6rem, 1vw, 1.5rem);
    }

    .arcana-nav-hint-btn {
        display: flex;
        align-items: center;
        gap: 0;
        background: none;
        border: none;
        cursor: pointer;
        padding: 0;
        transform: rotate(-1deg);
        transition: transform 120ms ease;
    }
    .arcana-nav-hint-btn:hover {
        transform: rotate(-1deg) scale(1.06);
    }
    .arcana-nav-hint-btn :global(.p5-prompt-word) {
        margin-left: -1rem;
    }

    /* ── Skill detail layout ── */
    .arcana-skill-detail {
        flex: 1;
        display: grid;
        grid-template-columns: 1fr 2fr;
        gap: clamp(1.5rem, 2vw, 3rem);
        overflow: hidden;
        height: 100%;
        padding: clamp(1.5rem, 2.5vh, 4rem) clamp(2rem, 3vw, 5rem)
            clamp(6rem, 10vh, 10rem);
        box-sizing: border-box;
    }

    .arcana-skill-detail-left {
        display: flex;
        flex-direction: column;
        align-items: center;
        overflow-y: auto;
        padding: clamp(0.5rem, 0.8vw, 1.2rem) clamp(1rem, 2vw, 3rem) 0;
    }

    .arcana-skill-image-card {
        line-height: 0;
    }

    .arcana-skill-description {
        margin: 2rem 0 0 0;
        width: 40rem;
        font-size: clamp(1.5rem, 1.4vw, 2.3rem);
        color: rgba(255, 255, 255, 0.55);
        line-height: 1.6;
    }

    .arcana-skill-detail-right {
        overflow-y: auto;
        padding: clamp(0.5rem, 0.8vw, 1.2rem) clamp(2rem, 4vw, 8rem) 0
            clamp(0.3rem, 0.5vw, 0.8rem);
    }

    .arcana-skill-detail-header {
        display: flex;
        align-items: center;
        gap: clamp(0.7rem, 1.2vw, 1.8rem);
        margin-bottom: clamp(0.6rem, 1vw, 1.5rem);
        font-size: clamp(2.16rem, 2.43vw, 3.78rem);
        flex-wrap: wrap;
        --arcana-gold: #ffffff;
    }

    .arcana-skill-level-badge {
        display: inline-flex;
        align-items: center;
        white-space: nowrap;
        gap: -0.05em;
    }

    .arcana-skill-lv-frag {
        display: inline-block;
        background: var(--arcana-gold, #f5a623);
        color: var(--arcana-black, #000);
        font-family: "p5hatty", "Orbitron", Arial, sans-serif;
        font-weight: 800;
        font-size: 1em;
        line-height: 1;
        padding: 0.06em 0.08em 0.12em;
        transform-origin: center center;
        box-shadow: 0.04em 0.06em 0 rgba(0, 0, 0, 0.35);
    }

    .arcana-skill-lv-frag.arcana-skill-lv-inv {
        background: var(--arcana-black, #000);
        color: var(--arcana-gold, #f5a623);
        box-shadow:
            0 0 0 0.07em var(--arcana-gold, #f5a623),
            0.04em 0.06em 0 rgba(0, 0, 0, 0.35);
        margin-left: -0.03em;
    }

</style>
