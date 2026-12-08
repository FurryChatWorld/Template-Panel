<template>
  <main class="admin-page">
    <div class="admin-page__container">
      <AdminPageHeader
        eyebrow="PANEL · OVERVIEW"
        title="数据概览"
        description="汇总当前站点的用户规模、内容状态与近期动态。模版默认使用本地 Mock 数据，接入真实后端后会自动切换为接口数据。"
      >
        <template #actions>
          <el-button :icon="Refresh" :loading="loading" @click="loadData">刷新数据</el-button>
          <el-button type="primary" :icon="Plus" @click="router.push('/articles')">
            管理内容
          </el-button>
        </template>
      </AdminPageHeader>

      <el-alert
        v-if="USE_MOCK"
        class="mock-alert"
        type="info"
        :closable="false"
        show-icon
        title="当前为 Mock 演示模式"
        description="无需后端即可体验全部交互。修改 .env 中的 VITE_USE_MOCK=false 并填写 VITE_API_BASE_URL 即可接入真实接口。"
      />

      <div v-loading="loading" element-loading-text="加载中…" class="dashboard-body">
        <div class="admin-stat-grid">
          <StatCard
            label="用户总数"
            :value="formatNumber(dashboard?.total_users)"
            suffix="人"
            :note="`近 30 天新增 ${dashboard?.user_growth ?? 0} 人`"
            :icon="User"
            tone="blue"
          />
          <StatCard
            label="活跃用户"
            :value="formatNumber(dashboard?.active_users)"
            suffix="人"
            note="当前账号状态正常的用户"
            :icon="CircleCheck"
            tone="green"
          />
          <StatCard
            label="内容总数"
            :value="formatNumber(dashboard?.total_articles)"
            suffix="篇"
            :note="`累计阅读 ${formatNumber(dashboard?.total_views)}`"
            :icon="Document"
            tone="purple"
          />
          <StatCard
            label="待审核内容"
            :value="formatNumber(dashboard?.pending_articles)"
            suffix="篇"
            note="需要管理员处理的内容"
            :icon="Warning"
            tone="orange"
          />
        </div>

        <el-card shadow="never" class="admin-panel-card trend-card">
          <div class="card-head">
            <div>
              <div class="admin-panel-card__title">内容更新趋势</div>
              <p class="card-desc">最近 30 天每日内容创建 / 更新数量</p>
            </div>
            <span class="card-meta">
              区间合计：{{ trendTotal }} · 单日峰值：{{ trendPeak }}
            </span>
          </div>

          <div v-if="trendHasData" class="trend-chart">
            <div class="trend-chart__body">
              <div class="trend-y-axis">
                <span
                  v-for="label in trendYAxisLabels"
                  :key="`${label.y}-${label.value}`"
                  :style="{ top: `${label.y}%` }"
                >
                  {{ label.value }}
                </span>
              </div>

              <div class="trend-plot" @mouseleave="hoverIndex = null">
                <svg
                  class="trend-svg"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="内容更新趋势曲线"
                >
                  <defs>
                    <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style="stop-color: var(--accent); stop-opacity: 0.28" />
                      <stop offset="100%" style="stop-color: var(--accent); stop-opacity: 0.02" />
                    </linearGradient>
                  </defs>
                  <line
                    v-for="line in trendGridLines"
                    :key="line"
                    x1="2"
                    :y1="line"
                    x2="98"
                    :y2="line"
                    class="trend-grid-line"
                    vector-effect="non-scaling-stroke"
                  />
                  <path :d="trendAreaPath" fill="url(#trend-fill)" />
                  <path :d="trendLinePath" class="trend-line" vector-effect="non-scaling-stroke" />
                </svg>

                <div class="trend-hover-layer">
                  <span
                    v-for="(_, index) in trendPoints"
                    :key="index"
                    class="trend-hover-zone"
                    @mouseenter="hoverIndex = index"
                  ></span>
                </div>

                <template v-if="hoveredPoint">
                  <div class="trend-guide" :style="{ left: `${hoveredPoint.x}%` }"></div>
                  <div
                    class="trend-dot"
                    :style="{ left: `${hoveredPoint.x}%`, top: `${hoveredPoint.y}%` }"
                  ></div>
                  <div
                    class="trend-tooltip"
                    :class="{ 'is-low': hoveredPoint.y < 30 }"
                    :style="{
                      left: `${Math.min(92, Math.max(8, hoveredPoint.x))}%`,
                      top: `${hoveredPoint.y}%`,
                    }"
                  >
                    <span class="trend-tooltip__date">{{ hoveredPoint.date }}</span>
                    <strong>{{ hoveredPoint.count }} 条</strong>
                  </div>
                </template>
              </div>
            </div>
            <div class="trend-axis trend-x-axis">
              <span v-for="item in trendAxisLabels" :key="item.date">{{ item.label }}</span>
            </div>
          </div>
          <el-empty v-else description="最近 30 天暂无内容数据" :image-size="72" />
        </el-card>

        <div class="admin-split">
          <el-card shadow="never" class="admin-panel-card">
            <div class="card-head">
              <div>
                <div class="admin-panel-card__title">内容状态分布</div>
                <p class="card-desc">按当前内容审核状态统计</p>
              </div>
              <span class="card-meta">共 {{ dashboard?.total_articles ?? 0 }} 篇</span>
            </div>

            <div class="distribution">
              <div v-for="item in distribution" :key="item.key" class="distribution__row">
                <div class="distribution__label">
                  <span class="distribution__dot" :style="{ background: item.color }"></span>
                  <span>{{ item.label }}</span>
                </div>
                <el-progress
                  :percentage="item.percent"
                  :stroke-width="12"
                  :show-text="false"
                  :color="item.color"
                />
                <span class="distribution__value">{{ item.value }} 篇</span>
              </div>
            </div>
          </el-card>

          <el-card shadow="never" class="admin-panel-card">
            <div class="card-head">
              <div>
                <div class="admin-panel-card__title">近期动态</div>
                <p class="card-desc">用户注册与内容变更记录</p>
              </div>
              <el-button text type="primary" @click="router.push('/users')">查看用户</el-button>
            </div>

            <el-timeline v-if="activities.length" class="activity-timeline">
              <el-timeline-item
                v-for="item in activities"
                :key="item.id"
                :timestamp="formatRelativeTime(item.time)"
                :color="activityColor(item.type)"
                placement="top"
              >
                <div class="activity__title">{{ item.title }}</div>
                <div class="activity__desc">{{ item.description }} · {{ item.actor }}</div>
              </el-timeline-item>
            </el-timeline>
            <el-empty v-else description="暂无动态" :image-size="64" />
          </el-card>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { CircleCheck, Document, Plus, Refresh, User, Warning } from '@element-plus/icons-vue'
import AdminPageHeader from '@components/AdminPageHeader.vue'
import StatCard from '@components/StatCard.vue'
import {
  api_get_activities,
  api_get_dashboard,
  api_get_trend,
  type ActivityItem,
  type DashboardData,
  type TrendPoint,
} from '@api/panel'
import { USE_MOCK } from '@api/_service'
import { formatNumber, formatRelativeTime } from '@utils/format'

const router = useRouter()

const loading = ref(false)
const dashboard = ref<DashboardData | null>(null)
const trendItems = ref<TrendPoint[]>([])
const activities = ref<ActivityItem[]>([])
const hoverIndex = ref<number | null>(null)

const trendTotal = computed(() =>
  trendItems.value.reduce((sum, item) => sum + item.count, 0),
)
const trendPeak = computed(() =>
  trendItems.value.reduce((peak, item) => Math.max(peak, item.count), 0),
)
const trendHasData = computed(() => trendTotal.value > 0)
const trendGridLines = [8, 37.33, 66.67, 96]

const trendPoints = computed(() => {
  const items = trendItems.value
  if (!items.length) return []
  const max = Math.max(1, trendPeak.value)
  return items.map((item, index) => {
    const x = items.length === 1 ? 50 : 2 + (index / (items.length - 1)) * 96
    const y = 96 - (item.count / max) * 88
    return { ...item, x, y }
  })
})

const hoveredPoint = computed(() => {
  if (hoverIndex.value === null) return null
  return trendPoints.value[hoverIndex.value] ?? null
})

const trendLinePath = computed(() => {
  const points = trendPoints.value
  const first = points[0]
  if (!first) return ''
  let path = `M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`
  for (let index = 1; index < points.length; index += 1) {
    const prev = points[index - 1]
    const current = points[index]
    if (!prev || !current) continue
    const midX = ((prev.x + current.x) / 2).toFixed(2)
    path += ` C ${midX} ${prev.y.toFixed(2)}, ${midX} ${current.y.toFixed(2)}, ${current.x.toFixed(2)} ${current.y.toFixed(2)}`
  }
  return path
})

const trendAreaPath = computed(() =>
  trendPoints.value.length ? `${trendLinePath.value} L 98 96 L 2 96 Z` : '',
)

const trendYAxisLabels = computed(() => {
  const peak = trendPeak.value
  const candidates = [
    { value: peak, y: 8 },
    { value: Math.round((peak * 2) / 3), y: 37.33 },
    { value: Math.round(peak / 3), y: 66.67 },
    { value: 0, y: 96 },
  ]
  const seen = new Set<number>()
  return candidates.filter((item) => {
    if (seen.has(item.value)) return false
    seen.add(item.value)
    return true
  })
})

const trendAxisLabels = computed(() => {
  const items = trendItems.value
  if (!items.length) return []
  const indexes = Array.from(
    new Set([
      0,
      Math.floor((items.length - 1) / 4),
      Math.floor((items.length - 1) / 2),
      Math.floor(((items.length - 1) * 3) / 4),
      items.length - 1,
    ]),
  )
  return indexes
    .map((index) => {
      const item = items[index]
      return item ? { date: item.date, label: item.date.slice(5) } : null
    })
    .filter((item): item is { date: string; label: string } => item !== null)
})

const distribution = computed(() => {
  const stats = dashboard.value
  const total = stats?.total_articles ?? 0
  const published = stats?.published_articles ?? 0
  const pending = stats?.pending_articles ?? 0
  const drafts = Math.max(total - published - pending, 0)
  const percent = (value: number) => (total ? Math.round((value / total) * 100) : 0)
  return [
    { key: 'published', label: '已发布', value: published, percent: percent(published), color: '#2f9e44' },
    { key: 'pending', label: '待审核', value: pending, percent: percent(pending), color: '#f08c00' },
    { key: 'draft', label: '草稿 / 其他', value: drafts, percent: percent(drafts), color: '#868e96' },
  ]
})

function activityColor(type: ActivityItem['type']) {
  if (type === 'user') return '#0071e3'
  if (type === 'article') return '#2f9e44'
  return '#868e96'
}

async function loadData() {
  loading.value = true
  const [overview, trend, feed] = await Promise.all([
    api_get_dashboard(),
    api_get_trend(30),
    api_get_activities(true),
  ])
  dashboard.value = overview
  trendItems.value = trend ?? []
  activities.value = feed ?? []
  loading.value = false
}

onMounted(loadData)
</script>

<style scoped>
.mock-alert {
  margin-top: 24px;
}
.dashboard-body {
  min-height: 360px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.card-desc {
  margin-top: 4px;
  font-size: 0.82rem;
  color: var(--ink-3);
}
.card-meta {
  flex-shrink: 0;
  font-size: 0.78rem;
  color: var(--ink-3);
}

/* ---------- 趋势图 ---------- */
.trend-card {
  margin-top: 20px;
}
.trend-chart {
  margin-top: 18px;
}
.trend-chart__body {
  display: flex;
  align-items: stretch;
}
.trend-y-axis {
  position: relative;
  flex: 0 0 44px;
  height: 220px;
}
.trend-y-axis span {
  position: absolute;
  right: 8px;
  transform: translateY(-50%);
  font-size: 0.72rem;
  color: var(--ink-3);
}
.trend-y-axis span:first-child {
  color: var(--accent);
  font-weight: 600;
}
.trend-plot {
  flex: 1;
  min-width: 0;
  position: relative;
}
.trend-svg {
  display: block;
  width: 100%;
  height: 220px;
  overflow: visible;
}
.trend-hover-layer {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
}
.trend-hover-zone {
  flex: 1;
  height: 100%;
}
.trend-guide {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 2;
  border-left: 1px dashed var(--ink-3);
  opacity: 0.6;
  pointer-events: none;
}
.trend-dot {
  position: absolute;
  z-index: 3;
  width: 9px;
  height: 9px;
  border: 2px solid var(--paper);
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 24%, transparent);
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.trend-tooltip {
  position: absolute;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--paper);
  box-shadow: 0 10px 28px -14px rgba(0, 20, 40, 0.35);
  white-space: nowrap;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 14px));
}
.trend-tooltip.is-low {
  transform: translate(-50%, 14px);
}
.trend-tooltip__date {
  font-size: 0.72rem;
  color: var(--ink-3);
}
.trend-tooltip strong {
  font-size: 0.86rem;
  color: var(--ink);
}
.trend-grid-line {
  stroke: var(--line);
  stroke-width: 1;
  stroke-dasharray: 4 6;
}
.trend-line {
  fill: none;
  stroke: var(--accent);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.trend-axis {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 0.74rem;
  color: var(--ink-3);
}
.trend-x-axis {
  padding-left: 44px;
}

/* ---------- 状态分布 ---------- */
.distribution {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 24px;
}
.distribution__row {
  display: grid;
  grid-template-columns: 108px minmax(0, 1fr) 72px;
  align-items: center;
  gap: 16px;
}
.distribution__label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: var(--ink-2);
}
.distribution__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.distribution__value {
  text-align: right;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--ink);
}

/* ---------- 动态 ---------- */
.activity-timeline {
  margin-top: 22px;
  padding-left: 4px;
}
.activity__title {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--ink);
  line-height: 1.5;
}
.activity__desc {
  margin-top: 2px;
  font-size: 0.78rem;
  color: var(--ink-3);
}

@media (max-width: 640px) {
  .card-head {
    flex-direction: column;
  }
  .distribution__row {
    grid-template-columns: 88px minmax(0, 1fr);
    gap: 8px 12px;
  }
  .distribution__value {
    grid-column: 2;
    text-align: left;
  }
}
</style>