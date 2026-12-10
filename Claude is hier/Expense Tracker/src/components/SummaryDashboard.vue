<script setup lang="ts">
import type { CategoryTotals } from '@/composables/useExpenseSummary'
import { Category } from '@/types/expense'
import { formatAmount } from '@/utils/format'

defineProps<{
  total: number
  categoryTotals: CategoryTotals
}>()

const categories = Object.values(Category)
</script>

<template>
  <div class="summary">
    <p class="total">
      <span class="label">Total</span>
      <span class="value">{{ formatAmount(total) }}</span>
    </p>

    <dl class="categories">
      <div v-for="category in categories" :key="category" class="category">
        <dt>{{ category }}</dt>
        <dd>{{ formatAmount(categoryTotals[category]) }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.summary {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.total {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 0.75rem;
  margin: 0;
}

.total .label {
  font-weight: 600;
}

.total .value {
  overflow-wrap: anywhere;
  font-size: 1.75rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.categories {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.75rem;
  margin: 0;
}

.category {
  padding: 0.5rem 0.75rem;
  background: var(--color-surface-muted);
  border-radius: 6px;
}

dt {
  color: var(--color-muted);
  font-size: 0.875rem;
}

dd {
  margin: 0;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
