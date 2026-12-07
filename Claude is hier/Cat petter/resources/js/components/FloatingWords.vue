<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';

// Purely decorative: every random 5–10 seconds a phrase fades in and out at a random spot.
// It has its own timer and no game logic; it fills the area it's placed in (below the pets counter).
// During Tummy Time the phrase on screen vanishes at once and no new ones appear until TT ends.
const props = defineProps<{ isTummyTime: boolean }>();

const PHRASES: readonly string[] = [
    'Pet that cat!',
    'Make that kitty purr',
    'This bad boy can fit so many pets in it',
    'Cat that pet!',
    'The cat requires pets!',
    '*purring intensifies*',
    'The pettax must be collected!',
];

const MIN_DELAY_MS = 5_000;
const MAX_DELAY_MS = 10_000;

/** How long one phrase is on screen (fade in, stay, fade out). Shorter than MIN_DELAY_MS, so phrases never overlap. */
const PHRASE_MS = 4_000;

interface Phrase {
    /** New for every phrase, so each one is a fresh element with a fresh animation. */
    id: number;
    text: string;
    /** Where it starts and where it drifts to. 0 = left/top edge, 1 = right/bottom edge;
        the CSS keeps the whole phrase inside the area for every value in between. */
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

/** How far a phrase drifts while it's visible, as a share of the area (0.1 = 10%). */
const DRIFT = 0.1;

/** A random start between 0 and 1, chosen so that start + move also stays between 0 and 1. */
function randomStart(move: number): number {
    const min = Math.max(0, -move);
    const max = Math.min(1, 1 - move);
    return min + Math.random() * (max - min);
}

const current = ref<Phrase | null>(null);
let nextId = 0;
let lastIndex = -1;

/** A random phrase index, never the same as the last one. */
function randomIndex(): number {
    if (lastIndex < 0) return Math.floor(Math.random() * PHRASES.length);
    const index = Math.floor(Math.random() * (PHRASES.length - 1));
    return index >= lastIndex ? index + 1 : index;
}

let timer: number | undefined;

/** Waits a random 5–10 seconds, then shows the next phrase. */
function scheduleNext(): void {
    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    timer = window.setTimeout(showPhrase, delay);
}

function showPhrase(): void {
    lastIndex = randomIndex();

    // A new random direction for each phrase; the start spot adapts so the end spot fits too.
    const angle = Math.random() * 2 * Math.PI;
    const dx = Math.cos(angle) * DRIFT;
    const dy = Math.sin(angle) * DRIFT;
    const x0 = randomStart(dx);
    const y0 = randomStart(dy);

    current.value = { id: nextId++, text: PHRASES[lastIndex], x0, y0, x1: x0 + dx, y1: y0 + dy };
    scheduleNext();
}

// Tummy Time: remove the phrase on screen right away and pause; start again when it ends.
watch(
    () => props.isTummyTime,
    (isTummyTime) => {
        if (isTummyTime) {
            window.clearTimeout(timer);
            current.value = null;
        } else {
            scheduleNext();
        }
    },
);

onMounted(() => {
    if (!props.isTummyTime) scheduleNext();
});

// Stop the timer when this component is removed, so no invisible timer keeps running.
onUnmounted(() => window.clearTimeout(timer));
</script>

<template>
    <div class="floating-words" aria-hidden="true">
        <!-- Removed once its animations end (fade and drift end together, so this fires twice: harmless) -->
        <p
            v-if="current"
            :key="current.id"
            class="phrase"
            :style="{
                '--x0': current.x0,
                '--y0': current.y0,
                '--x1': current.x1,
                '--y1': current.y1,
                '--phrase-ms': `${PHRASE_MS}ms`,
            }"
            @animationend="current = null"
        >
            {{ current.text }}
        </p>
    </div>
</template>

<style scoped>
/* Registered as real numbers, so the browser can glide the phrase's spot smoothly */
@property --drift-x {
    syntax: '<number>';
    inherits: false;
    initial-value: 0;
}

@property --drift-y {
    syntax: '<number>';
    inherits: false;
    initial-value: 0;
}

/* Covers the whole area it's placed in; clicks go straight through to the cat */
.floating-words {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    overflow: hidden;
}

/* Placed at a random spot, shifted back by its own size so it never sticks out of the area.
   The spot (--drift-x, --drift-y) itself drifts, so the phrase stays inside the area the whole way. */
.phrase {
    position: absolute;
    left: calc(var(--drift-x) * 100%);
    top: calc(var(--drift-y) * 100%);
    translate: calc(var(--drift-x) * -100%) calc(var(--drift-y) * -100%);
    margin: 0;
    padding: 8px 12px;
    white-space: nowrap;
    font-size: 1.6rem;
    font-weight: 600;
    color: var(--neon-purple);
    /* Dark edge first (drawn on top, right around the letters), purple glow behind it */
    text-shadow: var(--text-outline-dark), var(--text-glow-purple);
    animation:
        fade-in-out var(--phrase-ms) ease-in-out forwards,
        drift var(--phrase-ms) linear forwards;
}

/* A slow, steady drift from the start spot to the end spot */
@keyframes drift {
    from {
        --drift-x: var(--x0);
        --drift-y: var(--y0);
    }
    to {
        --drift-x: var(--x1);
        --drift-y: var(--y1);
    }
}

/* Fades in softly, stays a moment, fades out softly (the glow fades along with it) */
@keyframes fade-in-out {
    0% {
        opacity: 0;
    }
    25% {
        opacity: 1;
    }
    75% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}
</style>
