<template>
  <main class="admin-page">
    <div class="admin-page__container">
      <AdminPageHeader
        eyebrow="PANEL · SETTINGS"
        title="系统设置"
        description="站点信息、注册策略与运行状态统一在这里维护。表单演示了分组卡片、开关项与保存反馈的常见写法。"
      >
        <template #actions>
          <el-button v-if="USE_MOCK" :icon="RefreshLeft" @click="resetDemo">重置演示数据</el-button>
          <el-button :icon="Refresh" :loading="loading" @click="loadSettings">重新加载</el-button>
          <el-button type="primary" :icon="Check" :loading="saving" @click="saveSettings">
            保存设置
          </el-button>
        </template>
      </AdminPageHeader>

      <el-alert
        v-if="settings.maintenance_mode"
        class="settings-alert"
        type="warning"
        :closable="false"
        show-icon
        title="维护模式已开启"
        description="开启后前台站点会展示维护提示，请确认已完成相关操作后再保持该状态。"
      />

      <div v-loading="loading" element-loading-text="加载中…" class="settings-body">
        <el-form label-position="top" class="admin-form settings-form">
          <el-card shadow="never" class="admin-panel-card">
            <div class="settings-card__head">
              <div>
                <div class="admin-panel-card__title">站点信息</div>
                <p class="settings-card__desc">用于页面标题、页脚与系统通知中的站点基础信息。</p>
              </div>
              <el-icon class="settings-card__icon"><OfficeBuilding /></el-icon>
            </div>

            <div class="settings-grid">
              <el-form-item label="站点名称">
                <el-input v-model="settings.site_name" maxlength="40" show-word-limit />
              </el-form-item>
              <el-form-item label="支持邮箱">
                <el-input v-model="settings.support_email" placeholder="contact@example.com" />
              </el-form-item>
            </div>

            <el-form-item label="站点描述">
              <el-input
                v-model="settings.site_description"
                type="textarea"
                :rows="3"
                maxlength="160"
                show-word-limit
              />
            </el-form-item>
          </el-card>

          <el-card shadow="never" class="admin-panel-card">
            <div class="settings-card__head">
              <div>
                <div class="admin-panel-card__title">注册与权限</div>
                <p class="settings-card__desc">控制新用户注册与内容审核策略。</p>
              </div>
              <el-icon class="settings-card__icon"><User /></el-icon>
            </div>

            <div class="settings-grid">
              <el-form-item label="默认用户角色">
                <el-select v-model="settings.default_role" style="width: 100%">
                  <el-option label="管理员" value="admin" />
                  <el-option label="编辑" value="editor" />
                  <el-option label="普通用户" value="member" />
                </el-select>
              </el-form-item>
              <el-form-item label="注册开关">
                <div class="switch-field">
                  <el-switch v-model="settings.allow_register" />
                  <span>{{ settings.allow_register ? '允许新用户注册' : '已关闭注册入口' }}</span>
                </div>
              </el-form-item>
              <el-form-item label="内容审核">
                <div class="switch-field">
                  <el-switch v-model="settings.review_required" />
                  <span>{{ settings.review_required ? '内容发布前需要审核' : '内容可直接发布' }}</span>
                </div>
              </el-form-item>
            </div>
          </el-card>

          <el-card shadow="never" class="admin-panel-card">
            <div class="settings-card__head">
              <div>
                <div class="admin-panel-card__title">运行状态</div>
                <p class="settings-card__desc">维护模式通常用于数据库迁移或版本升级期间。</p>
              </div>
              <el-icon class="settings-card__icon"><SetUp /></el-icon>
            </div>

            <div class="switch-field switch-field--large">
              <el-switch v-model="settings.maintenance_mode" />
              <div>
                <div class="switch-field__title">维护模式</div>
                <div class="switch-field__desc">开启后前台会暂停服务并展示维护说明。</div>
              </div>
            </div>
          </el-card>

          <el-card shadow="never" class="admin-panel-card">
            <div class="settings-card__head">
              <div>
                <div class="admin-panel-card__title">环境信息</div>
                <p class="settings-card__desc">来自构建环境变量，便于排查部署问题。</p>
              </div>
              <el-icon class="settings-card__icon"><Monitor /></el-icon>
            </div>

            <el-descriptions :column="2" border class="admin-detail-list">
              <el-descriptions-item label="运行模式">
                <el-tag :type="USE_MOCK ? 'warning' : 'success'" effect="plain" round size="small">
                  {{ USE_MOCK ? 'Mock 演示' : '真实接口' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="前端版本">0.1.0</el-descriptions-item>
              <el-descriptions-item label="API 地址">
                {{ envInfo.apiBaseUrl }}
              </el-descriptions-item>
              <el-descriptions-item label="SSO 地址">
                {{ envInfo.ssoBaseUrl }}
              </el-descriptions-item>
              <el-descriptions-item label="Cookie 前缀">
                {{ envInfo.cookiePrefix }}
              </el-descriptions-item>
              <el-descriptions-item label="构建模式">
                {{ envInfo.mode }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-form>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  Check,
  Monitor,
  OfficeBuilding,
  Refresh,
  RefreshLeft,
  SetUp,
  User,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AdminPageHeader from '@components/AdminPageHeader.vue'
import {
  api_get_settings,
  api_reset_demo_data,
  api_save_settings,
  type PanelSettings,
  type UserRole,
} from '@api/panel'
import { USE_MOCK } from '@api/_service'

const loading = ref(false)
const saving = ref(false)

const envInfo = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '未配置',
  ssoBaseUrl: import.meta.env.VITE_SSO_BASE_URL || '未配置',
  cookiePrefix: import.meta.env.VITE_COOKIE_PREFIX || '（无）',
  mode: import.meta.env.MODE,
}

const settings = reactive<PanelSettings>({
  site_name: '',
  site_description: '',
  support_email: '',
  default_role: 'member',
  allow_register: true,
  review_required: true,
  maintenance_mode: false,
})

function applySettings(data: PanelSettings) {
  settings.site_name = data.site_name
  settings.site_description = data.site_description
  settings.support_email = data.support_email
  settings.default_role = data.default_role as UserRole
  settings.allow_register = data.allow_register
  settings.review_required = data.review_required
  settings.maintenance_mode = data.maintenance_mode
}

async function loadSettings() {
  loading.value = true
  const res = await api_get_settings()
  if (res) applySettings(res)
  loading.value = false
}

async function saveSettings() {
  const siteName = settings.site_name.trim()
  const email = settings.support_email.trim()
  if (!siteName) {
    ElMessage.warning('请输入站点名称')
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    ElMessage.warning('请输入有效的支持邮箱')
    return
  }

  saving.value = true
  const res = await api_save_settings({
    ...settings,
    site_name: siteName,
    site_description: settings.site_description.trim(),
    support_email: email,
  })
  saving.value = false
  if (!res) return

  applySettings(res)
  ElMessage.success('系统设置已保存')
}

async function resetDemo() {
  try {
    await ElMessageBox.confirm(
      '确认把演示数据恢复到初始状态？用户、内容与分类的修改都会丢失。',
      '重置演示数据',
      { confirmButtonText: '确认重置', cancelButtonText: '取消', type: 'warning' },
    )
  } catch {
    return
  }
  await api_reset_demo_data()
  ElMessage.success('演示数据已重置')
  await loadSettings()
}

onMounted(loadSettings)
</script>

<style scoped>
.settings-alert {
  margin-top: 24px;
}
.settings-body {
  margin-top: 24px;
}
.settings-form {
  max-width: 980px;
}
.settings-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}
.settings-card__desc {
  margin-top: 4px;
  font-size: 0.82rem;
  color: var(--ink-3);
}
.settings-card__icon {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: 18px;
}
.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 20px;
  margin-top: 8px;
}
.switch-field {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
  font-size: 0.88rem;
  color: var(--ink-2);
}
.switch-field--large {
  align-items: flex-start;
  margin-top: 8px;
}
.switch-field--large :deep(.el-switch) {
  margin-top: 2px;
}
.switch-field__title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink);
}
.switch-field__desc {
  margin-top: 2px;
  font-size: 0.8rem;
  color: var(--ink-3);
}

@media (max-width: 720px) {
  .settings-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>