import { _error, apiService, USE_MOCK } from './_service'
import { setCookie } from '@utils/cookie'

/**
 * 获取 SSO 登录 SID
 */
export function api_get_sid() {
  if (USE_MOCK) {
    return Promise.resolve({ sid: 'mock-sid' })
  }
  return apiService
    .get('/api/v1/sid')
    .then((res) => res)
    .catch((err) => _error(err, '请求 SID 失败'))
}

/** 退出账户 */
export function api_logout() {
  if (USE_MOCK) {
    return Promise.resolve({ status: true })
  }
  return apiService
    .post('/api/v1/logout')
    .then((res) => res)
    .catch((err) => _error(err, '退出登录失败，请重试'))
}

/** 刷新访问令牌 */
export function api_refresh_token() {
  if (USE_MOCK) {
    return Promise.resolve({ access_token: 'mock-access-token' })
  }
  return apiService
    .post('/api/v1/token/refresh')
    .then((res) => {
      const body = res as { data?: { access_token?: string } }
      const data = body?.data ?? (res as { access_token?: string })
      if (data?.access_token) {
        setCookie('access_token', data.access_token, 15 / 1440)
      }
      return res
    })
    .catch((err) => _error(err, '刷新登录状态失败，请重试'))
}