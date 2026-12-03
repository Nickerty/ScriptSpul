<script setup lang="ts">
withDefaults(defineProps<{ disabled?: boolean; active?: boolean }>(), {
    disabled: false,
    active: false,
});

const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
    <button
        type="button"
        class="glow-button"
        :class="{ active }"
        :disabled="disabled"
        @click="emit('click', $event)"
    >
        <slot />
    </button>
</template>

<style scoped>
.glow-button {
    padding: 10px 18px;
    font: inherit;
    color: var(--text);
    background: var(--surface-strong);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    box-shadow: var(--glow-purple);
    cursor: pointer;
    transition:
        transform 0.1s ease,
        box-shadow 0.2s ease,
        border-color 0.2s ease,
        color 0.2s ease;
}

.glow-button:hover:not(:disabled) {
    border-color: var(--neon-purple);
}

.glow-button:active:not(:disabled) {
    transform: scale(0.95);
    box-shadow: var(--shadow-soft);
}

.glow-button.active {
    color: var(--neon-pink);
    border-color: var(--neon-pink);
    box-shadow: var(--glow-pink);
}

.glow-button:disabled {
    color: var(--text-disabled);
    background: var(--surface);
    box-shadow: none;
    cursor: not-allowed;
}

.glow-button:focus-visible {
    outline: 2px solid var(--neon-blue);
    outline-offset: 2px;
}
</style>
