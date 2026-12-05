<template>
  <view class="orders-page">
    <wd-tabs :model-value="activeTab" @update:model-value="handleTabChange">
      <wd-tab :title="m.orders.tabAll" name="all" />
      <wd-tab :title="m.orders.tabActive" name="active" />
      <wd-tab :title="m.orders.tabCompleted" name="completed" />
      <wd-tab :title="m.orders.tabRefund" name="refund" />
    </wd-tabs>

    <scroll-view direction="vertical" class="orders-scroll">
      <view class="orders-body">
        <view v-if="orderStore.status === 'loading'" class="state-box">
          <wd-loading />
          <text class="state-box__text">{{ m.orders.loadingText }}</text>
        </view>

        <view v-else-if="orderStore.status === 'error'" class="state-box">
          <wd-empty :tip="orderStore.errorMessage || m.orders.loadFail">
            <template #bottom>
              <view class="empty-action">
                <wd-button size="small" type="warning" :text="m.common.retry" @click="orderStore.loadOrders(true)" />
              </view>
            </template>
          </wd-empty>
        </view>

        <view v-else-if="filteredOrders.length === 0" class="state-box">
          <wd-empty :tip="m.orders.emptyText">
            <template #bottom>
              <view class="empty-action">
                <wd-button size="small" type="primary" :text="m.orders.goOrderBtn" @click="goMenu" />
              </view>
            </template>
          </wd-empty>
        </view>

        <view
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
          :class="appStore.isDark ? 'order-card--dark' : ''"
          @click="goOrderDetail(order.id)"
        >
          <view class="order-card__head">
            <text class="order-card__store" :class="appStore.isDark ? 'text-main--dark' : ''">{{ order.storeName }}</text>
            <wd-tag
              size="small"
              :type="statusTagType(order.status)"
              variant="light"
            >
              {{ getOrderStatusLabel(order.status, locale) }}
            </wd-tag>
          </view>

          <text class="order-card__meta" :class="appStore.isDark ? 'text-muted--dark' : ''">
            {{ getFulfillmentLabel(order.fulfillmentMode, locale) }} · {{ m.orders.pickupCodePrefix }} {{ order.pickupCode }} · {{ order.lockerCode }}
          </text>

          <view class="order-card__items">
            <text
              v-for="(line, idx) in order.items"
              :key="`${order.id}-${idx}`"
              class="order-card__item-text"
              :class="appStore.isDark ? 'text-main--dark' : ''"
            >
              {{ line.name }}（{{ line.specSummary }}）× {{ line.quantity }}
            </text>
          </view>

          <view class="order-card__foot">
            <text class="order-card__price">{{ m.orders.paidPrefix }} {{ formatYuan(order.payableCents) }}</text>
            <view class="order-card__btns">
              <wd-button
                v-if="order.status === 'preparing' || order.status === 'ready_pickup'"
                size="small"
                type="primary"
                :text="m.orders.pickupBtn"
                custom-class="order-btn"
                @click.stop="goPickup(order.id)"
              />
              <wd-button
                size="small"
                variant="plain"
                :text="m.orders.reorderBtn"
                @click.stop="handleReorder(order)"
              />
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <wd-toast />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useToast, type TagType } from '@wot-ui/x'
import { useI18n } from '@/locales'
import { useAppStore } from '@/stores/app'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { useStoreCatalogStore } from '@/stores/store'
import type { OrderRecord, OrderStatus } from '@/types/retail'
import { formatYuan, getFulfillmentLabel, getOrderStatusLabel } from '@/utils/format'

type OrderFilterTab = 'all' | 'active' | 'completed' | 'refund'

const appStore = useAppStore()
const orderStore = useOrderStore()
const cartStore = useCartStore()
const catalogStore = useStoreCatalogStore()
const { m, locale } = useI18n()
const toast = useToast()

const activeTab = ref<OrderFilterTab>('all')

const filteredOrders = computed<OrderRecord[]>(() => {
  return orderStore.orders.filter((order) => {
    if (activeTab.value === 'active') {
      return order.status === 'preparing' || order.status === 'ready_pickup' || order.status === 'pending_pay'
    }
    if (activeTab.value === 'completed') {
      return order.status === 'completed'
    }
    if (activeTab.value === 'refund') {
      return order.status === 'refunding' || order.status === 'refunded' || order.status === 'cancelled'
    }
    return true
  })
})

function handleTabChange(val: string | number): void {
  if (val === 'all' || val === 'active' || val === 'completed' || val === 'refund') {
    activeTab.value = val
  }
}

function statusTagType(status: OrderStatus): TagType {
  if (status === 'ready_pickup') return 'warning'
  if (status === 'preparing') return 'primary'
  if (status === 'completed') return 'success'
  if (status === 'refunded' || status === 'refunding') return 'danger'
  return 'default'
}

function goPickup(orderId: string): void {
  orderStore.setActiveOrderId(orderId)
  uni.navigateTo({ url: `/pages/pickup/index?orderId=${orderId}` })
}

function goOrderDetail(orderId: string): void {
  orderStore.setActiveOrderId(orderId)
  uni.navigateTo({ url: `/pages/order-detail/index?orderId=${orderId}` })
}

function goMenu(): void {
  appStore.setActiveTab('menu')
}

function handleReorder(order: OrderRecord): void {
  const added = cartStore.refillFromOrder(order.storeId, order.items, catalogStore.products)
  if (added === 0) {
    toast.warning(m.value.common.soldOut)
    return
  }
  toast.success(`+ ${added}`)
  appStore.setActiveTab('menu')
}

onMounted(() => {
  void Promise.all([orderStore.loadOrders(), catalogStore.loadCatalog()])
})
</script>

<style lang="scss" scoped>
.orders-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 0;
}

.orders-scroll {
  flex: 1;
  height: 0;
}

.orders-body {
  display: flex;
  flex-direction: column;
  padding: 12px 14px;
}

.order-card {
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 12px;
  background-color: #ffffff;
  margin-bottom: 12px;
}

.order-card--dark {
  background-color: #16201e;
}

.order-card__head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.order-card__store {
  font-size: 14px;
  font-weight: 700;
  color: #14201e;
  flex: 1;
  margin-right: 8px;
}

.order-card__meta {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 8px;
}

.order-card__items {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
}

.order-card__item-text {
  font-size: 13px;
  color: #14201e;
  margin-bottom: 2px;
}

.order-card__foot {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.order-card__price {
  font-size: 15px;
  font-weight: 700;
  color: #0f766e;
}

.order-card__btns {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.order-btn {
  margin-right: 8px;
}

.state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
}

.state-box__text {
  margin-top: 8px;
  font-size: 13px;
  color: #5c6f6b;
}

.empty-action {
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin-top: 12px;
}

.text-main--dark {
  color: #edf2f0;
}

.text-muted--dark {
  color: #9caea9;
}
</style>
