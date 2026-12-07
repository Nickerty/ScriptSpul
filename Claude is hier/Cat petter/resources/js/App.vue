<script setup lang="ts">
import { ref } from 'vue';
import CatPicture from './components/CatPicture.vue';
import FloatingWords from './components/FloatingWords.vue';
import OptionsPanel from './components/OptionsPanel.vue';
import PetsCounter from './components/PetsCounter.vue';
import SaveErrorMessage from './components/SaveErrorMessage.vue';
import Shop from './components/Shop.vue';
import TabBar from './components/TabBar.vue';
import TummyTimeBanner from './components/TummyTimeBanner.vue';
import TummyTimeButton from './components/TummyTimeButton.vue';
import UpgradesOverview from './components/UpgradesOverview.vue';
import { useGameState } from './composables/useGameState';

const {
    state,
    loadFailed,
    dismissLoadError,
    pet,
    petsPerSecond,
    petsPerSecondByTier,
    petsPerClick,
    ttMultiplier,
    buyAutoPetter,
    buyOtherUpgrade,
    resetProgress,
    isTummyTime,
    isTtButtonVisible,
    ttSecondsLeft,
    startTummyTime,
    autoPetterPrices,
    otherUpgradePrices,
    nextPetsPerClick,
    nextTtMultiplier,
} = useGameState();

type SideTab = 'Upgrades' | 'Shop' | 'Options';
const SIDE_TABS: readonly SideTab[] = ['Upgrades', 'Shop', 'Options'];

/** Which tab the right column shows. UI state, not game state: not saved, opens on Upgrades every time. */
const activeTab = ref<SideTab>('Upgrades');
</script>

<template>
    <SaveErrorMessage v-if="loadFailed" @close="dismissLoadError" />
    <div class="layout">
        <main class="game-column" :class="{ 'tummy-time': isTummyTime }">
            <h1 class="title">Cat Petter</h1>
            <PetsCounter :pets="state.pets" :pets-per-second="petsPerSecond" />
            <TummyTimeButton v-if="isTtButtonVisible" @start="startTummyTime" />
            <!-- Everything below the pets counter: the floating words can only appear in here -->
            <div class="play-area">
                <CatPicture :is-tummy-time="isTummyTime" @pet="pet" />
                <FloatingWords :is-tummy-time="isTummyTime" />
            </div>
            <Transition name="fade">
                <TummyTimeBanner v-if="isTummyTime" :multiplier="ttMultiplier" :seconds-left="ttSecondsLeft" />
            </Transition>
        </main>
        <aside class="side-column">
            <div class="tab-bar-area">
                <TabBar :tabs="SIDE_TABS" :active="activeTab" @select="activeTab = $event" />
            </div>
            <UpgradesOverview
                v-if="activeTab === 'Upgrades'"
                :auto-petters="state.autoPetters"
                :other-upgrades="state.otherUpgrades"
                :pets-per-second-by-tier="petsPerSecondByTier"
                :pets-per-click="petsPerClick"
                :tt-multiplier="ttMultiplier"
            />
            <Shop
                v-else-if="activeTab === 'Shop'"
                :pets="state.pets"
                :auto-petter-prices="autoPetterPrices"
                :other-upgrade-prices="otherUpgradePrices"
                :next-pets-per-click="nextPetsPerClick"
                :next-tt-multiplier="nextTtMultiplier"
                @buy-auto-petter="buyAutoPetter"
                @buy-other-upgrade="buyOtherUpgrade"
            />
            <OptionsPanel v-else @delete-progress="resetProgress" />
        </aside>
    </div>
</template>

<style scoped>
.layout {
    display: grid;
    grid-template-columns: 1fr 440px;
    height: 100vh;
    overflow: hidden;
}

.game-column {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 20px 32px 16px;
    overflow: hidden;
    /* Own stacking layer, so the Tummy Time glow below can sit behind everything in this column */
    isolation: isolate;
}

/* Tummy Time glow: a pink haze from behind the picture, and pink edges along the left column.
   Always there but invisible, so it can fade in and out (gradients themselves can't be animated). */
.game-column::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: radial-gradient(ellipse 65% 60% at 50% 60%, var(--tt-haze), transparent);
    box-shadow: inset 0 0 120px var(--tt-edge-glow);
    opacity: 0;
    pointer-events: none;
    transition: opacity 1s ease;
}

.game-column.tummy-time::before {
    opacity: 1;
}

/* Takes all the space below the pets counter; the cat picture fills it, the floating words lie on top */
.play-area {
    position: relative;
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
}

.side-column {
    min-height: 0;
    overflow-y: auto;
    padding: 0 24px 24px;
    background: var(--surface);
    border-left: 1px solid var(--border);
    box-shadow: var(--shadow-soft);
}

/* Small in the top-left corner, out of the way, so the cat gets more room */
.title {
    position: absolute;
    top: 16px;
    left: 28px;
    margin: 0;
    font-size: 2.4rem;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
}

/* Stays at the top of the right column while its content scrolls underneath */
.tab-bar-area {
    position: sticky;
    top: 0;
    z-index: 1;
    margin: 0 -24px 20px;
    padding: 24px 24px 0;
    background: var(--surface);
    backdrop-filter: blur(14px);
}

/* The Tummy Time banner fades in and out gently instead of popping */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 1s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
