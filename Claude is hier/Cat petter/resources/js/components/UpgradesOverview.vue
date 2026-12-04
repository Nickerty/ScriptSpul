<script setup lang="ts">
import { computed } from 'vue';
import { AUTO_PETTERS, OTHER_UPGRADES } from '../gameData';
import type { AutoPetterUpgrades, OtherUpgrades } from '../types';
import { formatPets, formatPetsPerSecond } from '../utils/formatNumber';
import OwnedUpgrade from './OwnedUpgrade.vue';

// The Upgrades tab: only what the player owns. Petting power on top (Stronger pets, then Tummy Time
// multiplier), auto-petters below, sorted by how many pets per second each group earns.
const props = defineProps<{
    autoPetters: Readonly<Record<AutoPetterUpgrades, number>>;
    otherUpgrades: Readonly<Record<OtherUpgrades, number>>;
    petsPerSecondByTier: Record<AutoPetterUpgrades, number>;
    petsPerClick: number;
    ttMultiplier: number;
}>();

type OwnedRow = { id: string; name: string; amount: number; effect: string };

/** Fixed order: Stronger pets first, then Tummy Time multiplier. Only upgrades with level 1 or higher. */
const pettingPowerRows = computed<OwnedRow[]>(() => {
    const rows: OwnedRow[] = [
        {
            id: 'stronger-pets',
            name: OTHER_UPGRADES['stronger-pets'].name,
            amount: props.otherUpgrades['stronger-pets'],
            effect: `Pets per click: ${formatPets(props.petsPerClick)}`,
        },
        {
            id: 'tt-multiplier',
            name: OTHER_UPGRADES['tt-multiplier'].name,
            amount: props.otherUpgrades['tt-multiplier'],
            effect: `Multiplier: x${formatPets(props.ttMultiplier)}`,
        },
    ];
    return rows.filter((row) => row.amount > 0);
});

/** Owned auto-petters, the group earning the most on top. On a tie, the cheaper tier first. */
const autoPetterRows = computed<OwnedRow[]>(() => {
    const ids = Object.keys(AUTO_PETTERS) as AutoPetterUpgrades[];
    return ids
        .filter((id) => props.autoPetters[id] > 0)
        .sort((a, b) => props.petsPerSecondByTier[b] - props.petsPerSecondByTier[a] || ids.indexOf(a) - ids.indexOf(b))
        .map((id) => ({
            id,
            name: AUTO_PETTERS[id].name,
            amount: props.autoPetters[id],
            effect: formatPetsPerSecond(props.petsPerSecondByTier[id]),
        }));
});

const ownsNothing = computed(() => pettingPowerRows.value.length === 0 && autoPetterRows.value.length === 0);
</script>

<template>
    <div class="upgrades-overview">
        <div v-if="ownsNothing" class="empty">
            <p class="empty-title">Nothing here yet</p>
            <p class="empty-hint">Pet some cats and visit the Shop!</p>
        </div>

        <section v-if="pettingPowerRows.length > 0" class="section">
            <h2 class="heading">Petting power</h2>
            <OwnedUpgrade
                v-for="row in pettingPowerRows"
                :key="row.id"
                :name="row.name"
                :amount="row.amount"
                kind="level"
                :effect="row.effect"
            />
        </section>

        <section v-if="autoPetterRows.length > 0" class="section">
            <h2 class="heading">Auto-petters</h2>
            <OwnedUpgrade
                v-for="row in autoPetterRows"
                :key="row.id"
                :name="row.name"
                :amount="row.amount"
                kind="owned"
                :effect="row.effect"
            />
        </section>
    </div>
</template>

<style scoped>
/* Same headings and spacing as the Shop, so both tabs feel like one design */
.upgrades-overview {
    display: flex;
    flex-direction: column;
    gap: 32px;
}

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

/* Empty state: just the centered message, styled like the section headings */
.empty {
    padding: 28px 20px;
    text-align: center;
}

.empty p {
    margin: 0;
}

.empty-title {
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--neon-purple);
    text-shadow: var(--text-glow-purple);
}

.empty .empty-hint {
    margin-top: 8px;
    color: var(--text-muted);
}
</style>
