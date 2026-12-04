<script setup lang="ts" generic="Tab extends string">
import GlowButton from './GlowButton.vue';

// A row of tabs: highlights the active one and reports which tab was clicked. Knows nothing about the contents.
defineProps<{ tabs: readonly Tab[]; active: Tab }>();

const emit = defineEmits<{ select: [tab: Tab] }>();
</script>

<template>
    <nav class="tab-bar">
        <GlowButton
            v-for="tab in tabs"
            :key="tab"
            class="tab"
            :active="tab === active"
            @click="emit('select', tab)"
        >
            {{ tab }}
        </GlowButton>
    </nav>
</template>

<style scoped>
/* Retro folder tabs: side by side in equal widths, all standing on one glowing line */
.tab-bar {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 1fr;
    align-items: end;
    gap: 8px;
    padding: 0 10px;
    border-bottom: 2px solid var(--neon-pink);
    box-shadow: 0 6px 10px -8px var(--neon-pink);
}

/* Inactive tabs: lower and darker, as if tucked behind the active one */
.tab-bar .tab {
    width: 100%;
    margin-bottom: -2px; /* sit on top of the line */
    padding: 9px 18px 8px;
    font-size: 1.05rem;
    font-weight: 600;
    letter-spacing: 0.03em;
    color: var(--text-muted);
    background: var(--surface);
    border: 2px solid var(--border);
    border-bottom-color: var(--neon-pink);
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    box-shadow: none;
}

.tab-bar .tab:hover:not(.active) {
    color: var(--text);
    border-color: var(--neon-purple);
    border-bottom-color: var(--neon-pink);
}

/* Active tab: taller and open at the bottom, so it flows into the content below */
.tab-bar .tab.active {
    padding-top: 14px;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
    background: var(--surface-strong);
    border-color: var(--neon-pink);
    border-bottom-color: transparent;
    box-shadow: 0 -4px 14px -6px var(--neon-pink);
}

/* Folder tabs don't shrink when clicked */
.tab-bar .tab:active {
    transform: none;
}
</style>
