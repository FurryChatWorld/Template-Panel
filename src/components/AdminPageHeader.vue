<template>
  <header class="admin-head">
    <div>
      <div class="admin-eyebrow">{{ eyebrow }}</div>
      <h1 class="admin-title">{{ title }}</h1>
      <p v-if="description" class="admin-desc">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="admin-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  eyebrow: string
  title: string
  description?: string
}>()
</script>