<template>
  <view :id="targetId" class="app-shell" :style="{ backgroundColor: pageBg }">
    <wd-config-provider
      :theme="appStore.theme"
      :theme-config="retailThemeConfig"
      custom-style="display:flex;flex-direction:column;flex:1;"
    >
      <wd-navbar
        :title="title"
        :left-arrow="leftArrow"
        :left-text="leftArrow ? m.common.back : ''"
        :right-text="rightText"
        fixed
        placeholder
        bordered
        safe-area-inset-top
        @click-left="handleBack"
        @click-right="emit('right-click')"
      />

      <slot />

      <wd-tabbar
        v-if="activeTab"
        :model-value="activeTab"
        fixed
        bordered
        placeholder
        safe-area-inset-bottom
        @change="handleTabChange"
      >
        <wd-tabbar-item name="index" icon="store" :title="m.tab.home" />
        <wd-tabbar-item
          name="menu"
          icon="apps"
          :title="m.tab.menu"
          :value="cartStore.totalCount > 0 ? cartStore.totalCount : undefined"
        />
        <wd-tabbar-item
          name="orders"
          icon="unordered-list"
          :title="m.tab.orders"
          :is-dot="Boolean(orderStore.latestActivePickupOrder)"
        />
        <wd-tabbar-item name="mine" icon="user" :title="m.tab.mine" />
      </wd-tabbar>
    </wd-config-provider>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { Locale, providePagePortal, type TabbarChangePayload } from '@wot-ui/x'
import enUS from '@wot-ui/x/locale/lang/en-US'
import zhCN from '@wot-ui/x/locale/lang/zh-CN'
import { useI18n } from '@/locales'
import { useAppStore, type RetailTab } from '@/stores/app'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { getPageBackgroundColor, retailThemeConfig } from '@/theme'

type ShellTab = RetailTab | ''

interface Props {
  title?: string
  leftArrow?: boolean
  rightText?: string
  activeTab?: ShellTab
  inPlaceTabs?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '无人驿站 24H',
  leftArrow: false,
  rightText: '',
  activeTab: '',
  inPlaceTabs: false,
})

const emit = defineEmits<{
  'right-click': []
  'tab-change': [tab: RetailTab]
}>()

const appStore = useAppStore()
const cartStore = useCartStore()
const orderStore = useOrderStore()
const { m } = useI18n()
const pageBg = computed<string>(() => getPageBackgroundColor(appStore.theme))

const { targetId, setActive, dispose } = providePagePortal({ usePageRoot: true })

watch(
  () => appStore.locale,
  (next) => {
    if (next === 'en-US') {
      Locale.use('en-US', enUS)
      return
    }
    Locale.use('zh-CN', zhCN)
  },
  { immediate: true },
)

function handleBack(): void {
  if (!props.leftArrow) return
  uni.navigateBack({
    fail: () => {
      uni.reLaunch({ url: '/pages/index/index' })
    },
  })
}

function handleTabChange(payload: TabbarChangePayload): void {
  const next = String(payload.value)
  if (next !== 'index' && next !== 'menu' && next !== 'orders' && next !== 'mine') {
    return
  }
  if (next === props.activeTab) return
  appStore.setActiveTab(next)
  if (props.inPlaceTabs) {
    emit('tab-change', next)
    return
  }
  uni.reLaunch({ url: '/pages/index/index' })
}

onShow(() => {
  setActive(true)
})

onHide(() => {
  setActive(false)
})

onUnload(() => {
  dispose()
})

onBeforeUnmount(() => {
  dispose()
})
</script>

<style lang="scss" scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  flex: 1;
}
</style>
