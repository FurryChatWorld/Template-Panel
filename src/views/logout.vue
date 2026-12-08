<template>
  <div class="logout-page">
    <div class="logout-card">
      <div class="logout-spinner"></div>
      <h1>正在退出登录</h1>
      <p>正在清理本地登录状态，请稍候…</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { api_logout } from '@api/login'
import { USE_MOCK } from '@api/_service'
import { useSessionStore } from '@stores/session'

const session = useSessionStore()

onMounted(async () => {
  if (!USE_MOCK) {
    await api_logout()
  }
  session.clear()
  ElMessage.success('已退出登录')

  setTimeout(() => {
    window.location.href = '/login'
  }, 900)
})
</script>

<style scoped>
.logout-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
}
.logout-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.logout-spinner {
  width: 34px;
  height: 34px;
  margin-bottom: 18px;
  border: 3px solid var(--accent-soft);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: logout-spin 0.8s linear infinite;
}
.logout-card h1 {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 8px;
}
.logout-card p {
  font-size: 0.9rem;
  color: var(--ink-2);
}
@keyframes logout-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>