<template>
  <div
    class="app-container"
    :class="{ 'is-admin': isAdminLayout, 'is-embedded': isEmbedded }"
  >
    <main class="app-content">
      <router-view />
    </main>
    <footerModule v-if="!isEmbedded" />
  </div>
</template>

<script setup lang="ts">
import footerModule from '@/components/footerModule.vue'

const route = useRoute()

const isAdminLayout = computed(() => route.meta.layout === 'admin')
const isEmbedded = computed(
  () => window.self !== window.top || route.query.embed === '1',
)
</script>

<style>
@font-face {
  font-family: 'CustomFont';
  src: url('@assets/AlibabaPuHuiTi-3-55-Regular.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

:root {
  --ink: #1a1a1a;
  --ink-2: #6b6b6b;
  --ink-3: #a0a0a0;
  --paper: #ffffff;
  --paper-trans: rgba(255, 255, 255, 0.92);
  --line: #e5e5e5;
  --accent: #0071e3;
  --accent-deep: #0a5fd0;
  --accent-soft: #e8f1fc;
  --radius: 24px;
  --radius-control: 12px;
  --max: 1290px;
}

html.dark {
  --ink: #f5f5f7;
  --ink-2: #a1a1a6;
  --ink-3: #7c7c80;
  --paper: #141416;
  --paper-trans: rgba(18, 18, 20, 0.9);
  --line: #2a2a2c;
  --accent: #4a9dff;
  --accent-deep: #0a84ff;
  --accent-soft: #17233a;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: 'CustomFont', 'Inter', -apple-system, BlinkMacSystemFont,
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  background: var(--paper);
  color: var(--ink);
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

a {
  color: inherit;
  text-decoration: none;
}

::selection {
  background: rgba(0, 113, 227, 0.16);
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  margin: 0 auto;
}

.app-content {
  flex: 1 1 auto;
  width: 100%;
}

/* 后台布局下，页脚与内容区对齐（让出左侧栏宽度） */
.app-container.is-admin > footer {
  margin-left: 264px;
}
.app-container.is-embedded > footer {
  display: none;
}

@media (max-width: 900px) {
  .app-container.is-admin > footer {
    margin-left: 0;
  }
}
</style>