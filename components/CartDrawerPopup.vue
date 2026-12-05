<template>
  <wd-popup
    :model-value="visible"
    position="bottom"
    root-portal
    custom-style="border-top-left-radius:16px;border-top-right-radius:16px;"
    @update:model-value="emit('update:visible', $event)"
  >
    <view class="cart-drawer" :class="isDark ? 'cart-drawer--dark' : ''">
      <view class="cart-drawer__header">
        <text class="cart-drawer__title" :class="isDark ? 'text-main--dark' : ''">
          {{ m.popup.cartTitlePrefix }}{{ totalCount }} {{ m.common.pieces }}）
        </text>
        <wd-button variant="text" size="small" :text="m.popup.clearCartBtn" @click="emit('clear')" />
      </view>

      <scroll-view direction="vertical" class="cart-drawer__list">
        <view v-for="item in items" :key="item.lineKey" class="cart-line">
          <view class="cart-line__info">
            <text class="cart-line__name" :class="isDark ? 'text-main--dark' : ''">{{ item.name }}</text>
            <text class="cart-line__spec" :class="isDark ? 'text-muted--dark' : ''">{{ item.specSummary }}</text>
            <text class="cart-line__price">{{ formatYuan(item.unitPriceCents * item.quantity) }}</text>
          </view>
          <wd-input-number
            :model-value="item.quantity"
            :min="0"
            :max="99"
            @update:model-value="onQtyChange(item.lineKey, $event)"
          />
        </view>
      </scroll-view>

      <view class="cart-drawer__footer">
        <text class="cart-drawer__total">{{ m.popup.totalPrefix }}{{ formatYuan(totalCents) }}</text>
        <wd-button type="primary" :text="m.popup.checkoutBtn" @click="handleCheckout" />
      </view>
    </view>
  </wd-popup>
</template>

<script setup lang="ts">
import { useI18n } from '@/locales'
import type { CartItem } from '@/types/retail'
import { formatYuan } from '@/utils/format'

const { m } = useI18n()

interface Props {
  visible: boolean
  items: CartItem[]
  totalCount: number
  totalCents: number
  isDark?: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  clear: []
  'update-qty': [payload: { lineKey: string; quantity: number }]
  checkout: []
}>()

function onQtyChange(lineKey: string, val: number | string): void {
  const num = typeof val === 'number' ? val : Number(val)
  if (!Number.isNaN(num)) {
    emit('update-qty', { lineKey, quantity: num })
  }
}

function handleCheckout(): void {
  emit('update:visible', false)
  emit('checkout')
}
</script>

<style lang="scss" scoped>
.cart-drawer {
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: #ffffff;
}

.cart-drawer--dark {
  background-color: #16201e;
}

.cart-drawer__header {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.cart-drawer__title {
  font-size: 15px;
  font-weight: 700;
  color: #14201e;
}

.cart-drawer__list {
  max-height: 280px;
  margin-bottom: 12px;
}

.cart-line {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  padding-bottom: 10px;
  border-bottom-width: 1px;
  border-bottom-style: solid;
  border-bottom-color: #e2e8f0;
}

.cart-line__info {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 12px;
}

.cart-line__name {
  font-size: 14px;
  font-weight: 600;
  color: #14201e;
  margin-bottom: 2px;
}

.cart-line__spec {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 4px;
}

.cart-line__price {
  font-size: 14px;
  font-weight: 700;
  color: #0f766e;
}

.cart-drawer__footer {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.cart-drawer__total {
  font-size: 17px;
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
