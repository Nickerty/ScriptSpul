<script setup lang="ts">
import { computed } from 'vue';
import { formatPets } from '../utils/formatNumber';

// Shows that Tummy Time is running: the current multiplier and the seconds left. Display only.
const props = defineProps<{ multiplier: number; secondsLeft: number }>();

const secondsText = computed(() => `${props.secondsLeft} ${props.secondsLeft === 1 ? 'second' : 'seconds'} left`);
</script>

<template>
    <div class="tt-banner" role="status">
        <p class="title">TUMMY TIME (clicks earn x{{ formatPets(multiplier) }} pets)</p>
        <p class="countdown">{{ secondsText }}</p>
    </div>
</template>

<style scoped>
/* A glowing pill at the bottom of the left column, over the bottom edge of the cat picture.
   Solid dark background, so the text stays readable over Ziggy's white fur. */
.tt-banner {
    position: absolute;
    bottom: 28px;
    left: 50%;
    z-index: 4;
    padding: 12px 28px;
    transform: translateX(-50%);
    text-align: center;
    white-space: nowrap;
    background: var(--bg-navy);
    border: 1px solid var(--neon-pink);
    border-radius: var(--radius-round);
    box-shadow: var(--glow-pink);
    pointer-events: none;
}

.tt-banner p {
    margin: 0;
}

.title {
    font-size: 1.3rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
}

.countdown {
    font-size: 1rem;
    color: var(--text);
    font-variant-numeric: tabular-nums;
}
</style>
