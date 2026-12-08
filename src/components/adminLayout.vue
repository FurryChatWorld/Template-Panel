<template>
  <div class="admin-shell" :class="{ 'is-embedded': embedded }">
    <aside class="admin-sidebar" :class="{ 'is-open': drawerOpen }">
      <a class="side-brand" href="/" @click.prevent="go('/')">
        <img :src="appConfig.logo" :alt="appConfig.name">
        <span class="side-brand-text">
          <span class="side-brand-name">{{ appConfig.name }}</span>
          <span class="side-brand-badge">{{ appConfig.badge }}</span>
        </span>
      </a>

      <nav class="side-nav">
        <a
          v-for="item in appConfig.nav"
          :key="item.path"
          class="side-link"
          :class="{ 'is-active': isActive(item.path) }"
          :href="item.path"
          :title="item.description"
          @click.prevent="go(item.path)"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </a>
      </nav>

      <div class="side-footer">
        <div class="side-theme">
          <span class="side-theme-label">
            <el-icon><Moon v-if="!isDark" /><Sunny v-else /></el-icon>
            {{ isDark ? '浅色模式' : '深色模式' }}
          </span>
          <el-switch :model-value="isDark" @change="toggleTheme" />
        </div>
        <el-button v-if="!loggedIn" type="primary" class="login-btn" @click="goLogin">
          登录账户
        </el-button>
        <el-dropdown v-else trigger="click" placement="top-start" class="account-dropdown">
          <button type="button" class="side-account">
            <el-avatar :size="34" :src="avatar || undefined">
              {{ displayName.charAt(0) }}
            </el-avatar>
            <span class="account-text">
              <span class="name">{{ displayName }}</span>
              <span class="sub">{{ mockMode ? 'Mock 演示账户' : '点击管理账户' }}</span>
            </span>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="go('/settings')">系统设置</el-dropdown-item>
              <el-dropdown-item divided @click="go('/logout')">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </aside>

    <div v-if="drawerOpen" class="admin-backdrop" @click="drawerOpen = false"></div>

    <div class="admin-main">
      <div class="mobile-bar">
        <button
          class="mobile-menu"
          :class="{ 'is-open': drawerOpen }"
          aria-label="菜单"
          @click="drawerOpen = !drawerOpen"
        >
          <span></span><span></span><span></span>
        </button>
        <span class="mobile-title">{{ currentTitle }}</span>
      </div>
      <div
        class="admin-content"
        :class="{ 'is-locked': contentLocked }"
        :inert="contentLocked ? true : undefined"
      >
        <router-view v-if="loggedIn" :key="route.fullPath" />
      </div>

      <div v-if="!loggedIn" class="lock-overlay">
        <div class="lock-card">
          <div class="lock-badge"><el-icon><Lock /></el-icon></div>
          <div class="lock-title">登录后查看</div>
          <p class="lock-desc">管理面板内容仅对已登录用户开放，请先登录账户后查看。</p>
          <el-button type="primary" size="large" @click="goLogin">前往登录</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { Lock, Moon, Sunny } from '@element-plus/icons-vue'
import { appConfig } from '@config/app'
import { useSessionStore } from '@stores/session'
import { useTheme } from '@utils/theme'
import { USE_MOCK } from '@api/_service'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const { loggedIn, displayName, avatar } = storeToRefs(session)

const mockMode = USE_MOCK
const embedded = computed(
  () => window.self !== window.top || route.query.embed === '1',
)

const { isDark, toggleTheme } = useTheme()

const drawerOpen = ref(false)

const currentTitle = computed(() =>
  typeof route.meta.title === 'string' ? route.meta.title : '',
)
const contentLocked = computed(() => !loggedIn.value)

const embedLoginAttemptKey = 'fcw_template_panel_embed_login_attempted'
const embedRedirectKey = 'fcw_template_panel_embed_redirect'

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

function go(path: string) {
  drawerOpen.value = false
  if (route.path !== path) router.push(path)
}

function goLogin() {
  sessionStorage.removeItem(embedLoginAttemptKey)
  sessionStorage.setItem(embedRedirectKey, route.fullPath)
  go('/login')
}

function tryEmbedLogin() {
  if (!embedded.value || loggedIn.value) return
  if (sessionStorage.getItem(embedLoginAttemptKey)) return
  sessionStorage.setItem(embedLoginAttemptKey, '1')
  sessionStorage.setItem(embedRedirectKey, route.fullPath)
  router.replace('/login')
}

function clearEmbedLoginState() {
  if (!embedded.value || !loggedIn.value) return
  sessionStorage.removeItem(embedLoginAttemptKey)
  sessionStorage.removeItem(embedRedirectKey)
}

async function refreshLoginState() {
  await session.refresh()
}

watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false
    refreshLoginState()
  },
)

onMounted(async () => {
  await session.bootstrap()
  clearEmbedLoginState()
  tryEmbedLogin()
  window.addEventListener('focus', refreshLoginState)
  document.addEventListener('visibilitychange', refreshLoginState)
})

onBeforeUnmount(() => {
  window.removeEventListener('focus', refreshLoginState)
  document.removeEventListener('visibilitychange', refreshLoginState)
})
</script>

<style scoped>
.admin-shell {
  min-height: 100vh;
}

/* ---------- 侧栏 ---------- */
.admin-sidebar {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 60;
  display: flex;
  flex-direction: column;
  width: 264px;
  padding: 20px 16px;
  overflow-y: auto;
  background: var(--paper);
  border-right: 1px solid var(--line);
  transform: translateX(-100%);
  transition: transform 0.25s ease;
}
.admin-sidebar.is-open {
  transform: none;
}
.side-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 24px;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.side-brand img {
  width: 26px;
  height: 26px;
}
.side-brand-text {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.side-brand-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.side-brand-badge {
  flex-shrink: 0;
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  color: var(--accent);
  background: var(--accent-soft);
}
.side-nav {
  flex: 1;
  display: grid;
  align-content: start;
  gap: 6px;
}

.side-link {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 14px;
  border-radius: var(--radius-control);
  color: var(--ink-2);
  font-size: 0.92rem;
  transition: background 0.2s, color 0.2s;
}
.side-link:hover {
  color: var(--ink);
  background: var(--accent-soft);
}
.side-link.is-active {
  color: var(--accent);
  font-weight: 600;
  background: var(--accent-soft);
}
.side-link .el-icon {
  font-size: 18px;
}

.side-footer {
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.side-theme {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 4px 8px 14px;
}
.side-theme-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: var(--ink-2);
}
.side-theme-label .el-icon {
  font-size: 16px;
}
.login-btn {
  width: 100%;
}
.account-dropdown {
  width: 100%;
}
.side-account {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s;
}
.side-account:hover {
  background: var(--accent-soft);
}
.account-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.account-text .name {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.account-text .sub {
  font-size: 0.75rem;
  color: var(--ink-3);
}

/* ---------- 遮罩与主区 ---------- */
.admin-backdrop {
  position: fixed;
  inset: 0;
  z-index: 55;
  background: rgba(5, 20, 40, 0.42);
}
.admin-main {
  min-height: 100vh;
}
.admin-content {
  transition: filter 0.3s ease;
}
.admin-content.is-locked {
  filter: blur(9px) saturate(0.85);
  pointer-events: none;
  user-select: none;
}
.lock-overlay {
  position: fixed;
  inset: 0;
  z-index: 35;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: color-mix(in srgb, var(--paper) 55%, transparent);
}
.lock-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(360px, 100%);
  padding: 32px 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  box-shadow: 0 24px 60px -30px rgba(0, 20, 40, 0.35);
  text-align: center;
}
.lock-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: 24px;
}
.lock-title {
  font-size: 1.1rem;
  font-weight: 600;
}
.lock-desc {
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--ink-2);
}
.mobile-bar {
  display: none;
}

/* ---------- 桌面端 ---------- */
@media (min-width: 901px) {
  .admin-sidebar {
    transform: none;
  }
  .admin-main {
    margin-left: 264px;
  }
  .lock-overlay {
    left: 264px;
  }
}

/* ---------- 移动端 ---------- */
@media (max-width: 900px) {
  .mobile-bar {
    position: sticky;
    top: 0;
    z-index: 40;
    display: flex;
    align-items: center;
    gap: 12px;
    height: 56px;
    padding: 0 20px;
    background: var(--paper-trans);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--line);
  }
  .mobile-title {
    font-size: 0.95rem;
    font-weight: 600;
  }
}
.mobile-menu {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  width: 36px;
  height: 36px;
  padding: 8px;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.mobile-menu span {
  display: block;
  width: 18px;
  height: 1.5px;
  background: var(--ink);
  transition: transform 0.25s, opacity 0.25s;
}
.mobile-menu.is-open span:nth-child(1) {
  transform: translateY(5.5px) rotate(45deg);
}
.mobile-menu.is-open span:nth-child(2) {
  opacity: 0;
}
.mobile-menu.is-open span:nth-child(3) {
  transform: translateY(-5.5px) rotate(-45deg);
}

/* ---------- 嵌入 Panel 时隐藏自身框架 ---------- */
.admin-shell.is-embedded .admin-sidebar,
.admin-shell.is-embedded .admin-backdrop,
.admin-shell.is-embedded .mobile-bar {
  display: none;
}
.admin-shell.is-embedded .admin-main {
  margin-left: 0;
}
.admin-shell.is-embedded .lock-overlay {
  left: 0;
}
</style>