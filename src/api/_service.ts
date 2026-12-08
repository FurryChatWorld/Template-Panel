import axios from 'axios'
import { ElMessage } from 'element-plus'
import { deleteCookie, getCookie, setCookie } from '@utils/cookie'

const mockFlag = import.meta.env.VITE_USE_MOCK
/**
 * 未配置后端地址时默认启用 Mock，方便模版开箱即用；
 * 接入真实后端后显式设置 VITE_USE_MOCK=false 即可。
 */
export const USE_MOCK =
  mockFlag === 'true' || (mockFlag !== 'false' && !import.meta.env.VITE_API_BASE_URL)

export const MOCK_ACCESS_TOKEN = 'mock-access-token'
const MOCK_SESSION_KEY = 'fcw-template-panel-mock-session'

/** Mock 模式下模拟退出登录：默认视为已登录，退出后写入标记 */
export function isMockSessionActive() {
  try {
    return localStorage.getItem(MOCK_SESSION_KEY) !== 'false'
  } catch {
    return true
  }
}

export function setMockSession(active: boolean) {
  try {
    if (active) localStorage.removeItem(MOCK_SESSION_KEY)
    else localStorage.setItem(MOCK_SESSION_KEY, 'false')
  } catch {
    // localStorage 不可用时忽略
  }
}

/**
 * 创建统一的 Axios 实例用于常规 API 请求
 */
export const apiService = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

const AUTH_ENDPOINTS = [
  '/api/v1/sid',
  '/api/v1/callback',
  '/api/v1/token/refresh',
  '/api/v1/logout',
]
const REFRESH_SKEW_SECONDS = 30
const ACCESS_TOKEN_COOKIE_DAYS = 15 / 1440
const LOGIN_PATHS = ['/login', '/callback', '/logout']

let refreshPromise: Promise<string> | null = null
let redirectingToLogin = false

function isAuthEndpoint(url?: string) {
  if (!url) return false
  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint))
}

function getTokenExpiry(token: string): number | null {
  const parts = token.split('.')
  const payloadPart = parts[1]
  if (parts.length !== 3 || !payloadPart) return null
  try {
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const binary = atob(padded)
    const json = new TextDecoder().decode(
      Uint8Array.from(binary, (char) => char.charCodeAt(0)),
    )
    const payload = JSON.parse(json) as { exp?: unknown }
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

function isAccessTokenExpired(token: string) {
  const exp = getTokenExpiry(token)
  if (exp === null) return false
  return exp <= Math.floor(Date.now() / 1000) + REFRESH_SKEW_SECONDS
}

/** 读取当前登录态；Mock 模式下由本地会话标记控制 */
export function getAccessToken(): string | null {
  if (USE_MOCK) return isMockSessionActive() ? MOCK_ACCESS_TOKEN : null
  return getCookie('access_token')
}

export function hasSession(): boolean {
  return Boolean(getAccessToken())
}

function redirectToLogin() {
  if (USE_MOCK) return
  deleteCookie('access_token')
  if (redirectingToLogin) return
  if (LOGIN_PATHS.includes(window.location.pathname)) return
  redirectingToLogin = true
  ElMessage.error('登录已过期，请重新登录')
  window.location.href = '/login'
}

/**
 * 独立实例用于刷新 Token，避免请求拦截器造成死循环
 */
const refreshApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

async function requestNewAccessToken() {
  const res = await refreshApi.post('/api/v1/token/refresh')
  const body: unknown = res.data
  const data = (body as { data?: unknown })?.data ?? body
  const newToken = (data as { access_token?: string })?.access_token
  if (!newToken) throw new Error('刷新访问令牌失败')
  setCookie('access_token', newToken, ACCESS_TOKEN_COOKIE_DAYS)
  return newToken
}

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = requestNewAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export async function ensureAccessToken(
  options: { redirectOnFailure?: boolean } = {},
): Promise<string | null> {
  if (USE_MOCK) return getAccessToken()
  const token = getCookie('access_token')
  if (token && !isAccessTokenExpired(token)) return token
  try {
    return await refreshAccessToken()
  } catch (err) {
    if (options.redirectOnFailure) redirectToLogin()
    return null
  }
}

/**
 * 请求拦截器：token 缺失或过期时先轮换，再注入 Authorization
 */
apiService.interceptors.request.use(async (config) => {
  if (USE_MOCK) {
    config.headers.Authorization = `Bearer ${MOCK_ACCESS_TOKEN}`
    return config
  }

  if (isAuthEndpoint(config.url)) {
    return config
  }

  let token = getCookie('access_token')
  if (!token || isAccessTokenExpired(token)) {
    try {
      token = await refreshAccessToken()
    } catch (err) {
      redirectToLogin()
      return Promise.reject(err)
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/**
 * 响应拦截器：统一解包 response.data，并在 401 / 403 时刷新 token 重试一次
 */
apiService.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    if (
      originalRequest &&
      (error.response?.status === 401 || error.response?.status === 403) &&
      !originalRequest._retry &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true
      try {
        const newToken = await refreshAccessToken()
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return apiService(originalRequest)
      } catch (refreshError) {
        redirectToLogin()
        return Promise.reject(refreshError)
      }
    }

    const errData = error?.response?.data
    if (errData && errData.detail) {
      return Promise.reject(errData.detail)
    }
    return Promise.reject(error)
  },
)

/** 仅注入 token、不触发登录跳转的实例（公开接口 / 签名 URL 等） */
export const publicService = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

publicService.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

publicService.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
)

export function _error(err: unknown, errmsg: string) {
  const error = err as { code?: string; message?: string; detail?: string }
  console.error(`请求错误： ${error?.code || 'UNKNOWN'} - ${error?.message || errmsg}`)
  const detail = error?.detail
  if (detail && typeof detail === 'string') {
    ElMessage.error(detail)
    return false
  }
  if (error?.code === 'ERR_NETWORK') {
    ElMessage.error('网络错误，请检查您的网络连接')
    return false
  }
  ElMessage.error(errmsg)
  return false
}

export function error_log(msg: string) {
  console.log(msg)
}