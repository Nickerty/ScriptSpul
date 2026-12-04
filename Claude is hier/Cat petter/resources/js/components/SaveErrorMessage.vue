<script setup lang="ts">
import GlowButton from './GlowButton.vue';

// Shows the save-error message and reports when the player closes it. App.vue decides when it's shown.
const emit = defineEmits<{ close: [] }>();
</script>

<template>
    <div class="save-error" role="alert">
        <p class="text">Loading of save failed, starting a fresh session</p>
        <GlowButton @click="emit('close')">Close</GlowButton>
    </div>
</template>

<style scoped>
.save-error {
    position: fixed;
    top: 16px;
    left: 50%;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 10px 12px 10px 22px;
    transform: translateX(-50%);
    background: var(--surface-strong);
    border: 1px solid var(--neon-pink);
    border-radius: var(--radius-md);
    box-shadow: var(--glow-pink);
    backdrop-filter: blur(8px);
}

.text {
    margin: 0;
    color: var(--text);
    white-space: nowrap;
}
</style>
