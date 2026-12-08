import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatNumber, formatRelativeTime, formatTime } from '../format'

describe('formatTime', () => {
  it('格式化为本地日期时间', () => {
    const timestamp = Math.floor(new Date(2026, 11, 8, 9, 5).getTime() / 1000)
    expect(formatTime(timestamp)).toBe('2026-12-08 09:05')
    expect(formatTime(timestamp, false)).toBe('2026-12-08')
  })

  it('空值返回占位符', () => {
    expect(formatTime(null)).toBe('-')
    expect(formatTime(undefined)).toBe('-')
  })
})

describe('formatRelativeTime', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('根据时间差返回相对描述', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 8, 12, 0))
    const now = Math.floor(Date.now() / 1000)

    expect(formatRelativeTime(now - 30)).toBe('刚刚')
    expect(formatRelativeTime(now - 120)).toBe('2 分钟前')
    expect(formatRelativeTime(now - 7200)).toBe('2 小时前')
    expect(formatRelativeTime(now - 86400 * 2)).toBe('2 天前')
  })
})

describe('formatNumber', () => {
  it('千分位格式化并处理空值', () => {
    expect(formatNumber(12345)).toBe('12,345')
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(null)).toBe('0')
  })
})