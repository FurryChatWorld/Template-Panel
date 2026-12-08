import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import ElementPlus from 'element-plus'
import DashboardView from '../DashboardView.vue'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { template: '<div />' } }],
  })
}

describe('DashboardView', () => {
  it('加载 Mock 数据后渲染概览指标', async () => {
    const router = createTestRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(DashboardView, {
      global: {
        plugins: [ElementPlus, router],
      },
    })

    // Mock 层模拟 260ms 网络延迟
    await new Promise((resolve) => setTimeout(resolve, 420))

    expect(wrapper.text()).toContain('数据概览')
    expect(wrapper.text()).toContain('用户总数')
    expect(wrapper.text()).toContain('当前为 Mock 演示模式')
    expect(wrapper.findAll('.stat-card').length).toBe(4)
  })
})