import { _error, apiService, USE_MOCK } from './_service'
import type { UserProfile } from './types'

/**
 * 获取当前登录用户资料
 * GET /api/v1/user/account/auth/me
 */
export function api_get_user_profile(): Promise<UserProfile | null> {
  if (USE_MOCK) {
    return Promise.resolve({
      account: 'furcw_admin',
      username: '模板管理员',
      avatar: null,
      role: 'admin',
    })
  }
  return apiService
    .get('/api/v1/user/account/auth/me')
    .then((res) => {
      const body = res as { data?: UserProfile }
      return (body?.data ?? res) as UserProfile
    })
    .catch((err) => {
      _error(err, '获取用户资料失败，请重试')
      return null
    })
}