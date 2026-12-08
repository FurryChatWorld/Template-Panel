import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api_get_user_profile } from '@api/account'
import { ensureAccessToken, getAccessToken, setMockSession, USE_MOCK } from '@api/_service'
import { deleteCookie } from '@utils/cookie'
import type { UserProfile } from '@api/types'

/**
 * 登录态与当前账户信息
 * 页面组件只依赖这个 store，不直接关心 Cookie / Token 细节。
 */
export const useSessionStore = defineStore('session', () => {
  const profile = ref<UserProfile | null>(null)
  const loggedIn = ref(false)
  const loading = ref(false)
  let bootstrapped = false

  const displayName = computed(() => profile.value?.username || '管理员')
  const avatar = computed(() => profile.value?.avatar || '')
  const role = computed(() => profile.value?.role || '')

  async function loadProfile() {
    if (!getAccessToken()) {
      profile.value = null
      return
    }
    const data = await api_get_user_profile()
    profile.value = data
  }

  async function bootstrap(force = false) {
    if (loading.value) return
    if (bootstrapped && !force) return
    loading.value = true
    try {
      const hadToken = Boolean(getAccessToken())
      const token = await ensureAccessToken({ redirectOnFailure: hadToken })
      if (!token) {
        loggedIn.value = false
        profile.value = null
        return
      }
      loggedIn.value = true
      await loadProfile()
    } finally {
      loading.value = false
      bootstrapped = true
    }
  }

  async function refresh() {
    const logged = Boolean(getAccessToken())
    if (!logged) {
      loggedIn.value = false
      profile.value = null
      return
    }
    loggedIn.value = true
    await loadProfile()
  }

  function clear() {
    if (USE_MOCK) setMockSession(false)
    deleteCookie('access_token')
    loggedIn.value = false
    profile.value = null
    bootstrapped = false
  }

  return {
    profile,
    loggedIn,
    loading,
    displayName,
    avatar,
    role,
    bootstrap,
    refresh,
    clear,
  }
})