<template>
  <div class="not-found-container">
    <el-card class="not-found-card" shadow="always">
      <div class="status-code">404</div>
      <h1>页面不存在</h1>
      <p class="description">
        你访问的页面可能已被移动或删除，返回数据概览继续操作吧。
      </p>
      <div class="actions">
        <el-button @click="router.push('/login')">去登录</el-button>
        <el-button type="primary" @click="router.push('/')">返回数据概览</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
  max-width: 600px;
  width: 100%;
  margin: 0 auto;
  padding: 24px;
}
.not-found-card {
  width: 100%;
  padding: 32px 20px;
  text-align: center;
}
.status-code {
  color: var(--accent);
  font-size: 72px;
  font-weight: 700;
  line-height: 1;
  margin-bottom: 16px;
}
h1 {
  color: var(--ink);
  font-size: 28px;
  margin-bottom: 12px;
}
.description {
  color: var(--ink-2);
  font-size: 14px;
  line-height: 1.6;
  margin: 0 auto 24px;
  max-width: 460px;
  overflow-wrap: anywhere;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}
@media (max-width: 768px) {
  .status-code {
    font-size: 56px;
  }
  h1 {
    font-size: 24px;
  }
}
</style>