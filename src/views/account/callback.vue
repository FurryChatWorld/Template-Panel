<template>
  <div class="callback-page">
    <Transition name="fade" mode="out-in">
      <div v-if="status === 'loading'" key="loading" class="state">
        <el-icon class="is-loading" :size="40"><Loading /></el-icon>
        <p class="text">验证登录状态…</p>
      </div>
      <div v-else-if="status === 'success'" key="success" class="state">
        <el-icon :size="40" color="#67c23a"><CircleCheckFilled /></el-icon>
        <p class="text">验证成功，正在返回面板</p>
      </div>
      <div v-else key="failed" class="state">
        <el-icon :size="40" color="#f56c6c"><CircleCloseFilled /></el-icon>
        <p class="text">验证失败，正在跳转登录页</p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CircleCheckFilled, CircleCloseFilled, Loading } from '@element-plus/icons-vue'
import { getAccessToken, setMockSession, USE_MOCK } from '@api/_service'
import { useSessionStore } from '@stores/session'

const router = useRouter()
const session = useSessionStore()
const status = ref<'loading' | 'success' | 'failed'>('loading')

function redirectHome() {
  const stored = sessionStorage.getItem('fcw_template_panel_embed_redirect')
  sessionStorage.removeItem('fcw_template_panel_embed_redirect')
  router.replace(stored || '/')
}

onMounted(async () => {
  if (!USE_MOCK && !getAccessToken()) {
    status.value = 'failed'
    setTimeout(() => router.replace('/login'), 1500)
    return
  }

  if (USE_MOCK) setMockSession(true)
  await session.bootstrap(true)
  status.value = 'success'
  setTimeout(redirectHome, 900)
})
</script>

<style scoped>
.callback-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
}
.state {
  text-align: center;
}
.text {
  margin-top: 16px;
  font-size: 15px;
  color: var(--ink-2);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>