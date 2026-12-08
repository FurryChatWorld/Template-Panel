<template>
  <el-card shadow="never" class="admin-stat-card stat-card" :class="`is-${tone}`">
    <div class="stat-card__head">
      <span class="admin-stat-card__label">{{ label }}</span>
      <span v-if="icon" class="stat-card__icon">
        <el-icon><component :is="icon" /></el-icon>
      </span>
    </div>
    <div class="admin-stat-card__value">
      {{ value }}<span v-if="suffix" class="admin-stat-card__suffix">{{ suffix }}</span>
    </div>
    <div class="admin-stat-card__note">
      <slot name="note">{{ note }}</slot>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

withDefaults(
  defineProps<{
    label: string
    value: number | string
    suffix?: string
    note?: string
    icon?: Component
    tone?: 'blue' | 'green' | 'orange' | 'red' | 'purple'
  }>(),
  {
    suffix: '',
    note: '',
    tone: 'blue',
  },
)
</script>

<style scoped>
.stat-card {
  position: relative;
  overflow: hidden;
}
.stat-card::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 4px;
  background: var(--accent);
}
.stat-card.is-green::after {
  background: #2f9e44;
}
.stat-card.is-orange::after {
  background: #f08c00;
}
.stat-card.is-red::after {
  background: #e03131;
}
.stat-card.is-purple::after {
  background: #7048e8;
}
.stat-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.stat-card__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  font-size: 18px;
  color: var(--accent);
  background: var(--accent-soft);
}
.stat-card.is-green .stat-card__icon {
  color: #2f9e44;
  background: rgba(47, 158, 68, 0.1);
}
.stat-card.is-orange .stat-card__icon {
  color: #f08c00;
  background: rgba(240, 140, 0, 0.12);
}
.stat-card.is-red .stat-card__icon {
  color: #e03131;
  background: rgba(224, 49, 49, 0.1);
}
.stat-card.is-purple .stat-card__icon {
  color: #7048e8;
  background: rgba(112, 72, 232, 0.1);
}
</style>