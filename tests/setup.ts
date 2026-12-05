import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, vi } from 'vitest'

vi.mock('@dcloudio/uni-app', () => ({
  onLaunch: () => {},
  onShow: () => {},
  onHide: () => {},
  onLoad: () => {},
  onUnload: () => {},
  onReady: () => {},
  onPageScroll: () => {},
  onReachBottom: () => {},
  onPullDownRefresh: () => {},
  onResize: () => {},
}))
import WdBadge from '@wot-ui/x/components/wd-badge/wd-badge.vue'
import WdBarCode from '@wot-ui/x/components/wd-bar-code/wd-bar-code.vue'
import WdButton from '@wot-ui/x/components/wd-button/wd-button.vue'
import WdCell from '@wot-ui/x/components/wd-cell/wd-cell.vue'
import WdCellGroup from '@wot-ui/x/components/wd-cell-group/wd-cell-group.vue'
import WdCheckbox from '@wot-ui/x/components/wd-checkbox/wd-checkbox.vue'
import WdCheckboxGroup from '@wot-ui/x/components/wd-checkbox-group/wd-checkbox-group.vue'
import WdConfigProvider from '@wot-ui/x/components/wd-config-provider/wd-config-provider.vue'
import WdCountDown from '@wot-ui/x/components/wd-count-down/wd-count-down.vue'
import WdDialog from '@wot-ui/x/components/wd-dialog/wd-dialog.vue'
import WdDivider from '@wot-ui/x/components/wd-divider/wd-divider.vue'
import WdEmpty from '@wot-ui/x/components/wd-empty/wd-empty.vue'
import WdForm from '@wot-ui/x/components/wd-form/wd-form.vue'
import WdFormItem from '@wot-ui/x/components/wd-form-item/wd-form-item.vue'
import WdInputNumber from '@wot-ui/x/components/wd-input-number/wd-input-number.vue'
import WdKeyboard from '@wot-ui/x/components/wd-keyboard/wd-keyboard.vue'
import WdLoading from '@wot-ui/x/components/wd-loading/wd-loading.vue'
import WdNavbar from '@wot-ui/x/components/wd-navbar/wd-navbar.vue'
import WdNoticeBar from '@wot-ui/x/components/wd-notice-bar/wd-notice-bar.vue'
import WdPasswordInput from '@wot-ui/x/components/wd-password-input/wd-password-input.vue'
import WdPicker from '@wot-ui/x/components/wd-picker/wd-picker.vue'
import WdPopup from '@wot-ui/x/components/wd-popup/wd-popup.vue'
import WdQrCode from '@wot-ui/x/components/wd-qr-code/wd-qr-code.vue'
import WdRadio from '@wot-ui/x/components/wd-radio/wd-radio.vue'
import WdRadioGroup from '@wot-ui/x/components/wd-radio-group/wd-radio-group.vue'
import WdSearch from '@wot-ui/x/components/wd-search/wd-search.vue'
import WdSegmented from '@wot-ui/x/components/wd-segmented/wd-segmented.vue'
import WdSidebar from '@wot-ui/x/components/wd-sidebar/wd-sidebar.vue'
import WdSidebarItem from '@wot-ui/x/components/wd-sidebar-item/wd-sidebar-item.vue'
import WdStep from '@wot-ui/x/components/wd-step/wd-step.vue'
import WdSteps from '@wot-ui/x/components/wd-steps/wd-steps.vue'
import WdSwitch from '@wot-ui/x/components/wd-switch/wd-switch.vue'
import WdTab from '@wot-ui/x/components/wd-tab/wd-tab.vue'
import WdTabbar from '@wot-ui/x/components/wd-tabbar/wd-tabbar.vue'
import WdTabbarItem from '@wot-ui/x/components/wd-tabbar-item/wd-tabbar-item.vue'
import WdTabs from '@wot-ui/x/components/wd-tabs/wd-tabs.vue'
import WdTag from '@wot-ui/x/components/wd-tag/wd-tag.vue'
import WdTextarea from '@wot-ui/x/components/wd-textarea/wd-textarea.vue'
import WdToast from '@wot-ui/x/components/wd-toast/wd-toast.vue'
import { updateMockConfig } from '@/services/mock/engine'
import { resetMockDatabase } from '@/services/mock/retail-db'

const memoryStorage = new Map<string, string>()

interface UniMockGlobal {
  getStorageSync: (key: string) => string
  setStorageSync: (key: string, value: string) => void
  removeStorageSync: (key: string) => void
  navigateTo: (options: { url: string }) => void
  redirectTo: (options: { url: string }) => void
  reLaunch: (options: { url: string }) => void
  navigateBack: () => void
  switchTab: (options: { url: string }) => void
  showToast: (options: { title: string; icon?: string }) => void
  request: (options: { url: string; success?: (res: unknown) => void; fail?: (err: unknown) => void }) => void
}

const uniMock: UniMockGlobal = {
  getStorageSync: (key: string) => memoryStorage.get(key) ?? '',
  setStorageSync: (key: string, value: string) => {
    memoryStorage.set(key, value)
  },
  removeStorageSync: (key: string) => {
    memoryStorage.delete(key)
  },
  navigateTo: () => {},
  redirectTo: () => {},
  reLaunch: () => {},
  navigateBack: () => {},
  switchTab: () => {},
  showToast: () => {},
  request: () => {},
}

Object.assign(globalThis, {
  uni: uniMock,
  onLaunch: () => {},
  onShow: () => {},
  onHide: () => {},
  onLoad: () => {},
  onUnload: () => {},
  onAppShow: () => {},
  onAppHide: () => {},
  onLastPageBackPress: () => {},
  onExit: () => {},
})

config.global.components = {
  WdBadge,
  WdBarCode,
  WdButton,
  WdCell,
  WdCellGroup,
  WdCheckbox,
  WdCheckboxGroup,
  WdConfigProvider,
  WdCountDown,
  WdDialog,
  WdDivider,
  WdEmpty,
  WdForm,
  WdFormItem,
  WdInputNumber,
  WdKeyboard,
  WdLoading,
  WdNavbar,
  WdNoticeBar,
  WdPasswordInput,
  WdPicker,
  WdPopup,
  WdQrCode,
  WdRadio,
  WdRadioGroup,
  WdSearch,
  WdSegmented,
  WdSidebar,
  WdSidebarItem,
  WdStep,
  WdSteps,
  WdSwitch,
  WdTab,
  WdTabbar,
  WdTabbarItem,
  WdTabs,
  WdTag,
  WdTextarea,
  WdToast,
}

beforeEach(() => {
  memoryStorage.clear()
  resetMockDatabase()
  updateMockConfig({ enabled: true, delayMs: 0, failureRate: 0 })
  setActivePinia(createPinia())
})
