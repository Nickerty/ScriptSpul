<script setup lang="ts">
import GlowButton from './components/GlowButton.vue';
import { useGameState } from './composables/useGameState';

const { state, pet } = useGameState();
</script>

<template>
    <div class="layout">
        <main class="game-column">
            <h1 class="title">Cat petter</h1>
            <!-- placeholder pets display, replaced by PetsCounter in task 18 -->
            <p class="pets-total">{{ Math.floor(state.pets) }} pets</p>
            <!-- temporary pet button, replaced by CatPicture in task 21 -->
            <GlowButton @click="pet">Pet the cat</GlowButton>
        </main>
        <aside class="side-column">
            <!-- placeholder heading, replaced by the tab bar in task 23 -->
            <h2 class="side-heading">Upgrades &amp; Shop</h2>
        </aside>
    </div>
</template>

<style scoped>
.layout {
    display: grid;
    grid-template-columns: 1fr 440px;
    height: 100vh;
    overflow: hidden;
}

.game-column {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 32px;
    overflow: hidden;
}

.side-column {
    min-height: 0;
    overflow-y: auto;
    padding: 24px;
    background: var(--surface);
    border-left: 1px solid var(--border);
    box-shadow: var(--shadow-soft);
}

.title {
    margin: 0;
    color: var(--neon-pink);
}

.pets-total {
    margin: 16px 0 0;
    font-size: 1.5rem;
    color: var(--text);
}

.side-heading {
    margin: 0 0 16px;
    color: var(--neon-purple);
}
</style>
