<script setup lang="ts">
import { AUTO_PETTERS, OTHER_UPGRADES } from '../gameData';
import type { AutoPetterUpgrades, OtherUpgrades } from '../types';
import { formatPets, formatPetsPerSecond } from '../utils/formatNumber';
import ShopItem from './ShopItem.vue';

// The Shop tab: petting power upgrades on top, auto-petters below. Shows what things cost and do,
// never how many you own, and passes every purchase up to App.vue.
defineProps<{
    pets: number;
    autoPetterPrices: Record<AutoPetterUpgrades, number>;
    otherUpgradePrices: Record<OtherUpgrades, number>;
    nextPetsPerClick: number;
    nextTtMultiplier: number;
}>();

const emit = defineEmits<{
    buyAutoPetter: [id: AutoPetterUpgrades];
    buyOtherUpgrade: [id: OtherUpgrades];
}>();

const AUTO_PETTER_IDS = Object.keys(AUTO_PETTERS) as AutoPetterUpgrades[];
</script>

<template>
    <div class="shop">
        <section class="section">
            <h2 class="heading">Petting power</h2>
            <ShopItem
                :name="OTHER_UPGRADES['stronger-pets'].name"
                :effect="`Pets per click: ${formatPets(nextPetsPerClick)}`"
                :price="otherUpgradePrices['stronger-pets']"
                :affordable="pets >= otherUpgradePrices['stronger-pets']"
                @buy="emit('buyOtherUpgrade', 'stronger-pets')"
            />
            <ShopItem
                :name="OTHER_UPGRADES['tt-multiplier'].name"
                :effect="`Multiplier: x${formatPets(nextTtMultiplier)}`"
                :price="otherUpgradePrices['tt-multiplier']"
                :affordable="pets >= otherUpgradePrices['tt-multiplier']"
                @buy="emit('buyOtherUpgrade', 'tt-multiplier')"
            />
        </section>

        <section class="section">
            <h2 class="heading">Auto-petters</h2>
            <ShopItem
                v-for="id in AUTO_PETTER_IDS"
                :key="id"
                :name="AUTO_PETTERS[id].name"
                :effect="formatPetsPerSecond(AUTO_PETTERS[id].petsPerSecond)"
                :price="autoPetterPrices[id]"
                :affordable="pets >= autoPetterPrices[id]"
                @buy="emit('buyAutoPetter', id)"
            />
        </section>
    </div>
</template>

<style scoped>
.shop {
    display: flex;
    flex-direction: column;
    gap: 32px;
}

/* 14px between rows keeps the Buy buttons' glows apart */
.section {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.heading {
    margin: 0 0 2px;
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--neon-purple);
    text-shadow: var(--text-glow-purple);
}
</style>
