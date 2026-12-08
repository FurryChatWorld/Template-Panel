<template>
  <main class="admin-page">
    <div class="admin-page__container">
      <AdminPageHeader
        eyebrow="PANEL · ARTICLES"
        title="内容管理"
        description="内容的创建、编辑、审核与下线都在这里完成。列表支持关键词、分类与状态筛选，并演示了抽屉式编辑表单。"
      >
        <template #actions>
          <el-button :icon="Refresh" :loading="loading" @click="reload">刷新数据</el-button>
          <el-button type="primary" :icon="Plus" @click="openCreate">新建内容</el-button>
        </template>
      </AdminPageHeader>

      <div class="admin-stat-grid">
        <StatCard label="内容总数" :value="formatNumber(stats.total)" suffix="篇" note="全部创建的内容" :icon="Document" tone="blue" />
        <StatCard label="已发布" :value="formatNumber(stats.published)" suffix="篇" note="前台可见的内容" :icon="CircleCheck" tone="green" />
        <StatCard label="待审核" :value="formatNumber(stats.pending)" suffix="篇" note="等待管理员处理" :icon="Clock" tone="orange" />
        <StatCard label="草稿" :value="formatNumber(stats.draft)" suffix="篇" note="尚未提交审核" :icon="EditPen" tone="purple" />
      </div>

      <el-card shadow="never" class="admin-toolbar">
        <div class="admin-toolbar__row">
          <el-input
            v-model="filters.keyword"
            class="admin-search"
            placeholder="搜索标题 / 摘要 / 作者"
            clearable
            :prefix-icon="Search"
          />
          <el-select v-model="filters.category" class="admin-filter" placeholder="分类">
            <el-option label="全部分类" value="" />
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.name"
            />
          </el-select>
          <el-select v-model="filters.status" class="admin-filter" placeholder="状态">
            <el-option label="全部状态" value="" />
            <el-option label="已发布" value="published" />
            <el-option label="待审核" value="pending" />
            <el-option label="草稿" value="draft" />
            <el-option label="已驳回" value="rejected" />
          </el-select>
          <el-button @click="resetFilters">重置筛选</el-button>
          <span class="admin-count">共 {{ total }} 篇内容</span>
        </div>
      </el-card>

      <div v-loading="loading" element-loading-text="加载中…" class="admin-body">
        <el-card v-if="articles.length" shadow="never" class="admin-table-card">
          <el-table :data="articles" style="width: 100%" @row-click="openDetail">
            <el-table-column label="内容" min-width="320">
              <template #default="{ row }">
                <div class="article-cell">
                  <span class="article-icon">
                    <el-icon><Document /></el-icon>
                  </span>
                  <div class="admin-cell__meta">
                    <span class="admin-cell__title">{{ row.title }}</span>
                    <span class="admin-cell__sub">#{{ row.id }} · {{ row.summary }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="分类" width="140">
              <template #default="{ row }">
                <el-tag
                  effect="plain"
                  round
                  size="small"
                  :style="categoryStyle(row.category)"
                >
                  {{ row.category }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="author" label="作者" width="120">
              <template #default="{ row }">
                <span class="admin-muted">{{ row.author }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <StatusTag :status="row.status" kind="article" />
              </template>
            </el-table-column>
            <el-table-column label="阅读量" width="100">
              <template #default="{ row }">
                <span class="admin-muted">{{ formatNumber(row.views) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="更新时间" width="160">
              <template #default="{ row }">
                <span class="admin-muted">{{ formatTime(row.update_time) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="250" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
                <el-button text type="primary" size="small" @click.stop="openEdit(row)">编辑</el-button>
                <el-button
                  v-if="row.status !== 'published'"
                  text
                  type="success"
                  size="small"
                  @click.stop="reviewArticle(row, 'published')"
                >
                  通过
                </el-button>
                <el-button
                  v-if="row.status === 'pending'"
                  text
                  type="warning"
                  size="small"
                  @click.stop="reviewArticle(row, 'rejected')"
                >
                  驳回
                </el-button>
                <el-button text type="danger" size="small" @click.stop="removeArticle(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
        <el-empty v-else description="暂无符合条件的内容" />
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
        @current-change="loadArticles"
        @size-change="handleSizeChange"
      />
    </div>

    <el-drawer v-model="detailVisible" size="min(720px, 100vw)" title="内容详情">
      <template v-if="activeArticle">
        <div class="article-detail__head">
          <div class="article-detail__icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="article-detail__meta">
            <div class="article-detail__title">{{ activeArticle.title }}</div>
            <div class="article-detail__sub">
              <el-tag effect="plain" round size="small" :style="categoryStyle(activeArticle.category)">
                {{ activeArticle.category }}
              </el-tag>
              <StatusTag :status="activeArticle.status" kind="article" />
              <span>{{ activeArticle.author }}</span>
            </div>
          </div>
        </div>

        <el-descriptions :column="2" border class="admin-detail-list">
          <el-descriptions-item label="内容 ID">#{{ activeArticle.id }}</el-descriptions-item>
          <el-descriptions-item label="阅读量">{{ formatNumber(activeArticle.views) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatTime(activeArticle.create_time) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatTime(activeArticle.update_time) }}</el-descriptions-item>
          <el-descriptions-item label="摘要" :span="2">
            {{ activeArticle.summary || '暂无摘要' }}
          </el-descriptions-item>
        </el-descriptions>

        <h3 class="section-title">正文内容</h3>
        <div class="admin-rich-text article-content" v-html="safeContent"></div>
      </template>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="activeArticle" type="primary" @click="editFromDetail">编辑内容</el-button>
      </template>
    </el-drawer>

    <el-drawer
      v-model="formVisible"
      size="min(720px, 100vw)"
      :title="formMode === 'create' ? '新建内容' : '编辑内容'"
      :close-on-click-modal="false"
    >
      <el-form label-position="top" class="admin-form">
        <el-form-item label="标题">
          <el-input
            v-model="form.title"
            maxlength="60"
            show-word-limit
            placeholder="请输入内容标题（3 - 60 个字符）"
          />
        </el-form-item>

        <div class="form-row">
          <el-form-item label="分类" class="form-row__item">
            <el-select v-model="form.category" placeholder="选择分类" style="width: 100%">
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.name"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态" class="form-row__item">
            <el-select v-model="form.status" style="width: 100%">
              <el-option label="草稿" value="draft" />
              <el-option label="提交审核" value="pending" />
              <el-option label="直接发布" value="published" />
            </el-select>
          </el-form-item>
        </div>

        <el-form-item label="摘要">
          <el-input
            v-model="form.summary"
            maxlength="120"
            show-word-limit
            placeholder="选填，列表与分享卡片会使用这段摘要"
          />
        </el-form-item>

        <el-form-item label="正文内容">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="14"
            maxlength="8000"
            show-word-limit
            resize="vertical"
            placeholder="支持 HTML / Markdown 文本，渲染前会经过 DOMPurify 白名单净化"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveArticle">
          {{ formMode === 'create' ? '确认创建' : '保存修改' }}
        </el-button>
      </template>
    </el-drawer>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  CircleCheck,
  Clock,
  Document,
  EditPen,
  Plus,
  Refresh,
  Search,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AdminPageHeader from '@components/AdminPageHeader.vue'
import StatCard from '@components/StatCard.vue'
import StatusTag from '@components/StatusTag.vue'
import {
  api_create_article,
  api_delete_article,
  api_get_articles,
  api_get_categories,
  api_review_article,
  api_update_article,
  type ArticleStatus,
  type PanelArticle,
  type PanelCategory,
} from '@api/panel'
import { DEFAULT_PAGE_SIZE } from '@config/app'
import { formatNumber, formatTime } from '@utils/format'
import { sanitizeRichText } from '@utils/sanitize'

const loading = ref(false)
const saving = ref(false)
const articles = ref<PanelArticle[]>([])
const categories = ref<PanelCategory[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(DEFAULT_PAGE_SIZE)

const filters = reactive<{
  keyword: string
  category: string
  status: ArticleStatus | ''
}>({
  keyword: '',
  category: '',
  status: '',
})

const stats = reactive({ total: 0, published: 0, pending: 0, draft: 0 })

const detailVisible = ref(false)
const activeArticle = ref<PanelArticle | null>(null)

const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = reactive<{
  id: number
  title: string
  summary: string
  content: string
  category: string
  status: ArticleStatus
}>({
  id: 0,
  title: '',
  summary: '',
  content: '',
  category: '',
  status: 'draft',
})

const categoryColorMap = computed(() => {
  const map: Record<string, string> = {}
  categories.value.forEach((item) => {
    map[item.name] = item.color
  })
  return map
})

function categoryStyle(name: string) {
  const color = categoryColorMap.value[name]
  if (!color) return {}
  return {
    color,
    borderColor: color,
    background: `color-mix(in srgb, ${color} 10%, transparent)`,
  }
}

const safeContent = computed(() =>
  activeArticle.value ? sanitizeRichText(activeArticle.value.content) : '',
)

let searchTimer: ReturnType<typeof setTimeout> | null = null

async function loadArticles() {
  loading.value = true
  const res = await api_get_articles({
    page: page.value,
    page_size: pageSize.value,
    keyword: filters.keyword.trim(),
    category: filters.category,
    status: filters.status,
  })
  if (res) {
    articles.value = res.items
    total.value = res.total
  } else {
    articles.value = []
    total.value = 0
  }
  loading.value = false
}

async function loadStats() {
  const [all, published, pending, draft] = await Promise.all([
    api_get_articles({ page: 1, page_size: 1 }, true),
    api_get_articles({ page: 1, page_size: 1, status: 'published' }, true),
    api_get_articles({ page: 1, page_size: 1, status: 'pending' }, true),
    api_get_articles({ page: 1, page_size: 1, status: 'draft' }, true),
  ])
  stats.total = all?.total ?? 0
  stats.published = published?.total ?? 0
  stats.pending = pending?.total ?? 0
  stats.draft = draft?.total ?? 0
}

async function loadCategories() {
  const res = await api_get_categories(true)
  categories.value = res ?? []
}

function applyFilters() {
  page.value = 1
  loadArticles()
}

function resetFilters() {
  filters.keyword = ''
  filters.category = ''
  filters.status = ''
  page.value = 1
  loadArticles()
}

function handleSizeChange() {
  page.value = 1
  loadArticles()
}

function openDetail(row: PanelArticle) {
  activeArticle.value = row
  detailVisible.value = true
}

function openCreate() {
  formMode.value = 'create'
  form.id = 0
  form.title = ''
  form.summary = ''
  form.content = ''
  form.category = categories.value[0]?.name ?? ''
  form.status = 'draft'
  formVisible.value = true
}

function openEdit(row: PanelArticle) {
  activeArticle.value = row
  formMode.value = 'edit'
  form.id = row.id
  form.title = row.title
  form.summary = row.summary
  form.content = row.content
  form.category = row.category
  form.status = row.status
  formVisible.value = true
}

function editFromDetail() {
  if (!activeArticle.value) return
  detailVisible.value = false
  openEdit(activeArticle.value)
}

function buildPayload() {
  const title = form.title.trim()
  const content = form.content.trim()
  if (title.length < 3) {
    ElMessage.warning('标题至少需要 3 个字符')
    return null
  }
  if (!form.category) {
    ElMessage.warning('请选择内容分类')
    return null
  }
  if (content.length < 3) {
    ElMessage.warning('正文内容至少需要 3 个字符')
    return null
  }
  return {
    title,
    summary: form.summary.trim(),
    content: form.content,
    category: form.category,
    status: form.status,
  }
}

async function saveArticle() {
  const payload = buildPayload()
  if (!payload) return

  saving.value = true
  const res =
    formMode.value === 'create'
      ? await api_create_article(payload)
      : await api_update_article(form.id, payload)
  saving.value = false
  if (res === null) return

  ElMessage.success(formMode.value === 'create' ? '内容已创建' : '内容已更新')
  formVisible.value = false
  if (formMode.value === 'create') page.value = 1
  await reload()
}

async function reviewArticle(row: PanelArticle, status: ArticleStatus) {
  const label = status === 'published' ? '通过审核并发布' : '驳回'
  try {
    await ElMessageBox.confirm(`确认${label}内容「${row.title}」？`, '审核内容', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: status === 'published' ? 'success' : 'warning',
    })
  } catch {
    return
  }
  const res = await api_review_article(row.id, status)
  if (res === null) return
  ElMessage.success(status === 'published' ? '内容已发布' : '内容已驳回')
  await reload()
}

async function removeArticle(row: PanelArticle) {
  try {
    await ElMessageBox.confirm(`确认删除内容「${row.title}」？删除后不可恢复。`, '删除内容', {
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    return
  }
  const res = await api_delete_article(row.id)
  if (res === null) return
  ElMessage.success('内容已删除')
  if (articles.value.length === 1 && page.value > 1) page.value -= 1
  await reload()
}

async function reload() {
  await Promise.all([loadArticles(), loadStats(), loadCategories()])
}

watch(
  () => [filters.keyword, filters.category, filters.status],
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
.article-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.article-icon {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: 18px;
}
.article-cell .admin-cell__meta {
  min-width: 0;
}
.article-cell .admin-cell__title,
.article-cell .admin-cell__sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-detail__head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--line);
}
.article-detail__icon {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: 24px;
}
.article-detail__meta {
  min-width: 0;
}
.article-detail__title {
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-word;
}
.article-detail__sub {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
  font-size: 0.8rem;
  color: var(--ink-3);
}
.section-title {
  margin: 24px 0 12px;
  font-size: 0.95rem;
  font-weight: 600;
}
.article-content {
  color: var(--ink);
  white-space: pre-wrap;
  word-break: break-word;
}

.form-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
}
.form-row__item {
  min-width: 0;
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>