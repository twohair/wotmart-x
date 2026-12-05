import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Theme } from '@wot-ui/x'
import { getMockConfig, updateMockConfig } from '@/services/mock/engine'
import type { SupportedLocale } from '@/types/common'
import type { ProductMode } from '@/types/retail'
import { getStorageItem, setStorageItem } from '@/utils/storage'

export type RetailTab = 'index' | 'menu' | 'orders' | 'mine'

const THEME_STORAGE_KEY = 'wotmart_retail_theme'
const LOCALE_STORAGE_KEY = 'wotmart_retail_locale'

export const useAppStore = defineStore('app', () => {
  const theme = ref<Theme>(getStorageItem<Theme>(THEME_STORAGE_KEY, 'light'))
  const locale = ref<SupportedLocale>(getStorageItem<SupportedLocale>(LOCALE_STORAGE_KEY, 'zh-CN'))
  const simulateWeakNetwork = ref<boolean>(getMockConfig().failureRate > 0)
  const opsMode = ref<boolean>(false)
  const activeTab = ref<RetailTab>('index')
  const pendingMenuMode = ref<ProductMode | null>(null)

  const isDark = computed<boolean>(() => theme.value === 'dark')

  function setTheme(next: Theme): void {
    theme.value = next
    setStorageItem(THEME_STORAGE_KEY, next)
  }

  function toggleTheme(): void {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  function setLocale(next: SupportedLocale): void {
    locale.value = next
    setStorageItem(LOCALE_STORAGE_KEY, next)
  }

  function toggleWeakNetwork(enabled: boolean): void {
    simulateWeakNetwork.value = enabled
    updateMockConfig({ failureRate: enabled ? 0.5 : 0 })
  }

  function setOpsMode(enabled: boolean): void {
    opsMode.value = enabled
  }

  function setActiveTab(tab: RetailTab): void {
    activeTab.value = tab
  }

  function setPendingMenuMode(mode: ProductMode | null): void {
    pendingMenuMode.value = mode
  }

  return {
    theme,
    locale,
    isDark,
    simulateWeakNetwork,
    opsMode,
    activeTab,
    pendingMenuMode,
    setTheme,
    toggleTheme,
    setLocale,
    toggleWeakNetwork,
    setOpsMode,
    setActiveTab,
    setPendingMenuMode,
  }
})
