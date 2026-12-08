import { ref } from 'vue'

const THEME_KEY = 'fcw-template-panel-theme'
const isDark = ref(false)
let initialized = false

function applyTheme(dark: boolean) {
  isDark.value = dark
  document.documentElement.classList.toggle('dark', dark)
  localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
}

export function initTheme() {
  if (initialized) return
  initialized = true
  const stored = localStorage.getItem(THEME_KEY)
  const prefersDark =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  applyTheme(stored === 'dark' || (stored === null && prefersDark))
}

export function useTheme() {
  return {
    isDark,
    setTheme: (dark: boolean) => applyTheme(dark),
    toggleTheme: () => applyTheme(!isDark.value),
  }
}