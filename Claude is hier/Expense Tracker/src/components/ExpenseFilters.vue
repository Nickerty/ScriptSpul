<script setup lang="ts">
import { Category, type FilterOptions } from '@/types/expense'

defineProps<{
  filters: FilterOptions
}>()

const categories = Object.values(Category)
</script>

<template>
  <div class="expense-filters">
    <div class="field">
      <label for="filter-category">Category</label>
      <select id="filter-category" v-model="filters.category">
        <option value="All">All</option>
        <option v-for="category in categories" :key="category" :value="category">
          {{ category }}
        </option>
      </select>
    </div>

    <div class="field">
      <label for="filter-sort-field">Sort by</label>
      <select id="filter-sort-field" v-model="filters.sortField">
        <option value="date">Date</option>
        <option value="amount">Amount</option>
      </select>
    </div>

    <div class="field">
      <label for="filter-sort-order">Order</label>
      <select id="filter-sort-order" v-model="filters.sortOrder">
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.expense-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>
