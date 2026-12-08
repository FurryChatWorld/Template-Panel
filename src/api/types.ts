/** 通用分页结构，和后端约定保持一致 */
export interface PageResult<T> {
  total: number
  page: number
  page_size: number
  items: T[]
}

export interface UserProfile {
  account?: string
  username: string
  avatar?: string | null
  role?: string
}

/* ---------------- 用户 ---------------- */

export type UserRole = 'admin' | 'editor' | 'member'
export type UserStatus = 'active' | 'disabled'

export interface PanelUser {
  id: number
  account: string
  username: string
  email: string
  avatar?: string | null
  role: UserRole
  status: UserStatus
  register_time: number
  last_login_time: number
  bio?: string
}

export interface UserListParams {
  page?: number
  page_size?: number
  keyword?: string
  role?: UserRole | ''
  status?: UserStatus | ''
}

export interface UserUpdatePayload {
  username?: string
  email?: string
  role?: UserRole
  bio?: string
}

/* ---------------- 内容 ---------------- */

export type ArticleStatus = 'draft' | 'pending' | 'published' | 'rejected'

export interface PanelArticle {
  id: number
  title: string
  summary: string
  content: string
  category: string
  author: string
  status: ArticleStatus
  views: number
  create_time: number
  update_time: number
}

export interface ArticleListParams {
  page?: number
  page_size?: number
  keyword?: string
  category?: string
  status?: ArticleStatus | ''
}

export interface ArticlePayload {
  title: string
  summary?: string
  content: string
  category: string
  status: ArticleStatus
}

/* ---------------- 分类 ---------------- */

export interface PanelCategory {
  id: number
  name: string
  slug: string
  color: string
  description: string
  article_count: number
}

export interface CategoryPayload {
  name: string
  slug: string
  color?: string
  description?: string
}

/* ---------------- 数据概览 ---------------- */

export interface DashboardData {
  total_users: number
  active_users: number
  total_articles: number
  published_articles: number
  pending_articles: number
  total_views: number
  user_growth: number
  article_growth: number
}

export interface TrendPoint {
  date: string
  count: number
}

export interface ActivityItem {
  id: number
  type: 'user' | 'article' | 'system'
  title: string
  description: string
  actor: string
  time: number
}

/* ---------------- 系统设置 ---------------- */

export interface PanelSettings {
  site_name: string
  site_description: string
  support_email: string
  default_role: UserRole
  allow_register: boolean
  review_required: boolean
  maintenance_mode: boolean
}