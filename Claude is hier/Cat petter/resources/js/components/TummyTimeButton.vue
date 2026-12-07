<script setup lang="ts">
// The Tummy Time button: Ziggy's head, popping up at a random spot in the left column.
// useGameState decides when it's shown; this only shows it and reports the click.
const emit = defineEmits<{ start: [] }>();

// Picked once per appearance: App.vue shows this with v-if, so each appearance is a new component.
// 0 = left/top edge, 1 = right/bottom edge; the CSS keeps the whole head inside the column.
const spot = { '--x': Math.random(), '--y': Math.random() };
</script>

<template>
    <button type="button" class="tt-button" :style="spot" aria-label="Start Tummy Time" @click="emit('start')">
        <img class="head" src="/images/ziggy-head.png" alt="Ziggy" draggable="false" />
    </button>
</template>

<style scoped>
.tt-button {
    --size: 130px;
    position: absolute;
    left: calc((100% - var(--size)) * var(--x));
    top: calc((100% - var(--size)) * var(--y));
    z-index: 5;
    width: var(--size);
    height: var(--size);
    padding: 0;
    background: none;
    border: 2px solid var(--neon-pink);
    border-radius: 50%;
    cursor: pointer;
    animation: pop-in 0.35s ease-out;
    transition: transform 0.1s ease;
}

.tt-button:active {
    transform: scale(0.95);
}

.tt-button:focus-visible {
    outline: 2px solid var(--neon-blue);
    outline-offset: 4px;
}

/* The pulsing glow: a ring with the shared pink glow that gently swells and fades */
.tt-button::after {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 50%;
    box-shadow: var(--glow-pink);
    pointer-events: none;
    animation: pulse 1.6s ease-in-out infinite;
}

.head {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    user-select: none;
}

@keyframes pulse {
    0%,
    100% {
        opacity: 0.45;
        transform: scale(1);
    }
    50% {
        opacity: 1;
        transform: scale(1.08);
    }
}

@keyframes pop-in {
    from {
        transform: scale(0.4);
        opacity: 0;
    }
    to {
        transform: scale(1);
        opacity: 1;
    }
}
</style>
