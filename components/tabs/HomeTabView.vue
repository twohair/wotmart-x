<template>
  <view class="tab-view">
    <scroll-view direction="vertical" class="page-scroll">
      <view class="page-body">
        <view v-if="catalogStore.status === 'loading'" class="state-card">
          <wd-loading />
          <text class="state-card__text">{{ m.home.syncing }}</text>
        </view>

        <view v-else-if="catalogStore.status === 'error'" class="state-card">
          <wd-empty :tip="catalogStore.errorMessage || m.home.loadFail">
            <template #bottom>
              <view class="empty-action">
                <wd-button size="small" type="warning" :text="m.home.reconnect" @click="reloadAll" />
              </view>
            </template>
          </wd-empty>
        </view>

        <template v-else>
          <!-- 顶部门店切换卡片 -->
          <view class="store-card" :class="appStore.isDark ? 'card--dark' : ''" @click="showStorePopup = true">
            <view class="store-card__row">
              <view class="store-card__title-wrap">
                <text class="store-card__name" :class="appStore.isDark ? 'text-main--dark' : ''">
                  {{ catalogStore.currentStore?.name || '无人驿站 24H' }}
                </text>
                <text class="store-card__addr" :class="appStore.isDark ? 'text-muted--dark' : ''">
                  {{ catalogStore.currentStore?.address }} · {{ formatDistance(catalogStore.currentStore?.distanceMeters ?? 0) }}
                </text>
              </view>
              <wd-tag type="primary" variant="light" round>{{ m.common.switchStore }}</wd-tag>
            </view>

            <view class="store-metrics">
              <view class="metric-pill" :class="appStore.isDark ? 'metric-pill--dark' : ''">
                <text class="metric-pill__label">{{ m.home.coldCabinet }}</text>
                <text class="metric-pill__value">{{ (catalogStore.currentStore?.coldCabinetTemp ?? 4).toFixed(1) }}℃</text>
              </view>
              <view class="metric-pill" :class="appStore.isDark ? 'metric-pill--dark' : ''">
                <text class="metric-pill__label">{{ m.home.hotCabinet }}</text>
                <text class="metric-pill__value">{{ (catalogStore.currentStore?.hotCabinetTemp ?? 62).toFixed(1) }}℃</text>
              </view>
              <view class="metric-pill" :class="appStore.isDark ? 'metric-pill--dark' : ''">
                <text class="metric-pill__label">{{ m.home.freeLockers }}</text>
                <text class="metric-pill__value">
                  {{ catalogStore.currentStore?.freeLockers ?? 0 }} {{ m.home.lockerUnit }}
                </text>
              </view>
            </view>
          </view>

          <!-- 公告通知栏 -->
          <view class="notice-wrap">
            <wd-notice-bar type="info" prefix="sound" :text="m.home.noticeText" />
          </view>

          <!-- 双核业务入口卡 -->
          <view class="entry-grid">
            <view class="entry-card entry-card--scan" @click="goScan">
              <view class="entry-card__body">
                <text class="entry-card__badge">{{ m.home.scanBadge }}</text>
                <text class="entry-card__title">{{ m.home.scanTitle }}</text>
                <text class="entry-card__sub">{{ m.home.scanSub }}</text>
              </view>
              <wd-config-provider
                :theme-vars="{
                  buttonPrimaryBg: '#ffffff',
                  buttonPrimaryBgActive: '#f0fdfa',
                  buttonMainColor: '#0f766e',
                  buttonPrimaryColor: '#0f766e',
                  buttonPrimaryColorActive: '#0f766e',
                }"
                custom-style="display:flex;flex-direction:column;"
              >
                <wd-button
                  size="small"
                  type="primary"
                  block
                  :text="m.home.scanBtn"
                  @click.stop="goScan"
                />
              </wd-config-provider>
            </view>

            <view class="entry-card entry-card--order" :class="appStore.isDark ? 'card--dark' : ''" @click="goMenu('crafted')">
              <view class="entry-card__body">
                <text class="entry-card__badge entry-card__badge--amber">{{ m.home.orderBadge }}</text>
                <text class="entry-card__title entry-card__title--order" :class="appStore.isDark ? 'text-main--dark' : ''">
                  {{ m.home.orderTitle }}
                </text>
                <text class="entry-card__sub entry-card__sub--order" :class="appStore.isDark ? 'text-muted--dark' : ''">
                  {{ m.home.orderSub }}
                </text>
              </view>
              <wd-button size="small" block variant="plain" :text="m.home.orderBtn" @click.stop="goMenu('crafted')" />
            </view>
          </view>

          <!-- 活跃进行中订单悬浮提示条 -->
          <view
            v-if="orderStore.latestActivePickupOrder"
            class="active-order-card"
            :class="appStore.isDark ? 'active-order-card--dark' : ''"
            @click="goPickup(orderStore.latestActivePickupOrder.id)"
          >
            <view class="active-order-card__left">
              <text class="active-order-card__status">
                {{ getOrderStatusLabel(orderStore.latestActivePickupOrder.status, locale) }}
              </text>
              <text class="active-order-card__code" :class="appStore.isDark ? 'text-main--dark' : ''">
                {{ m.home.pickupCodePrefix }} {{ orderStore.latestActivePickupOrder.pickupCode }} · {{ orderStore.latestActivePickupOrder.lockerCode }}
              </text>
            </view>
            <wd-button size="small" type="primary" :text="m.home.openLockerBtn" />
          </view>

          <!-- 门店爆品推荐 -->
          <view class="section-box" :class="appStore.isDark ? 'card--dark' : ''">
            <view class="section-box__head">
              <text class="section-box__title" :class="appStore.isDark ? 'text-main--dark' : ''">{{ m.home.hotSectionTitle }}</text>
              <text class="section-box__more" @click="goMenu('crafted')">{{ m.home.viewAll }}</text>
            </view>

            <view
              v-for="item in hotProducts"
              :key="item.id"
              class="hot-item"
              :class="appStore.isDark ? 'hot-item--dark' : ''"
            >
              <view class="hot-item__info">
                <view class="hot-item__title-row">
                  <text class="hot-item__name" :class="appStore.isDark ? 'text-main--dark' : ''">{{ item.name }}</text>
                  <wd-tag size="small" type="warning" variant="light">{{ item.badgeText }}</wd-tag>
                </view>
                <text class="hot-item__sub" :class="appStore.isDark ? 'text-muted--dark' : ''">{{ item.subtitle }}</text>
                <view class="hot-item__price-row">
                  <text class="hot-item__price">{{ formatYuan(item.priceCents) }}</text>
                  <text class="hot-item__stock">{{ m.home.leftStockPrefix }} {{ item.stock }}</text>
                </view>
              </view>
              <wd-button
                size="small"
                type="primary"
                :disabled="item.stock <= 0"
                :text="item.stock > 0 ? m.home.selectSpecBtn : m.common.soldOut"
                @click="openHotProduct(item)"
              />
            </view>
          </view>

          <!-- 会员资产速览 -->
          <view class="member-bar" :class="appStore.isDark ? 'card--dark' : ''" @click="goMine">
            <view class="member-bar__col">
              <text class="member-bar__label" :class="appStore.isDark ? 'text-muted--dark' : ''">{{ m.home.walletBalance }}</text>
              <text class="member-bar__value">{{ formatYuan(userStore.profile.balanceCents) }}</text>
            </view>
            <view class="member-bar__col">
              <text class="member-bar__label" :class="appStore.isDark ? 'text-muted--dark' : ''">{{ m.home.availableCoupons }}</text>
              <text class="member-bar__value">{{ userStore.availableCoupons.length }} {{ m.home.couponUnit }}</text>
            </view>
            <view class="member-bar__col">
              <text class="member-bar__label" :class="appStore.isDark ? 'text-muted--dark' : ''">{{ m.home.points }}</text>
              <text class="member-bar__value">{{ userStore.profile.points }}</text>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <StorePickerPopup
      :visible="showStorePopup"
      :stores="catalogStore.stores"
      :active-store-id="catalogStore.currentStoreId"
      :is-dark="appStore.isDark"
      @update:visible="showStorePopup = $event"
      @select="handleSelectStore"
    />

    <ProductSpecPopup
      :visible="showSpecPopup"
      :product="selectedProduct"
      :is-dark="appStore.isDark"
      @update:visible="showSpecPopup = $event"
      @confirm="handleSpecConfirm"
    />

    <wd-toast />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useToast } from '@wot-ui/x'
import ProductSpecPopup, { type SpecConfirmPayload } from '@/components/ProductSpecPopup.vue'
import StorePickerPopup from '@/components/StorePickerPopup.vue'
import { useI18n } from '@/locales'
import { useAppStore } from '@/stores/app'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { useStoreCatalogStore } from '@/stores/store'
import { useUserStore } from '@/stores/user'
import type { ProductItem, ProductMode } from '@/types/retail'
import { formatDistance, formatYuan, getOrderStatusLabel } from '@/utils/format'

const appStore = useAppStore()
const catalogStore = useStoreCatalogStore()
const cartStore = useCartStore()
const orderStore = useOrderStore()
const userStore = useUserStore()
const { m, locale } = useI18n()
const toast = useToast()

const showStorePopup = ref<boolean>(false)
const showSpecPopup = ref<boolean>(false)
const selectedProduct = ref<ProductItem | null>(null)

const hotProducts = computed<ProductItem[]>(() => {
  return catalogStore.products.filter((item) => item.isHot).slice(0, 4)
})

async function reloadAll(): Promise<void> {
  await Promise.all([
    catalogStore.loadCatalog(true),
    orderStore.loadOrders(true),
    userStore.loadUserState(true),
  ])
}

function handleSelectStore(storeId: string): void {
  catalogStore.selectStore(storeId)
  toast.success(locale.value === 'en-US' ? 'Store switched' : '已切换门店')
}

function openHotProduct(product: ProductItem): void {
  if (product.specGroups.length > 0) {
    selectedProduct.value = product
    showSpecPopup.value = true
    return
  }
  const res = cartStore.addItem({
    storeId: catalogStore.currentStoreId,
    product,
  })
  if (res.ok) {
    toast.success(`+ ${product.name}`)
  } else {
    toast.warning(res.message || 'Add failed')
  }
}

function handleSpecConfirm(payload: SpecConfirmPayload): void {
  const res = cartStore.addItem({
    storeId: catalogStore.currentStoreId,
    product: payload.product,
    selectedOptionIds: payload.selectedOptionIds,
    specSummary: payload.specSummary,
    unitPriceCents: payload.unitPriceCents,
  })
  if (res.ok) {
    toast.success(`+ ${payload.product.name}`)
  } else {
    toast.warning(res.message || 'Add failed')
  }
}

function goScan(): void {
  uni.navigateTo({ url: '/pages/scan/index' })
}

function goMenu(mode: ProductMode): void {
  appStore.setPendingMenuMode(mode)
  appStore.setActiveTab('menu')
}

function goPickup(orderId: string): void {
  orderStore.setActiveOrderId(orderId)
  uni.navigateTo({ url: `/pages/pickup/index?orderId=${orderId}` })
}

function goMine(): void {
  appStore.setActiveTab('mine')
}

onMounted(() => {
  void reloadAll()
})
</script>

<style lang="scss" scoped>
.tab-view {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 0;
}

.page-scroll {
  flex: 1;
  height: 0;
}

.page-body {
  display: flex;
  flex-direction: column;
  padding: 14px;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
}

.state-card__text {
  margin-top: 10px;
  font-size: 13px;
  color: #5c6f6b;
}

.empty-action {
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin-top: 12px;
}

.store-card {
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 14px;
  background-color: #ffffff;
  margin-bottom: 10px;
}

.card--dark {
  background-color: #16201e;
}

.store-card__row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}

.store-card__title-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 8px;
}

.store-card__name {
  font-size: 16px;
  font-weight: 700;
  color: #14201e;
  margin-bottom: 4px;
}

.store-card__addr {
  font-size: 12px;
  color: #5c6f6b;
}

.store-metrics {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.metric-pill {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 6px 10px;
  border-radius: 8px;
  background-color: #f0fdfa;
}

.metric-pill--dark {
  background-color: #1f2e2b;
}

.metric-pill__label {
  font-size: 11px;
  color: #5c6f6b;
  margin-right: 4px;
}

.metric-pill__value {
  font-size: 12px;
  font-weight: 700;
  color: #0f766e;
}

.notice-wrap {
  margin-bottom: 12px;
}

.entry-grid {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  justify-content: space-between;
  margin-bottom: 12px;
}

.entry-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1;
  padding: 14px;
  border-radius: 14px;
}

.entry-card__body {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}

.entry-card--scan {
  background-color: #0f766e;
  margin-right: 10px;
}

.entry-card--order {
  background-color: #ffffff;
}

.entry-card__badge {
  font-size: 11px;
  font-weight: 600;
  color: #ccfbf1;
  margin-bottom: 6px;
}

.entry-card__badge--amber {
  color: #d97706;
}

.entry-card__title {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
}

.entry-card__title--order {
  color: #14201e;
}

.entry-card__sub {
  font-size: 11px;
  line-height: 16px;
  color: #ccfbf1;
}

.entry-card__sub--order {
  color: #5c6f6b;
}

.active-order-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-radius: 12px;
  background-color: #fef3c7;
  margin-bottom: 12px;
}

.active-order-card--dark {
  background-color: #2b2312;
}

.active-order-card__left {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 10px;
}

.active-order-card__status {
  font-size: 12px;
  font-weight: 700;
  color: #d97706;
  margin-bottom: 2px;
}

.active-order-card__code {
  font-size: 14px;
  font-weight: 700;
  color: #14201e;
}

.section-box {
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 14px;
  background-color: #ffffff;
  margin-bottom: 12px;
}

.section-box__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.section-box__title {
  font-size: 15px;
  font-weight: 700;
  color: #14201e;
}

.section-box__more {
  font-size: 12px;
  color: #0f766e;
}

.hot-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  padding-bottom: 10px;
  border-bottom-width: 1px;
  border-bottom-style: solid;
  border-bottom-color: #f1f5f9;
}

.hot-item--dark {
  border-bottom-color: #253532;
}

.hot-item__info {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 10px;
}

.hot-item__title-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 4px;
}

.hot-item__name {
  font-size: 14px;
  font-weight: 600;
  color: #14201e;
  margin-right: 6px;
}

.hot-item__sub {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 4px;
}

.hot-item__price-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.hot-item__price {
  font-size: 15px;
  font-weight: 700;
  color: #0f766e;
  margin-right: 10px;
}

.hot-item__stock {
  font-size: 11px;
  color: #64748b;
}

.member-bar {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  padding: 14px;
  border-radius: 14px;
  background-color: #ffffff;
}

.member-bar__col {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.member-bar__label {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 4px;
}

.member-bar__value {
  font-size: 15px;
  font-weight: 700;
  color: #0f766e;
}

.text-main--dark {
  color: #edf2f0;
}

.text-muted--dark {
  color: #9caea9;
}
</style>
