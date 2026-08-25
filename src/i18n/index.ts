import { ref, computed } from 'vue'
import { messages, type Locale, type Messages } from './locales'

const STORAGE_KEY = 'codec-locale'

function getStoredLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'zh') return stored
  return 'en'
}

const currentLocale = ref<Locale>(getStoredLocale())

const routeTitles: Record<string, { en: string; zh: string }> = {
  auto: { en: 'Auto Decode', zh: '自动解码' },
  manual: { en: 'Manual Mode', zh: '手动模式' }
}

let currentRouteKey = 'auto'

// Set initial document lang
document.documentElement.lang = currentLocale.value

// Set initial title
updateTitle()

export function setCurrentRoute(key: string) {
  currentRouteKey = key
}

export function updateTitle() {
  const locale = currentLocale.value
  const routeTitle = routeTitles[currentRouteKey]?.[locale] || 'Codec'
  document.title = `${routeTitle} - Codec`
}

export function useI18n() {
  function setLocale(locale: Locale) {
    currentLocale.value = locale
    localStorage.setItem(STORAGE_KEY, locale)
    document.documentElement.lang = locale
    updateTitle()
  }

  function toggleLocale() {
    setLocale(currentLocale.value === 'en' ? 'zh' : 'en')
  }

  function getNestedValue(obj: Messages, path: string): string {
    const keys = path.split('.')
    let current: Messages | string = obj
    for (const key of keys) {
      if (typeof current === 'string') return path
      current = current[key]
      if (current === undefined) return path
    }
    return typeof current === 'string' ? current : path
  }

  function t(path: string, params?: Record<string, string | number>): string {
    const value = getNestedValue(messages[currentLocale.value], path)
    if (!params) return value
    return value.replace(/\{(\w+)\}/g, (_, key) => {
      return params[key] !== undefined ? String(params[key]) : `{${key}}`
    })
  }

  const locale = computed(() => currentLocale.value)

  return {
    locale,
    setLocale,
    toggleLocale,
    t
  }
}
