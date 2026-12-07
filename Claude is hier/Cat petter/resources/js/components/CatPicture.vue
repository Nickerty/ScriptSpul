<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { CAT_PICTURES, ZIGGY_TUMMY_PICTURE } from '../catPictures';
import { TT_DURATION_SECONDS } from '../gameData';

// Shows a cat, switches to another one every random 30–80 seconds on its own timer, and reports clicks.
// Each switch is a slow fade: the new cat fades in over the old one while the frame glides to its shape.
// During Tummy Time it shows Ziggy's tummy instead and the rotation pauses until TT ends.
const props = defineProps<{ isTummyTime: boolean }>();
const emit = defineEmits<{ pet: [] }>();

const MIN_DELAY_MS = 30_000;
const MAX_DELAY_MS = 80_000;

/** How long a normal fade between cats takes. */
const FADE_MS = 5_000;

/** Fading to Ziggy and back is quicker, so his tummy is on screen for (almost) all of Tummy Time. */
const TT_FADE_MS = 1_000;

/** How long the current fade takes. Used by both the Transition and the CSS, so they always match. */
const fadeMs = ref(FADE_MS);

/** A random cat index, never `except` (so the same cat never shows twice in a row). */
function randomIndexExcept(except: number): number {
    const index = Math.floor(Math.random() * (CAT_PICTURES.length - 1));
    return index >= except ? index + 1 : index;
}

/** Loads a picture in the background, so it's ready (and its shape known) the moment it's shown. */
function preload(path: string): HTMLImageElement {
    const img = new Image();
    img.src = path;
    return img;
}

const currentIndex = ref(Math.floor(Math.random() * CAT_PICTURES.length));
const src = computed(() => (props.isTummyTime ? ZIGGY_TUMMY_PICTURE : CAT_PICTURES[currentIndex.value]));
let nextIndex = randomIndexExcept(currentIndex.value);
let nextImage: HTMLImageElement | null = null;
let ziggyImage: HTMLImageElement | null = null;

/** Width ÷ height of the shown picture, so the frame takes the cat's own shape. */
const aspectRatio = ref(1);

/** Off until the first cat has loaded, so the frame doesn't glide from a square on page load. */
const animateShape = ref(false);

/** Fallback: read the shape when a picture finishes loading (always used for the very first cat). */
function onPictureLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.getAttribute('src') !== src.value) return; // ignore the cat that's fading out
    aspectRatio.value = img.naturalWidth / img.naturalHeight;
    if (!animateShape.value) requestAnimationFrame(() => (animateShape.value = true));
}

let timer: number | undefined;

/** Waits a random 30–80 seconds, then shows the next cat. */
function scheduleNext(): void {
    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    timer = window.setTimeout(() => showNext(), delay);
}

/** Takes the frame's shape from a preloaded picture, so it starts gliding as the fade starts. */
function takeShapeOf(img: HTMLImageElement | null): void {
    if (img && img.naturalWidth > 0) {
        aspectRatio.value = img.naturalWidth / img.naturalHeight;
    }
}

function showNext(fade = FADE_MS): void {
    fadeMs.value = fade;
    takeShapeOf(nextImage);
    currentIndex.value = nextIndex;

    nextIndex = randomIndexExcept(currentIndex.value);
    nextImage = preload(CAT_PICTURES[nextIndex]);
    scheduleNext();
}

// Tummy Time: pause on Ziggy's tummy, then continue with a new cat when it ends.
watch(
    () => props.isTummyTime,
    (isTummyTime) => {
        if (isTummyTime) {
            window.clearTimeout(timer);
            fadeMs.value = TT_FADE_MS;
            takeShapeOf(ziggyImage);
        } else {
            showNext(TT_FADE_MS);
        }
    },
);

onMounted(() => {
    nextImage = preload(CAT_PICTURES[nextIndex]);
    ziggyImage = preload(ZIGGY_TUMMY_PICTURE);
    scheduleNext();
});

// Stop the timer when this component is removed, so no invisible timer keeps running.
onUnmounted(() => window.clearTimeout(timer));
</script>

<template>
    <div class="cat-picture-wrapper">
        <button
            type="button"
            class="cat-picture"
            :class="{ 'animate-shape': animateShape, 'tummy-time': isTummyTime }"
            :style="{
                '--ratio': aspectRatio,
                '--fade-ms': `${fadeMs}ms`,
                '--tt-zoom-duration': `${TT_DURATION_SECONDS}s`,
            }"
            @click="emit('pet')"
        >
            <!-- Keyed on src: during a fade the old and the new cat both exist -->
            <Transition name="cat-fade" :duration="fadeMs">
                <!-- Ziggy keeps belly-zoom while fading out after TT, so he doesn't snap back to normal size -->
                <img
                    :key="src"
                    :src="src"
                    :class="{ 'belly-zoom': src === ZIGGY_TUMMY_PICTURE }"
                    alt="A cat to pet"
                    draggable="false"
                    @load="onPictureLoad"
                />
            </Transition>
        </button>
    </div>
</template>

<style scoped>
/* Registered as a real number, so the browser can animate the frame's shape smoothly */
@property --ratio {
    syntax: '<number>';
    inherits: false;
    initial-value: 1;
}

/* Takes all the space left in the column; the picture is as big as fits in it, in its own shape */
.cat-picture-wrapper {
    flex: 1;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    container-type: size;
}

.cat-picture {
    position: relative;
    /* Full width, unless that would make it taller than the space: then full height */
    width: min(100cqw, 100cqh * var(--ratio));
    height: calc(min(100cqw, 100cqh * var(--ratio)) / var(--ratio));
    padding: 0;
    overflow: hidden;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--glow-purple);
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
        transform 0.1s ease,
        box-shadow 0.25s ease,
        border-color 0.25s ease;
}

/* Once the first cat is shown, shape changes glide along with the fade */
.cat-picture.animate-shape {
    transition:
        transform 0.1s ease,
        box-shadow 0.25s ease,
        border-color 0.25s ease,
        --ratio var(--fade-ms) ease-in-out;
}

.cat-picture:hover {
    border-color: var(--neon-pink);
    box-shadow: var(--glow-pink);
}

/* Tummy Time: a pink frame with a slow pulsing glow, like Ziggy's head button */
.cat-picture.tummy-time {
    border-color: var(--neon-pink);
    animation: tt-pulse 1.6s ease-in-out infinite;
}

@keyframes tt-pulse {
    0%,
    100% {
        box-shadow: var(--glow-pink);
    }
    50% {
        box-shadow: var(--glow-pink-strong);
    }
}

/* Presses in slightly when clicked, as feedback for each pet */
.cat-picture:active {
    transform: scale(0.97);
}

.cat-picture:focus-visible {
    outline: 2px solid var(--neon-blue);
    outline-offset: 4px;
}

.cat-picture img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    pointer-events: none;
}

/* Tummy Time: a slow, steady zoom toward Ziggy's belly, lasting exactly as long as TT.
   The frame clips it (overflow: hidden), so the frame's size and shape never change. */
.cat-picture img.belly-zoom {
    transform-origin: 35% 45%;
    animation: belly-zoom var(--tt-zoom-duration) linear forwards;
}

@keyframes belly-zoom {
    from {
        transform: scale(1);
    }
    to {
        transform: scale(2);
    }
}

/* The new cat fades in on top; the old one stays fully visible underneath, so there's no dark dip */
.cat-fade-enter-active {
    z-index: 1;
    transition: opacity var(--fade-ms) ease-in-out;
}

.cat-fade-enter-from {
    opacity: 0;
}

.cat-fade-leave-active {
    z-index: 0;
}
</style>
