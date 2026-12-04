<script setup lang="ts">
import { computed } from 'vue';
import { formatPets } from '../utils/formatNumber';

// One row in the Upgrades tab: something the player owns, how many (or which level), and what it gives in total.
// Only displays what it's given; the parent words the effect.
const props = defineProps<{ name: string; amount: number; kind: 'owned' | 'level'; effect: string }>();

const amountText = computed(() =>
    props.kind === 'owned' ? `×${formatPets(props.amount)}` : `Level ${formatPets(props.amount)}`,
);
</script>

<template>
    <article class="owned-upgrade">
        <div class="info">
            <h3 class="name">{{ name }}</h3>
            <p class="effect">{{ effect }}</p>
        </div>
        <p class="amount">{{ amountText }}</p>
    </article>
</template>

<style scoped>
/* Same card as ShopItem, so both tabs feel like one design. The amount stays top-right when a name wraps. */
.owned-upgrade {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    padding: 16px 18px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    font-variant-numeric: tabular-nums;
}

.info {
    min-width: 0;
}

.name {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.4;
    font-weight: 600;
    color: var(--text);
}

.effect {
    margin: 4px 0 0;
    font-size: 0.9rem;
    line-height: 1.4;
    color: var(--text-muted);
}

.amount {
    margin: 0;
    flex-shrink: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
    white-space: nowrap;
}
</style>
