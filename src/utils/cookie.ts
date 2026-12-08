const COOKIE_PREFIX: string = import.meta.env.VITE_COOKIE_PREFIX || ''

function withPrefix(name: string): string {
  return COOKIE_PREFIX ? `${COOKIE_PREFIX}_${name}` : name
}

/**
 * 获取指定名称的 Cookie 值
 * @param name Cookie 名称
 * @returns Cookie 值，如果不存在则返回 null
 */
export function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${withPrefix(name)}=`)

  if (parts.length >= 2) {
    return parts.pop()?.split(';').shift() || null
  }

  return null
}

/**
 * 设置 Cookie
 * @param name 名称
 * @param value 值
 * @param days 过期天数
 */
export function setCookie(name: string, value: string, days: number = 7) {
  let expires = ''
  if (days) {
    const date = new Date()
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
    expires = `; expires=${date.toUTCString()}`
  }
  document.cookie = `${withPrefix(name)}=${value || ''}${expires}; path=/`
}

/**
 * 删除 Cookie
 * @param name 名称
 */
export function deleteCookie(name: string) {
  document.cookie = `${withPrefix(name)}=; Max-Age=-99999999; path=/`
}