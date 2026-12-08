import { _error, apiService, USE_MOCK } from './_service'
import { mockApi, resetMockData } from './mock'
import type {
  ActivityItem,
  ArticleListParams,
  ArticlePayload,
  ArticleStatus,
  CategoryPayload,
  DashboardData,
  PageResult,
  PanelArticle,
  PanelCategory,
  PanelSettings,
  PanelUser,
  TrendPoint,
  UserListParams,
  UserStatus,
  UserUpdatePayload,
} from './types'

export type {
  ActivityItem,
  ArticleListParams,
  ArticlePayload,
  ArticleStatus,
  CategoryPayload,
  DashboardData,
  PageResult,
  PanelArticle,
  PanelCategory,
  PanelSettings,
  PanelUser,
  TrendPoint,
  UserListParams,
  UserRole,
  UserStatus,
  UserUpdatePayload,
} from './types'

function unwrap<T>(res: unknown): T | null {
  if (!res || res === true || res === false) return null
  const body = res as { data?: unknown }
  return (body.data ?? res) as T
}

function toPage<T>(res: unknown, pageSize = 10): PageResult<T> {
  const data = unwrap<{
    total?: number
    page?: number
    page_size?: number
    items?: T[]
  }>(res)
  if (!data) {
    return { total: 0, page: 1, page_size: pageSize, items: [] }
  }
  return {
    total: Number(data.total ?? 0),
    page: Number(data.page ?? 1),
    page_size: Number(data.page_size ?? pageSize),
    items: Array.isArray(data.items) ? data.items : [],
  }
}

/** 统一处理请求异常：静默模式下不弹提示，只返回 null */
async function handle<T>(
  producer: () => Promise<T>,
  message: string,
  silent = false,
): Promise<T | null> {
  try {
    return await producer()
  } catch (err) {
    if (!silent) _error(err, message)
    return null
  }
}

/* ---------------- 数据概览 ---------------- */

export function api_get_dashboard(silent = false): Promise<DashboardData | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.getDashboard(), '获取概览数据失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/dashboard')
        .then((res) => unwrap<DashboardData>(res)),
    '获取概览数据失败，请重试',
    silent,
  )
}

export function api_get_trend(days = 30, silent = false): Promise<TrendPoint[] | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.getTrend(days), '获取趋势数据失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/dashboard/trend', { params: { days } })
        .then((res) => unwrap<TrendPoint[]>(res) ?? []),
    '获取趋势数据失败，请重试',
    silent,
  )
}

export function api_get_activities(silent = false): Promise<ActivityItem[] | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.listActivities(), '获取动态失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/dashboard/activities')
        .then((res) => unwrap<ActivityItem[]>(res) ?? []),
    '获取动态失败，请重试',
    silent,
  )
}

/* ---------------- 用户 ---------------- */

export function api_get_users(
  params: UserListParams = {},
  silent = false,
): Promise<PageResult<PanelUser> | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.listUsers(params), '获取用户列表失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/users', { params })
        .then((res) => toPage<PanelUser>(res, params.page_size ?? 10)),
    '获取用户列表失败，请重试',
    silent,
  )
}

export function api_update_user(
  account: string,
  payload: UserUpdatePayload,
): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.updateUser(account, payload), '修改用户资料失败，请重试')
  }
  return handle(
    () =>
      apiService.post(
        `/api/v1/admin/users/${encodeURIComponent(account)}/update`,
        payload,
      ),
    '修改用户资料失败，请重试',
  )
}

export function api_update_user_status(
  account: string,
  status: UserStatus,
): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(
      () => mockApi.updateUserStatus(account, status),
      '更新用户状态失败，请重试',
    )
  }
  return handle(
    () =>
      apiService.post(
        `/api/v1/admin/users/${encodeURIComponent(account)}/status`,
        { status },
      ),
    '更新用户状态失败，请重试',
  )
}

export function api_delete_user(account: string): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.deleteUser(account), '删除用户失败，请重试')
  }
  return handle(
    () =>
      apiService.post(
        `/api/v1/admin/users/${encodeURIComponent(account)}/delete`,
      ),
    '删除用户失败，请重试',
  )
}

/* ---------------- 内容 ---------------- */

export function api_get_articles(
  params: ArticleListParams = {},
  silent = false,
): Promise<PageResult<PanelArticle> | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.listArticles(params), '获取内容列表失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/articles', { params })
        .then((res) => toPage<PanelArticle>(res, params.page_size ?? 10)),
    '获取内容列表失败，请重试',
    silent,
  )
}

export function api_create_article(payload: ArticlePayload): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.createArticle(payload), '发布内容失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/articles/create', payload),
    '发布内容失败，请重试',
  )
}

export function api_update_article(
  id: number,
  payload: ArticlePayload,
): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.updateArticle(id, payload), '更新内容失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/articles/update', { id, ...payload }),
    '更新内容失败，请重试',
  )
}

export function api_review_article(
  id: number,
  status: ArticleStatus,
): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.updateArticleStatus(id, status), '审核内容失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/articles/review', { id, status }),
    '审核内容失败，请重试',
  )
}

export function api_delete_article(id: number): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.deleteArticle(id), '删除内容失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/articles/delete', { id }),
    '删除内容失败，请重试',
  )
}

/* ---------------- 分类 ---------------- */

export function api_get_categories(silent = false): Promise<PanelCategory[] | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.listCategories(), '获取分类失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/categories')
        .then((res) => unwrap<PanelCategory[]>(res) ?? []),
    '获取分类失败，请重试',
    silent,
  )
}

export function api_create_category(payload: CategoryPayload): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.createCategory(payload), '新增分类失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/categories/create', payload),
    '新增分类失败，请重试',
  )
}

export function api_update_category(
  id: number,
  payload: CategoryPayload,
): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.updateCategory(id, payload), '更新分类失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/categories/update', { id, ...payload }),
    '更新分类失败，请重试',
  )
}

export function api_delete_category(id: number): Promise<unknown | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.deleteCategory(id), '删除分类失败，请重试')
  }
  return handle(
    () => apiService.post('/api/v1/admin/categories/delete', { id }),
    '删除分类失败，请重试',
  )
}

/* ---------------- 系统设置 ---------------- */

export function api_get_settings(silent = false): Promise<PanelSettings | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.getSettings(), '获取系统设置失败，请重试', silent)
  }
  return handle(
    () =>
      apiService
        .get('/api/v1/admin/settings')
        .then((res) => unwrap<PanelSettings>(res)),
    '获取系统设置失败，请重试',
    silent,
  )
}

export function api_save_settings(
  payload: PanelSettings,
): Promise<PanelSettings | null> {
  if (USE_MOCK) {
    return handle(() => mockApi.saveSettings(payload), '保存系统设置失败，请重试')
  }
  return handle(
    () =>
      apiService
        .post('/api/v1/admin/settings', payload)
        .then((res) => unwrap<PanelSettings>(res) ?? payload),
    '保存系统设置失败，请重试',
  )
}

/* ---------------- 演示数据 ---------------- */

/** 仅 Mock 模式可用：把演示数据恢复到初始状态 */
export function api_reset_demo_data(): Promise<boolean> {
  resetMockData()
  return Promise.resolve(true)
}