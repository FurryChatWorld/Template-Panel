<template>
  <el-tag :type="meta.type" effect="plain" round size="small">{{ meta.label }}</el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type TagType = 'success' | 'warning' | 'danger' | 'info' | 'primary'

const props = defineProps<{
  status: string
  kind?: 'user' | 'article'
}>()

const USER_MAP: Record<string, { label: string; type: TagType }> = {
  active: { label: '正常', type: 'success' },
  disabled: { label: '已禁用', type: 'danger' },
}

const ARTICLE_MAP: Record<string, { label: string; type: TagType }> = {
  draft: { label: '草稿', type: 'info' },
  pending: { label: '待审核', type: 'warning' },
  published: { label: '已发布', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' },
}

const meta = computed(() => {
  const map = props.kind === 'article' ? ARTICLE_MAP : USER_MAP
  return map[props.status] ?? { label: props.status || '未知', type: 'info' as TagType }
})
</script>