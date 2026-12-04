<script setup lang="ts">
import { computed } from 'vue';
import { formatPets, formatPetsPerSecond } from '../utils/formatNumber';

// Only displays the pets total and pets per second; it never changes game state.
const props = defineProps<{ pets: number; petsPerSecond: number }>();

const petsText = computed(() => formatPets(props.pets));
const label = computed(() => (Math.floor(props.pets) === 1 ? 'pet' : 'pets'));
const perSecondText = computed(() => formatPetsPerSecond(props.petsPerSecond));
</script>

<template>
    <section class="pets-counter">
        <p class="total">{{ petsText }}</p>
        <p class="label">{{ label }}</p>
        <p class="per-second">{{ perSecondText }}</p>
    </section>
</template>

<style scoped>
.pets-counter {
    text-align: center;
    font-variant-numeric: tabular-nums;
}

.pets-counter p {
    margin: 0;
}

.total {
    font-size: 4.5rem;
    font-weight: 700;
    line-height: 1.1;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
}

.label {
    font-size: 1.35rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
}

.pets-counter .per-second {
    margin-top: 10px;
    font-size: 1.4rem;
    color: var(--neon-blue);
}
</style>
