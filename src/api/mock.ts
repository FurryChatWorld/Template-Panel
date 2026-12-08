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
  UserRole,
  UserStatus,
  UserUpdatePayload,
} from './types'

/**
 * 内置 Mock 数据层
 * ------------------------------------------------------------
 * 仅用于模版演示：不依赖后端即可完整体验列表、筛选、分页、
 * 新增 / 编辑 / 删除、审核等交互。接入真实后端时，把
 * VITE_USE_MOCK 设为 false 即可，本文件不会参与请求。
 */

const STORAGE_KEY = 'fcw-template-panel-mock-v1'
const LATENCY = 260
const DAY = 24 * 60 * 60

interface MockState {
  users: PanelUser[]
  articles: PanelArticle[]
  categories: Omit<PanelCategory, 'article_count'>[]
  settings: PanelSettings
  seq: {
    user: number
    article: number
    category: number
  }
}

const NAMES = [
  '星野', '白泽', '沐风', '青柠', '夜航', '拾光', '南栀', '小满',
  '折耳', '雾岛', '橙子', '雪团', '阿岚', '枫糖', '松果', '海盐',
  '蓝莓', '月见',
]

const ROLES: UserRole[] = ['admin', 'editor', 'editor', 'member', 'member', 'member', 'member', 'member']
const EMAIL_DOMAINS = ['furcw.net', 'example.com', 'mail.furcw.net']

const CATEGORY_SEED = [
  { name: '站点公告', slug: 'notice', color: '#0071e3', description: '版本更新、维护通知与重要公告' },
  { name: '使用教程', slug: 'tutorial', color: '#2f9e44', description: '面向用户的功能说明与操作指引' },
  { name: '社区活动', slug: 'event', color: '#f08c00', description: '线上线下活动、征稿与联动信息' },
  { name: '帮助中心', slug: 'help', color: '#7048e8', description: '常见问题、反馈渠道与处理说明' },
  { name: '开发日志', slug: 'changelog', color: '#e8590c', description: '接口变更与前端能力迭代记录' },
]

const ARTICLE_TITLES = [
  '管理面板模版 0.1.0 发布说明',
  '如何接入 SSO 单点登录',
  '用户与权限模型设计约定',
  '内容审核流程配置指南',
  '深色模式适配与设计令牌说明',
  '前端请求层错误处理最佳实践',
  '如何新增一个管理模块页面',
  '富文本内容的净化与展示',
  '列表筛选与分页的交互规范',
  'COS 图片直传接入步骤',
  '测试环境部署与域名配置',
  '常见登录问题排查清单',
  '模板仓库的升级与同步策略',
  '通知中心的接入方式',
  '数据看板指标口径说明',
  '移动端侧边栏交互说明',
]

const AUTHORS = ['星野', '白泽', '沐风', '青柠']
const STATUSES: ArticleStatus[] = ['published', 'published', 'published', 'pending', 'draft', 'rejected']

function nowSeconds() {
  return Math.floor(Date.now() / 1000)
}

function startOfDay(offset: number) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - offset)
  return Math.floor(date.getTime() / 1000)
}

function dateKey(timestamp: number) {
  const date = new Date(timestamp * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 稳定伪随机，保证每次生成的演示数据一致 */
function seeded(seed: number) {
  let value = seed % 2147483647
  if (value <= 0) value += 2147483646
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

function createUsers(): PanelUser[] {
  const now = nowSeconds()
  return NAMES.map((name, index) => {
    const role = ROLES[index % ROLES.length] ?? 'member'
    const status: UserStatus = index === 5 || index === 12 ? 'disabled' : 'active'
    return {
      id: index + 1,
      account: `furcw_${String(index + 1).padStart(3, '0')}`,
      username: name,
      email: `user${index + 1}@${EMAIL_DOMAINS[index % EMAIL_DOMAINS.length]}`,
      avatar: null,
      role,
      status,
      register_time: now - (index + 2) * DAY - index * 3600,
      last_login_time: now - index * 5400 - 600,
      bio: index % 3 === 0 ? '这里是模版演示用户，可在用户管理中编辑或禁用。' : '',
    }
  })
}

function createArticles(categories: Omit<PanelCategory, 'article_count'>[]): PanelArticle[] {
  const now = nowSeconds()
  return ARTICLE_TITLES.map((title, index) => {
    const category = categories[index % categories.length]
    const status = STATUSES[index % STATUSES.length] ?? 'draft'
    const createTime = now - (ARTICLE_TITLES.length - index) * DAY - index * 1800
    return {
      id: index + 1,
      title,
      summary: `${title} —— 这是一段由 Mock 数据生成的摘要，用于演示列表、搜索与详情展示。`,
      content: [
        `## ${title}`,
        '',
        '这是一篇用于演示管理面板内容管理的 Mock 文章。',
        '',
        '- 支持按分类与状态筛选',
        '- 支持新建、编辑、审核与删除',
        '- 列表数据由本地 Mock 层提供，刷新页面后仍会保留',
        '',
        '接入真实后端后，本段内容会由接口返回。',
      ].join('\n'),
      category: category?.name ?? '未分类',
      author: AUTHORS[index % AUTHORS.length] ?? '管理员',
      status,
      views: 120 + ((index * 137) % 3600),
      create_time: createTime,
      update_time: createTime + 3600,
    }
  })
}

function createState(): MockState {
  const categories = CATEGORY_SEED.map((item, index) => ({ id: index + 1, ...item }))
  const users = createUsers()
  const articles = createArticles(categories)
  return {
    users,
    articles,
    categories,
    settings: {
      site_name: 'FurryChatWorld 管理面板',
      site_description: '基于 Vue 3 + TypeScript + Element Plus 的管理面板前端模版。',
      support_email: 'contact@furcw.net',
      default_role: 'member',
      allow_register: true,
      review_required: true,
      maintenance_mode: false,
    },
    seq: {
      user: users.length + 1,
      article: articles.length + 1,
      category: categories.length + 1,
    },
  }
}

let state: MockState | null = null

function loadState(): MockState {
  if (state) return state
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MockState>
      if (parsed.users && parsed.articles && parsed.categories && parsed.settings && parsed.seq) {
        state = parsed as MockState
        return state
      }
    }
  } catch {
    // 本地缓存损坏时直接重建
  }
  state = createState()
  persist()
  return state
}

function persist() {
  if (!state) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // localStorage 不可用时仅保留内存态
  }
}

/** 模拟网络延迟，并把同步异常统一转换为 Promise reject */
function run<T>(producer: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(producer())
      } catch (error) {
        reject(error)
      }
    }, LATENCY)
  })
}

function paginate<T>(items: T[], page = 1, pageSize = 10): PageResult<T> {
  const safePage = Math.max(1, page)
  const safeSize = Math.max(1, pageSize)
  const start = (safePage - 1) * safeSize
  return {
    total: items.length,
    page: safePage,
    page_size: safeSize,
    items: items.slice(start, start + safeSize),
  }
}

function withArticleCount(category: Omit<PanelCategory, 'article_count'>, articles: PanelArticle[]): PanelCategory {
  return {
    ...category,
    article_count: articles.filter((item) => item.category === category.name).length,
  }
}

/* ---------------- 用户 ---------------- */

function listUsers(params: UserListParams): PageResult<PanelUser> {
  const store = loadState()
  const keyword = (params.keyword ?? '').trim().toLowerCase()
  const items = store.users
    .filter((user) => {
      if (params.role && user.role !== params.role) return false
      if (params.status && user.status !== params.status) return false
      if (!keyword) return true
      return [user.username, user.account, user.email].some((value) =>
        value.toLowerCase().includes(keyword),
      )
    })
    .sort((a, b) => b.register_time - a.register_time)
  return paginate(items, params.page, params.page_size ?? 10)
}

function updateUser(account: string, payload: UserUpdatePayload): PanelUser {
  const store = loadState()
  const user = store.users.find((item) => item.account === account)
  if (!user) throw new Error('用户不存在')
  Object.assign(user, payload)
  persist()
  return user
}

function updateUserStatus(account: string, status: UserStatus): PanelUser {
  const store = loadState()
  const user = store.users.find((item) => item.account === account)
  if (!user) throw new Error('用户不存在')
  user.status = status
  persist()
  return user
}

function deleteUser(account: string): boolean {
  const store = loadState()
  const index = store.users.findIndex((item) => item.account === account)
  if (index < 0) throw new Error('用户不存在')
  store.users.splice(index, 1)
  persist()
  return true
}

/* ---------------- 内容 ---------------- */

function listArticles(params: ArticleListParams): PageResult<PanelArticle> {
  const store = loadState()
  const keyword = (params.keyword ?? '').trim().toLowerCase()
  const items = store.articles
    .filter((article) => {
      if (params.category && article.category !== params.category) return false
      if (params.status && article.status !== params.status) return false
      if (!keyword) return true
      return [article.title, article.summary, article.author].some((value) =>
        value.toLowerCase().includes(keyword),
      )
    })
    .sort((a, b) => b.update_time - a.update_time)
  return paginate(items, params.page, params.page_size ?? 10)
}

function createArticle(payload: ArticlePayload): PanelArticle {
  const store = loadState()
  const now = nowSeconds()
  const article: PanelArticle = {
    id: store.seq.article++,
    title: payload.title,
    summary: payload.summary || payload.content.slice(0, 80),
    content: payload.content,
    category: payload.category,
    author: '当前管理员',
    status: payload.status,
    views: 0,
    create_time: now,
    update_time: now,
  }
  store.articles.unshift(article)
  persist()
  return article
}

function updateArticle(id: number, payload: ArticlePayload): PanelArticle {
  const store = loadState()
  const article = store.articles.find((item) => item.id === id)
  if (!article) throw new Error('内容不存在')
  Object.assign(article, payload, { update_time: nowSeconds() })
  persist()
  return article
}

function updateArticleStatus(id: number, status: ArticleStatus): PanelArticle {
  const store = loadState()
  const article = store.articles.find((item) => item.id === id)
  if (!article) throw new Error('内容不存在')
  article.status = status
  article.update_time = nowSeconds()
  persist()
  return article
}

function deleteArticle(id: number): boolean {
  const store = loadState()
  const index = store.articles.findIndex((item) => item.id === id)
  if (index < 0) throw new Error('内容不存在')
  store.articles.splice(index, 1)
  persist()
  return true
}

/* ---------------- 分类 ---------------- */

function listCategories(): PanelCategory[] {
  const store = loadState()
  return store.categories.map((category) => withArticleCount(category, store.articles))
}

function createCategory(payload: CategoryPayload): PanelCategory {
  const store = loadState()
  const exists = store.categories.some(
    (item) => item.name === payload.name || item.slug === payload.slug,
  )
  if (exists) throw new Error('分类名称或标识已存在')
  const category = {
    id: store.seq.category++,
    name: payload.name,
    slug: payload.slug,
    color: payload.color || '#0071e3',
    description: payload.description || '',
  }
  store.categories.push(category)
  persist()
  return withArticleCount(category, store.articles)
}

function updateCategory(id: number, payload: CategoryPayload): PanelCategory {
  const store = loadState()
  const category = store.categories.find((item) => item.id === id)
  if (!category) throw new Error('分类不存在')
  const duplicated = store.categories.some(
    (item) => item.id !== id && (item.name === payload.name || item.slug === payload.slug),
  )
  if (duplicated) throw new Error('分类名称或标识已存在')
  const previousName = category.name
  Object.assign(category, payload)
  store.articles.forEach((article) => {
    if (article.category === previousName) article.category = category.name
  })
  persist()
  return withArticleCount(category, store.articles)
}

function deleteCategory(id: number): boolean {
  const store = loadState()
  const index = store.categories.findIndex((item) => item.id === id)
  if (index < 0) throw new Error('分类不存在')
  const category = store.categories[index]
  const used = store.articles.some((article) => article.category === category?.name)
  if (used) throw new Error('该分类下仍有内容，请先调整内容分类')
  store.categories.splice(index, 1)
  persist()
  return true
}

/* ---------------- 概览 ---------------- */

function buildTrend(days: number): TrendPoint[] {
  const random = seeded(20261208)
  return Array.from({ length: days }, (_, index) => {
    const offset = days - index - 1
    const timestamp = startOfDay(offset)
    return {
      date: dateKey(timestamp),
      count: Math.round(random() * 26 + 6),
    }
  })
}

function buildDashboard(): DashboardData {
  const store = loadState()
  const users = store.users
  const articles = store.articles
  const now = nowSeconds()
  const createTrend = buildTrend(30)
  const userGrowth = users.filter((user) => now - user.register_time <= 30 * DAY).length
  const published = articles.filter((article) => article.status === 'published')
  return {
    total_users: users.length,
    active_users: users.filter((user) => user.status === 'active').length,
    total_articles: articles.length,
    published_articles: published.length,
    pending_articles: articles.filter((article) => article.status === 'pending').length,
    total_views: articles.reduce((sum, article) => sum + article.views, 0),
    user_growth: userGrowth,
    article_growth: createTrend.slice(-7).reduce((sum, point) => sum + point.count, 0),
  }
}

function listActivities(): ActivityItem[] {
  const store = loadState()
  const activities: ActivityItem[] = []

  store.articles.slice(0, 4).forEach((article) => {
    activities.push({
      id: article.id * 10,
      type: 'article',
      title: `更新了内容「${article.title}」`,
      description: `${article.category} · ${article.status === 'published' ? '已发布' : '待处理'}`,
      actor: article.author,
      time: article.update_time,
    })
  })

  store.users.slice(0, 3).forEach((user) => {
    activities.push({
      id: user.id * 10 + 1,
      type: 'user',
      title: `新用户 ${user.username} 完成注册`,
      description: `${user.account} · ${user.role === 'admin' ? '管理员' : user.role === 'editor' ? '编辑' : '普通用户'}`,
      actor: user.username,
      time: user.register_time,
    })
  })

  activities.push({
    id: 99999,
    type: 'system',
    title: '系统完成每日数据快照',
    description: '统计数据已更新，可在数据概览中查看',
    actor: '系统',
    time: nowSeconds() - 1800,
  })

  return activities.sort((a, b) => b.time - a.time).slice(0, 7)
}

/* ---------------- 设置 ---------------- */

function getSettings(): PanelSettings {
  return { ...loadState().settings }
}

function saveSettings(payload: PanelSettings): PanelSettings {
  const store = loadState()
  store.settings = { ...payload }
  persist()
  return { ...store.settings }
}

export function resetMockData() {
  state = createState()
  persist()
}

export const mockApi = {
  listUsers: (params: UserListParams) => run(() => listUsers(params)),
  updateUser: (account: string, payload: UserUpdatePayload) =>
    run(() => updateUser(account, payload)),
  updateUserStatus: (account: string, status: UserStatus) =>
    run(() => updateUserStatus(account, status)),
  deleteUser: (account: string) => run(() => deleteUser(account)),
  listArticles: (params: ArticleListParams) => run(() => listArticles(params)),
  createArticle: (payload: ArticlePayload) => run(() => createArticle(payload)),
  updateArticle: (id: number, payload: ArticlePayload) =>
    run(() => updateArticle(id, payload)),
  updateArticleStatus: (id: number, status: ArticleStatus) =>
    run(() => updateArticleStatus(id, status)),
  deleteArticle: (id: number) => run(() => deleteArticle(id)),
  listCategories: () => run(() => listCategories()),
  createCategory: (payload: CategoryPayload) => run(() => createCategory(payload)),
  updateCategory: (id: number, payload: CategoryPayload) =>
    run(() => updateCategory(id, payload)),
  deleteCategory: (id: number) => run(() => deleteCategory(id)),
  getDashboard: () => run(() => buildDashboard()),
  getTrend: (days: number) => run(() => buildTrend(days)),
  listActivities: () => run(() => listActivities()),
  getSettings: () => run(() => getSettings()),
  saveSettings: (payload: PanelSettings) => run(() => saveSettings(payload)),
}