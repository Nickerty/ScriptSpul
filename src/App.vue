<script setup lang="ts">
import { RouterLink } from 'vue-router';

</script>

<template>

<nav>
    <RouterLink :to="{ name: 'inventory-create' }">Voeg een spiksplinternieuw product toe</RouterLink>
    <RouterLink :to="{ name: 'inventory-overview' }">Het overzicht wacht op ons</RouterLink>
    <RouterLink :to="{ name: 'inventory-order' }">Scheiße man, is er wel genoeg van alles?</RouterLink>
</nav>

<RouterView></RouterView>

</template>

<style></style>
