<script setup lang="ts">
import { ref } from 'vue';
import CatPicture from './components/CatPicture.vue';
import GlowButton from './components/GlowButton.vue';
import PetsCounter from './components/PetsCounter.vue';
import SaveErrorMessage from './components/SaveErrorMessage.vue';
import Shop from './components/Shop.vue';
import TabBar from './components/TabBar.vue';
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
    autoPetterPrices,
    otherUpgradePrices,
    nextPetsPerClick,
    nextTtMultiplier,
} = useGameState();

type SideTab = 'Upgrades' | 'Shop';
const SIDE_TABS: readonly SideTab[] = ['Upgrades', 'Shop'];

/** Which tab the right column shows. UI state, not game state: not saved, opens on Upgrades every time. */
const activeTab = ref<SideTab>('Upgrades');
</script>

<template>
    <SaveErrorMessage v-if="loadFailed" @close="dismissLoadError" />
    <div class="layout">
        <main class="game-column">
            <h1 class="title">Cat Petter</h1>
            <PetsCounter :pets="state.pets" :pets-per-second="petsPerSecond" />
            <CatPicture @pet="pet" />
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
                v-else
                :pets="state.pets"
                :auto-petter-prices="autoPetterPrices"
                :other-upgrade-prices="otherUpgradePrices"
                :next-pets-per-click="nextPetsPerClick"
                :next-tt-multiplier="nextTtMultiplier"
                @buy-auto-petter="buyAutoPetter"
                @buy-other-upgrade="buyOtherUpgrade"
            />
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
</style>
