<script setup lang="ts">
import { computed } from 'vue';
import { formatPets } from '../utils/formatNumber';
import GlowButton from './GlowButton.vue';

// One row in the shop: shows what it is, what it does and what it costs, and reports a click on Buy.
// It doesn't calculate prices or check pets itself; the parent passes that in.
const props = defineProps<{ name: string; effect: string; price: number; affordable: boolean }>();

const emit = defineEmits<{ buy: [] }>();

const priceText = computed(() => `${formatPets(props.price)} pets`);
</script>

<template>
    <article class="shop-item" :class="{ unaffordable: !affordable }">
        <div class="info">
            <h3 class="name">{{ name }}</h3>
            <p class="effect">{{ effect }}</p>
        </div>
        <div class="purchase">
            <p class="price">{{ priceText }}</p>
            <GlowButton :disabled="!affordable" @click="emit('buy')">Buy</GlowButton>
        </div>
    </article>
</template>

<style scoped>
/* Enough inner padding that the Buy button's glow stays inside the card.
   Price and Buy stay at the top-right, so a name that wraps onto two lines never moves the button. */
.shop-item {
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

/* Fills the row's full height: name at the top (level with the price), effect at the bottom (level with Buy) */
.info {
    min-width: 0;
    align-self: stretch;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

.name {
    margin: 0;
    font-size: 1.05rem;
    line-height: 1.4;
    font-weight: 600;
    color: var(--text);
}

.effect {
    margin: 2px 0 0;
    font-size: 0.9rem;
    line-height: 1.4;
    color: var(--text-muted);
}

.purchase {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
    flex-shrink: 0;
}

.price {
    margin: 0;
    font-weight: 600;
    color: var(--neon-pink);
    text-shadow: var(--text-glow-pink);
    white-space: nowrap;
}

/* Can't afford it yet: the price dims along with the greyed-out button */
.unaffordable .price {
    color: var(--text-disabled);
    text-shadow: none;
}
</style>
