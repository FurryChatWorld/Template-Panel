<template>
  <main class="admin-page">
    <div class="admin-page__container">
      <AdminPageHeader
        eyebrow="PANEL · CATEGORIES"
        title="分类管理"
        description="维护内容分类与展示配色。分类名称会同步到内容列表，删除前需先清空该分类下的内容。"
      >
        <template #actions>
          <el-button :icon="Refresh" :loading="loading" @click="loadCategories">刷新数据</el-button>
          <el-button type="primary" :icon="Plus" @click="openCreate">新增分类</el-button>
        </template>
      </AdminPageHeader>

      <div class="admin-stat-grid admin-stat-grid--three">
        <StatCard label="分类总数" :value="categories.length" suffix="个" note="当前可用的内容分类" :icon="FolderOpened" tone="blue" />
        <StatCard label="已归档内容" :value="formatNumber(totalArticles)" suffix="篇" note="所有分类下的内容总量" :icon="Document" tone="green" />
        <StatCard
          label="最大分类"
          :value="largestCategory?.name || '-'"
          :note="largestCategory ? `${largestCategory.article_count} 篇内容` : '暂无分类'"
          :icon="TrendCharts"
          tone="purple"
        />
      </div>

      <el-card shadow="never" class="admin-toolbar">
        <div class="admin-toolbar__row">
          <el-input
            v-model="keyword"
            class="admin-search"
            placeholder="搜索分类名称 / 标识"
            clearable
            :prefix-icon="Search"
          />
          <span class="admin-count">共 {{ filteredCategories.length }} 个分类</span>
        </div>
      </el-card>

      <div v-loading="loading" element-loading-text="加载中…" class="admin-body">
        <div v-if="filteredCategories.length" class="category-grid">
          <el-card
            v-for="category in filteredCategories"
            :key="category.id"
            shadow="never"
            class="category-card"
            :style="{ '--category-color': category.color }"
          >
            <div class="category-card__top">
              <span class="category-card__dot"></span>
              <el-dropdown trigger="click" @command="(command: string) => handleCommand(command, category)">
                <el-button text :icon="MoreFilled" circle />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">编辑分类</el-dropdown-item>
                    <el-dropdown-item command="delete" divided>删除分类</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div class="category-card__name">{{ category.name }}</div>
            <div class="category-card__slug">/{{ category.slug }}</div>
            <p class="category-card__desc">{{ category.description || '暂无描述' }}</p>
            <div class="category-card__footer">
              <el-tag effect="plain" round size="small">{{ category.article_count }} 篇内容</el-tag>
              <el-button text type="primary" size="small" @click="openEdit(category)">编辑</el-button>
            </div>
          </el-card>
        </div>
        <el-empty v-else description="暂无符合条件的分类" />
      </div>
    </div>

    <el-drawer
      v-model="formVisible"
      size="min(520px, 100vw)"
      :title="formMode === 'create' ? '新增分类' : '编辑分类'"
      :close-on-click-modal="false"
    >
      <el-form label-position="top" class="admin-form">
        <el-form-item label="分类名称">
          <el-input v-model="form.name" maxlength="16" show-word-limit placeholder="例如：站点公告" />
        </el-form-item>
        <el-form-item label="分类标识">
          <el-input v-model="form.slug" maxlength="32" placeholder="英文小写，例如：notice">
            <template #prepend>/</template>
          </el-input>
        </el-form-item>
        <el-form-item label="展示颜色">
          <div class="color-field">
            <el-color-picker v-model="form.color" />
            <el-input v-model="form.color" maxlength="9" placeholder="#0071e3" />
          </div>
        </el-form-item>
        <el-form-item label="分类描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            maxlength="120"
            show-word-limit
            placeholder="选填，用于说明该分类的收录范围"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveCategory">
          {{ formMode === 'create' ? '确认新增' : '保存修改' }}
        </el-button>
      </template>
    </el-drawer>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  Document,
  FolderOpened,
  MoreFilled,
  Plus,
  Refresh,
  Search,
  TrendCharts,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AdminPageHeader from '@components/AdminPageHeader.vue'
import StatCard from '@components/StatCard.vue'
import {
  api_create_category,
  api_delete_category,
  api_get_categories,
  api_update_category,
  type PanelCategory,
} from '@api/panel'
import { formatNumber } from '@utils/format'

const loading = ref(false)
const saving = ref(false)
const categories = ref<PanelCategory[]>([])
const keyword = ref('')

const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = reactive({
  id: 0,
  name: '',
  slug: '',
  color: '#0071e3',
  description: '',
})

const filteredCategories = computed(() => {
  const value = keyword.value.trim().toLowerCase()
  if (!value) return categories.value
  return categories.value.filter((category) =>
    [category.name, category.slug, category.description].some((item) =>
      item.toLowerCase().includes(value),
    ),
  )
})

const totalArticles = computed(() =>
  categories.value.reduce((sum, category) => sum + category.article_count, 0),
)

const largestCategory = computed(() => {
  return [...categories.value].sort((a, b) => b.article_count - a.article_count)[0] ?? null
})

async function loadCategories() {
  loading.value = true
  const res = await api_get_categories()
  categories.value = res ?? []
  loading.value = false
}

function openCreate() {
  formMode.value = 'create'
  form.id = 0
  form.name = ''
  form.slug = ''
  form.color = '#0071e3'
  form.description = ''
  formVisible.value = true
}

function openEdit(category: PanelCategory) {
  formMode.value = 'edit'
  form.id = category.id
  form.name = category.name
  form.slug = category.slug
  form.color = category.color
  form.description = category.description
  formVisible.value = true
}

function handleCommand(command: string, category: PanelCategory) {
  if (command === 'edit') {
    openEdit(category)
    return
  }
  if (command === 'delete') {
    removeCategory(category)
  }
}

async function saveCategory() {
  const name = form.name.trim()
  const slug = form.slug.trim().toLowerCase()
  if (!name) {
    ElMessage.warning('请输入分类名称')
    return
  }
  if (!/^[a-z0-9-]{2,32}$/.test(slug)) {
    ElMessage.warning('分类标识需为 2 - 32 位小写字母、数字或连字符')
    return
  }

  saving.value = true
  const payload = {
    name,
    slug,
    color: form.color || '#0071e3',
    description: form.description.trim(),
  }
  const res =
    formMode.value === 'create'
      ? await api_create_category(payload)
      : await api_update_category(form.id, payload)
  saving.value = false
  if (res === null) return

  ElMessage.success(formMode.value === 'create' ? '分类已新增' : '分类已更新')
  formVisible.value = false
  await loadCategories()
}

async function removeCategory(category: PanelCategory) {
  try {
    await ElMessageBox.confirm(
      `确认删除分类「${category.name}」？该分类下当前有 ${category.article_count} 篇内容。`,
      '删除分类',
      { confirmButtonText: '确认删除', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  const res = await api_delete_category(category.id)
  if (res === null) return
  ElMessage.success('分类已删除')
  await loadCategories()
}

onMounted(loadCategories)
</script>

<style scoped>
.admin-stat-grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.category-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.category-card {
  position: relative;
  overflow: hidden;
  border-color: var(--line);
}
.category-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--category-color, var(--accent));
}
.category-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.category-card__dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--category-color, var(--accent));
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--category-color, var(--accent)) 14%, transparent);
}
.category-card__name {
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.category-card__slug {
  margin-top: 2px;
  font-size: 0.76rem;
  color: var(--ink-3);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.category-card__desc {
  min-height: 44px;
  margin-top: 12px;
  font-size: 0.84rem;
  line-height: 1.6;
  color: var(--ink-2);
}
.category-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.color-field {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.color-field :deep(.el-color-picker) {
  flex-shrink: 0;
}

@media (max-width: 1100px) {
  .category-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .admin-stat-grid--three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 700px) {
  .category-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 560px) {
  .admin-stat-grid--three {
    grid-template-columns: 1fr;
  }
}
</style>