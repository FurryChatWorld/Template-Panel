<template>
  <main class="admin-page">
    <div class="admin-page__container">
      <AdminPageHeader
        eyebrow="PANEL · USERS"
        title="用户管理"
        description="维护账户资料、角色与可用状态。列表支持关键词、角色、状态组合筛选，并采用服务端分页。"
      >
        <template #actions>
          <el-button :icon="Refresh" :loading="loading" @click="reload">刷新数据</el-button>
        </template>
      </AdminPageHeader>

      <div class="admin-stat-grid">
        <StatCard label="用户总数" :value="formatNumber(stats.total)" suffix="人" note="全部已创建账户" :icon="User" tone="blue" />
        <StatCard label="正常用户" :value="formatNumber(stats.active)" suffix="人" note="账号状态为正常" :icon="CircleCheck" tone="green" />
        <StatCard label="已禁用" :value="formatNumber(stats.disabled)" suffix="人" note="无法登录的账户" :icon="CircleClose" tone="red" />
        <StatCard label="管理员" :value="formatNumber(stats.admin)" suffix="人" note="拥有后台管理权限" :icon="Avatar" tone="purple" />
      </div>

      <el-card shadow="never" class="admin-toolbar">
        <div class="admin-toolbar__row">
          <el-input
            v-model="filters.keyword"
            class="admin-search"
            placeholder="搜索用户名 / 账号 / 邮箱"
            clearable
            :prefix-icon="Search"
          />
          <el-select v-model="filters.role" class="admin-filter" placeholder="角色">
            <el-option label="全部角色" value="" />
            <el-option label="管理员" value="admin" />
            <el-option label="编辑" value="editor" />
            <el-option label="普通用户" value="member" />
          </el-select>
          <el-select v-model="filters.status" class="admin-filter" placeholder="状态">
            <el-option label="全部状态" value="" />
            <el-option label="正常" value="active" />
            <el-option label="已禁用" value="disabled" />
          </el-select>
          <el-button @click="resetFilters">重置筛选</el-button>
          <span class="admin-count">共 {{ total }} 位用户</span>
        </div>
      </el-card>

      <div v-loading="loading" element-loading-text="加载中…" class="admin-body">
        <el-card v-if="users.length" shadow="never" class="admin-table-card">
          <el-table :data="users" style="width: 100%" @row-click="openDetail">
            <el-table-column label="用户" min-width="230">
              <template #default="{ row }">
                <div class="admin-cell">
                  <el-avatar :size="40" :src="row.avatar || undefined" class="admin-cell__avatar">
                    {{ row.username.charAt(0) }}
                  </el-avatar>
                  <div class="admin-cell__meta">
                    <span class="admin-cell__title">{{ row.username }}</span>
                    <span class="admin-cell__sub">{{ row.account }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="email" label="邮箱" min-width="200">
              <template #default="{ row }">
                <span class="admin-muted">{{ row.email }}</span>
              </template>
            </el-table-column>
            <el-table-column label="角色" width="120">
              <template #default="{ row }">
                <el-tag :type="roleMeta(row.role).type" effect="plain" round size="small">
                  {{ roleMeta(row.role).label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <StatusTag :status="row.status" kind="user" />
              </template>
            </el-table-column>
            <el-table-column label="注册时间" width="160">
              <template #default="{ row }">
                <span class="admin-muted">{{ formatTime(row.register_time) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="最近登录" width="150">
              <template #default="{ row }">
                <span class="admin-muted">{{ formatRelativeTime(row.last_login_time) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="230" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
                <el-button text type="primary" size="small" @click.stop="openEdit(row)">编辑</el-button>
                <el-button
                  text
                  :type="row.status === 'active' ? 'warning' : 'success'"
                  size="small"
                  @click.stop="toggleStatus(row)"
                >
                  {{ row.status === 'active' ? '禁用' : '启用' }}
                </el-button>
                <el-button text type="danger" size="small" @click.stop="removeUser(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        <el-empty v-else description="暂无符合条件的用户" />
      </div>

      <el-pagination
        v-if="total > 0"
        v-model:current-page="page"
        v-model:page-size="pageSize"
        class="admin-pagination"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        background
        @current-change="loadUsers"
        @size-change="handleSizeChange"
      />
    </div>

    <el-drawer v-model="detailVisible" size="min(560px, 100vw)" title="用户详情">
      <template v-if="activeUser">
        <div class="user-detail__head">
          <el-avatar :size="64" :src="activeUser.avatar || undefined" class="admin-cell__avatar">
            {{ activeUser.username.charAt(0) }}
          </el-avatar>
          <div>
            <div class="user-detail__name">{{ activeUser.username }}</div>
            <div class="user-detail__meta">
              {{ activeUser.account }} ·
              <StatusTag :status="activeUser.status" kind="user" />
            </div>
          </div>
        </div>

        <el-descriptions :column="1" border class="admin-detail-list user-detail__desc">
          <el-descriptions-item label="用户 ID">{{ activeUser.id }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ activeUser.email }}</el-descriptions-item>
          <el-descriptions-item label="角色">{{ roleMeta(activeUser.role).label }}</el-descriptions-item>
          <el-descriptions-item label="注册时间">{{ formatTime(activeUser.register_time) }}</el-descriptions-item>
          <el-descriptions-item label="最近登录">{{ formatTime(activeUser.last_login_time) }}</el-descriptions-item>
          <el-descriptions-item label="个人简介">
            {{ activeUser.bio || '暂无简介' }}
          </el-descriptions-item>
        </el-descriptions>
      </template>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="activeUser" type="primary" @click="editFromDetail">编辑资料</el-button>
      </template>
    </el-drawer>

    <el-drawer
      v-model="formVisible"
      size="min(520px, 100vw)"
      title="编辑用户"
      :close-on-click-modal="false"
    >
      <el-form label-position="top" class="admin-form">
        <el-form-item label="用户名">
          <el-input v-model="form.username" maxlength="24" show-word-limit placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="name@example.com" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="编辑" value="editor" />
            <el-option label="普通用户" value="member" />
          </el-select>
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="5"
            maxlength="200"
            show-word-limit
            placeholder="选填"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveUser">保存修改</el-button>
      </template>
    </el-drawer>
  </main>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  Avatar,
  CircleCheck,
  CircleClose,
  Refresh,
  Search,
  User,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AdminPageHeader from '@components/AdminPageHeader.vue'
import StatCard from '@components/StatCard.vue'
import StatusTag from '@components/StatusTag.vue'
import {
  api_delete_user,
  api_get_users,
  api_update_user,
  api_update_user_status,
  type PanelUser,
  type UserRole,
  type UserStatus,
} from '@api/panel'
import { DEFAULT_PAGE_SIZE } from '@config/app'
import { formatNumber, formatRelativeTime, formatTime } from '@utils/format'

const loading = ref(false)
const saving = ref(false)
const users = ref<PanelUser[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(DEFAULT_PAGE_SIZE)

const filters = reactive<{
  keyword: string
  role: UserRole | ''
  status: UserStatus | ''
}>({
  keyword: '',
  role: '',
  status: '',
})

const stats = reactive({ total: 0, active: 0, disabled: 0, admin: 0 })

const detailVisible = ref(false)
const activeUser = ref<PanelUser | null>(null)

const formVisible = ref(false)
const form = reactive<{
  account: string
  username: string
  email: string
  role: UserRole
  bio: string
}>({
  account: '',
  username: '',
  email: '',
  role: 'member',
  bio: '',
})

const ROLE_MAP: Record<string, { label: string; type: 'danger' | 'warning' | 'info' }> = {
  admin: { label: '管理员', type: 'danger' },
  editor: { label: '编辑', type: 'warning' },
  member: { label: '普通用户', type: 'info' },
}

function roleMeta(role: string) {
  return ROLE_MAP[role] ?? { label: role || '未知', type: 'info' as const }
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

async function loadUsers() {
  loading.value = true
  const res = await api_get_users({
    page: page.value,
    page_size: pageSize.value,
    keyword: filters.keyword.trim(),
    role: filters.role,
    status: filters.status,
  })
  if (res) {
    users.value = res.items
    total.value = res.total
  } else {
    users.value = []
    total.value = 0
  }
  loading.value = false
}

async function loadStats() {
  const [all, active, disabled, admins] = await Promise.all([
    api_get_users({ page: 1, page_size: 1 }, true),
    api_get_users({ page: 1, page_size: 1, status: 'active' }, true),
    api_get_users({ page: 1, page_size: 1, status: 'disabled' }, true),
    api_get_users({ page: 1, page_size: 1, role: 'admin' }, true),
  ])
  stats.total = all?.total ?? 0
  stats.active = active?.total ?? 0
  stats.disabled = disabled?.total ?? 0
  stats.admin = admins?.total ?? 0
}

function applyFilters() {
  page.value = 1
  loadUsers()
}

function resetFilters() {
  filters.keyword = ''
  filters.role = ''
  filters.status = ''
  page.value = 1
  loadUsers()
}

function handleSizeChange() {
  page.value = 1
  loadUsers()
}

function openDetail(row: PanelUser) {
  activeUser.value = row
  detailVisible.value = true
}

function openEdit(row: PanelUser) {
  activeUser.value = row
  form.account = row.account
  form.username = row.username
  form.email = row.email
  form.role = row.role
  form.bio = row.bio ?? ''
  formVisible.value = true
}

function editFromDetail() {
  if (!activeUser.value) return
  detailVisible.value = false
  openEdit(activeUser.value)
}

async function saveUser() {
  const username = form.username.trim()
  const email = form.email.trim()
  if (!username) {
    ElMessage.warning('请输入用户名')
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    ElMessage.warning('请输入有效的邮箱地址')
    return
  }

  saving.value = true
  const res = await api_update_user(form.account, {
    username,
    email,
    role: form.role,
    bio: form.bio.trim(),
  })
  saving.value = false
  if (res === null) return

  ElMessage.success('用户资料已更新')
  formVisible.value = false
  await reload()
}

async function toggleStatus(row: PanelUser) {
  const next: UserStatus = row.status === 'active' ? 'disabled' : 'active'
  if (next === 'disabled') {
    try {
      await ElMessageBox.confirm(
        `确认禁用用户「${row.username}」？禁用后该账户将无法登录。`,
        '禁用用户',
        { confirmButtonText: '确认禁用', cancelButtonText: '取消', type: 'warning' },
      )
    } catch {
      return
    }
  }
  const res = await api_update_user_status(row.account, next)
  if (res === null) return
  ElMessage.success(next === 'disabled' ? '用户已禁用' : '用户已启用')
  await reload()
}

async function removeUser(row: PanelUser) {
  try {
    await ElMessageBox.confirm(
      `确认删除用户「${row.username}」？删除后不可恢复。`,
      '删除用户',
      { confirmButtonText: '确认删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  const res = await api_delete_user(row.account)
  if (res === null) return
  ElMessage.success('用户已删除')
  if (users.value.length === 1 && page.value > 1) page.value -= 1
  await reload()
}

async function reload() {
  await Promise.all([loadUsers(), loadStats()])
}

watch(
  () => [filters.keyword, filters.role, filters.status],
  () => {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(applyFilters, 320)
  },
)

onMounted(reload)
onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
.user-detail__head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
}
.user-detail__name {
  font-size: 1.1rem;
  font-weight: 600;
}
.user-detail__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 0.82rem;
  color: var(--ink-3);
}
.user-detail__desc :deep(.el-descriptions__label) {
  width: 100px;
}
</style>