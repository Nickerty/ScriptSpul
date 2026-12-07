<script setup lang="ts">
import GlowButton from './GlowButton.vue';

// A reusable "are you sure?" box over a dimmed screen. Only reports Yes or No; whoever uses it
// decides when it's shown (with v-if) and what happens next.
defineProps<{ message: string }>();

const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
    <!-- Moved to <body> so it covers the whole screen, not just the scrolling right column -->
    <Teleport to="body">
        <div class="backdrop">
            <div class="box" role="dialog" aria-modal="true">
                <p class="message">{{ message }}</p>
                <div class="buttons">
                    <GlowButton @click="emit('confirm')">Yes</GlowButton>
                    <GlowButton @click="emit('cancel')">No</GlowButton>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style scoped>
.backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--backdrop);
    backdrop-filter: blur(4px);
}

/* Same look as the save-error message */
.box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    max-width: 420px;
    padding: 28px 32px;
    text-align: center;
    background: var(--surface-strong);
    border: 1px solid var(--neon-pink);
    border-radius: var(--radius-lg);
    box-shadow: var(--glow-pink);
}

.message {
    margin: 0;
    color: var(--text);
    font-size: 1.1rem;
}

/* Wide enough apart that the buttons' glows don't overlap */
.buttons {
    display: flex;
    gap: 20px;
}
</style>
