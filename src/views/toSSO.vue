<template>
  <div class="sso-page">
    <div class="sso-card">
      <template v-if="needsMockLogin">
        <div class="sso-badge is-info">i</div>
        <h1>演示账户已退出</h1>
        <p>点击下方按钮，使用内置演示管理员重新进入管理面板。</p>
        <div class="sso-actions">
          <el-button type="primary" @click="mockLogin">使用演示账户登录</el-button>
        </div>
      </template>
      <template v-else-if="status === 'loading'">
        <div class="sso-spinner"></div>
        <h1>{{ USE_MOCK ? '正在进入演示面板' : '正在跳转至登录页' }}</h1>
        <p>{{ USE_MOCK ? 'Mock 模式下会自动使用演示管理员账户登录。' : '正在获取登录凭证，请稍候…' }}</p>
      </template>
      <template v-else>
        <div class="sso-badge">!</div>
        <h1>登录跳转失败</h1>
        <p class="sso-error">{{ errorMessage }}</p>
        <div class="sso-actions">
          <el-button @click="goHome">返回面板</el-button>
          <el-button type="primary" @click="retry">重新尝试</el-button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api_get_sid } from '@api/login'
import {
  ensureAccessToken,
  getAccessToken,
  setMockSession,
  USE_MOCK,
} from '@api/_service'
import { useSessionStore } from '@stores/session'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()

const status = ref<'loading' | 'error'>('loading')
const errorMessage = ref('')
const needsMockLogin = ref(false)
let running = false

function resolveRedirect() {
  const stored = sessionStorage.getItem('fcw_template_panel_embed_redirect')
  sessionStorage.removeItem('fcw_template_panel_embed_redirect')
  const queryTarget = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  return stored || queryTarget || '/'
}

async function startRedirect() {
  if (running) return
  running = true
  status.value = 'loading'
  errorMessage.value = ''

  try {
    if (USE_MOCK) {
      if (!getAccessToken()) {
        needsMockLogin.value = true
        running = false
        return
      }
      await session.bootstrap(true)
      await router.replace(resolveRedirect())
      return
    }

    const token = await ensureAccessToken()
    if (token) {
      await session.bootstrap(true)
      await router.replace(resolveRedirect())
      return
    }

    const ssoUrl = import.meta.env.VITE_SSO_BASE_URL
    if (!ssoUrl) {
      throw new Error(
        '未配置 VITE_SSO_BASE_URL。请在项目根目录的 .env 中填写 SSO 前端地址后重启开发服务器。',
      )
    }

    const res = await api_get_sid()
    if (!res || typeof res === 'boolean') {
      throw new Error('获取登录凭证失败，请检查后端服务是否已启动。')
    }

    const sid = (res as { data?: { sid?: string }; sid?: string })?.data?.sid
      ?? (res as { sid?: string })?.sid
    if (!sid) {
      throw new Error('登录凭证响应格式异常，请检查 VITE_API_BASE_URL 配置。')
    }

    const isRegister = route.path.includes('register') || route.query.type === 'register'
    const targetPath = isRegister ? '/register' : '/login'
    const baseUrl = ssoUrl.replace(/\/+$/, '')
    window.location.replace(
      `${baseUrl}${targetPath}?sid=${encodeURIComponent(String(sid))}`,
    )
  } catch (error) {
    status.value = 'error'
    errorMessage.value =
      error instanceof Error ? error.message : '登录服务暂时不可用，请稍后重试。'
    running = false
  }
}

async function mockLogin() {
  needsMockLogin.value = false
  status.value = 'loading'
  setMockSession(true)
  await session.bootstrap(true)
  await router.replace(resolveRedirect())
}

function retry() {
  running = false
  needsMockLogin.value = false
  startRedirect()
}

function goHome() {
  router.replace('/')
}

onMounted(startRedirect)
</script>

<style scoped>
.sso-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: var(--paper);
}
.sso-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(420px, 100%);
  padding: 40px 32px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  box-shadow: 0 24px 60px -36px rgba(0, 20, 40, 0.3);
  text-align: center;
}
.sso-card h1 {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 10px;
}
.sso-card p {
  font-size: 0.9rem;
  color: var(--ink-2);
  line-height: 1.7;
}
.sso-spinner {
  width: 34px;
  height: 34px;
  margin-bottom: 18px;
  border: 3px solid var(--accent-soft);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: sso-spin 0.8s linear infinite;
}
.sso-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-bottom: 16px;
  border-radius: 50%;
  color: var(--el-color-danger);
  background: var(--el-color-danger-light-9);
  font-size: 1.4rem;
  font-weight: 700;
}
.sso-badge.is-info {
  color: var(--accent);
  background: var(--accent-soft);
  font-style: italic;
}
.sso-error {
  margin-top: 4px;
}
.sso-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}
@keyframes sso-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>