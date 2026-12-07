<script setup lang="ts">
import { ref } from 'vue';
import ConfirmDialog from './ConfirmDialog.vue';
import GlowButton from './GlowButton.vue';

// The Options tab. Only reports what the player clicked; App.vue does the actual deleting.
const emit = defineEmits<{ deleteProgress: [] }>();

/** Whether the "Are you sure?" box is open. UI state, not game state: never saved. */
const isConfirmOpen = ref(false);

/** The player clicked Yes: close the box and pass the delete up to App.vue. */
function confirmDelete(): void {
    isConfirmOpen.value = false;
    emit('deleteProgress');
}
</script>

<template>
    <div class="options-panel">
        <GlowButton @click="isConfirmOpen = true">Delete all progress</GlowButton>
        <ConfirmDialog
            v-if="isConfirmOpen"
            message="Are you sure? This deletes all your pets and upgrades."
            @confirm="confirmDelete"
            @cancel="isConfirmOpen = false"
        />
    </div>
</template>

<style scoped>
/* Same column layout as the Shop and Upgrades tabs; the button keeps its own width, centered */
.options-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
}
</style>
