import { beforeEach, describe, expect, it } from 'vitest'
import { mockApi, resetMockData } from '../mock'

describe('mock 数据层', () => {
  beforeEach(() => {
    localStorage.clear()
    resetMockData()
  })

  it('用户列表支持分页', async () => {
    const page = await mockApi.listUsers({ page: 2, page_size: 5 })
    expect(page.total).toBeGreaterThan(5)
    expect(page.items).toHaveLength(5)
    expect(page.page).toBe(2)
  })

  it('用户列表支持关键词与角色筛选', async () => {
    const result = await mockApi.listUsers({ keyword: 'furcw_001', page_size: 10 })
    expect(result.items).toHaveLength(1)
    expect(result.items[0]?.account).toBe('furcw_001')
  })

  it('内容创建后可以查询并删除', async () => {
    const created = await mockApi.createArticle({
      title: '测试内容',
      summary: '摘要',
      content: '正文内容',
      category: '站点公告',
      status: 'pending',
    })
    const list = await mockApi.listArticles({ keyword: '测试内容' })
    expect(list.items.some((item) => item.id === created.id)).toBe(true)

    await mockApi.deleteArticle(created.id)
    const after = await mockApi.listArticles({ keyword: '测试内容' })
    expect(after.items.some((item) => item.id === created.id)).toBe(false)
  })

  it('分类名称重复时抛出错误', async () => {
    await expect(
      mockApi.createCategory({ name: '站点公告', slug: 'notice-duplicate' }),
    ).rejects.toThrow('分类名称或标识已存在')
  })
})