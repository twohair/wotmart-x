<template>
  <view class="tab-view">
    <scroll-view direction="vertical" class="page-scroll">
      <view class="page-body">
        <!-- 会员卡 -->
        <view class="vip-card">
          <view class="vip-card__top">
            <view class="vip-card__info">
              <text class="vip-card__name">{{ userStore.profile.nickname }}</text>
              <text class="vip-card__level">{{ userStore.profile.levelName }}</text>
            </view>
            <wd-config-provider
              :theme-vars="{
                buttonPrimaryBg: '#ffffff',
                buttonPrimaryBgActive: '#f0fdfa',
                buttonMainColor: '#0f766e',
                buttonPrimaryColor: '#0f766e',
                buttonPrimaryColorActive: '#0f766e',
              }"
            >
              <wd-button
                size="small"
                type="primary"
                :text="m.mine.rechargeBtn"
                @click="handleRecharge"
              />
            </wd-config-provider>
          </view>

          <view class="vip-card__stats">
            <view class="vip-stat">
              <text class="vip-stat__num">{{ formatYuan(userStore.profile.balanceCents) }}</text>
              <text class="vip-stat__label">{{ m.mine.walletBalance }}</text>
            </view>
            <view class="vip-stat">
              <text class="vip-stat__num">{{ userStore.availableCoupons.length }}</text>
              <text class="vip-stat__label">{{ m.mine.availableCoupons }}</text>
            </view>
            <view class="vip-stat">
              <text class="vip-stat__num">{{ userStore.profile.points }}</text>
              <text class="vip-stat__label">{{ m.mine.points }}</text>
            </view>
          </view>
        </view>

        <!-- 优惠券列表 -->
        <view class="panel-card" :class="appStore.isDark ? 'panel-card--dark' : ''">
          <text class="panel-card__title" :class="appStore.isDark ? 'text-main--dark' : ''">{{ m.mine.couponsTitle }}</text>
          <view
            v-for="cp in userStore.coupons"
            :key="cp.id"
            class="coupon-row"
            :class="appStore.isDark ? 'coupon-row--dark' : ''"
          >
            <view class="coupon-row__left">
              <text class="coupon-row__title" :class="appStore.isDark ? 'text-main--dark' : ''">{{ cp.title }}</text>
              <text class="coupon-row__sub" :class="appStore.isDark ? 'text-muted--dark' : ''">
                {{ m.mine.expiresPrefix }}{{ cp.expiresAt }}
              </text>
            </view>
            <wd-tag :type="cp.used ? 'default' : 'warning'" variant="light">
              {{ cp.used ? m.mine.usedLabel : `${m.mine.minusPrefix}${formatYuan(cp.discountCents)}` }}
            </wd-tag>
          </view>
        </view>

        <!-- 个性化与环境模拟 -->
        <view class="panel-card" :class="appStore.isDark ? 'panel-card--dark' : ''">
          <text class="panel-card__title" :class="appStore.isDark ? 'text-main--dark' : ''">{{ m.mine.prefsTitle }}</text>
          <wd-cell-group border>
            <wd-cell :title="m.mine.darkMode" center>
              <view class="cell-switch-right">
                <wd-switch :model-value="appStore.isDark" @change="appStore.toggleTheme()" />
              </view>
            </wd-cell>
            <wd-cell
              :title="m.mine.languageLabel"
              :value="m.mine.languageValue"
              center
              is-link
              @click="toggleLocale"
            />
            <wd-cell :title="m.mine.weakNetLabel" center>
              <view class="cell-switch-right">
                <wd-switch :model-value="appStore.simulateWeakNetwork" @change="handleWeakNetwork" />
              </view>
            </wd-cell>
            <wd-cell :title="m.mine.opsModeLabel" center>
              <view class="cell-switch-right">
                <wd-switch :model-value="appStore.opsMode" @change="handleOpsToggle" />
              </view>
            </wd-cell>
          </wd-cell-group>
        </view>

        <!-- 无人门店运维补货面板 -->
        <view v-if="appStore.opsMode" class="panel-card" :class="appStore.isDark ? 'panel-card--dark' : ''">
          <view class="ops-head">
            <text class="panel-card__title" :class="appStore.isDark ? 'text-main--dark' : ''">
              {{ m.mine.lowStockPrefix }}{{ catalogStore.lowStockProducts.length }} {{ m.mine.lowStockSuffix }}
            </text>
            <wd-button size="small" type="primary" :loading="restocking" :text="m.mine.restockBtn" @click="handleRestock" />
          </view>

          <view v-if="catalogStore.lowStockProducts.length === 0" class="ops-ok">
            <text class="ops-ok__text">{{ m.mine.opsOkText }}</text>
          </view>

          <view
            v-for="sku in catalogStore.lowStockProducts"
            :key="sku.id"
            class="coupon-row"
            :class="appStore.isDark ? 'coupon-row--dark' : ''"
          >
            <view class="coupon-row__left">
              <text class="coupon-row__title" :class="appStore.isDark ? 'text-main--dark' : ''">{{ sku.name }}</text>
              <text class="coupon-row__sub" :class="appStore.isDark ? 'text-muted--dark' : ''">
                {{ m.mine.slotPrefix }}{{ sku.slotCode }}
              </text>
            </view>
            <wd-tag type="danger" variant="light">{{ m.mine.leftPrefix }}{{ sku.stock }}</wd-tag>
          </view>
        </view>
      </view>
    </scroll-view>

    <wd-toast />
  </view>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useToast } from '@wot-ui/x'
import { useI18n } from '@/locales'
import { useAppStore } from '@/stores/app'
import { useStoreCatalogStore } from '@/stores/store'
import { useUserStore } from '@/stores/user'
import { formatYuan } from '@/utils/format'

const appStore = useAppStore()
const userStore = useUserStore()
const catalogStore = useStoreCatalogStore()
const { m } = useI18n()
const toast = useToast()

const restocking = ref<boolean>(false)

async function handleRecharge(): Promise<void> {
  try {
    await userStore.recharge(5000)
    toast.success('+ ¥50.00')
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Recharge failed')
  }
}

function toggleLocale(): void {
  const next = appStore.locale === 'zh-CN' ? 'en-US' : 'zh-CN'
  appStore.setLocale(next)
  toast.success(next === 'zh-CN' ? '已切换简体中文' : 'Switched to English')
}

function handleWeakNetwork(payload: { value: boolean | string | number }): void {
  appStore.toggleWeakNetwork(Boolean(payload.value))
}

function handleOpsToggle(payload: { value: boolean | string | number }): void {
  appStore.setOpsMode(Boolean(payload.value))
}

async function handleRestock(): Promise<void> {
  restocking.value = true
  try {
    await catalogStore.restockAllLowItems()
    toast.success(m.value.mine.opsOkText)
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Restock failed')
  } finally {
    restocking.value = false
  }
}

onMounted(() => {
  void Promise.all([userStore.loadUserState(), catalogStore.loadCatalog()])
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

.vip-card {
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: 14px;
  background-color: #0f766e;
  margin-bottom: 12px;
}

.vip-card__top {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.vip-card__info {
  display: flex;
  flex-direction: column;
}

.vip-card__name {
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
}

.vip-card__level {
  font-size: 12px;
  color: #ccfbf1;
}

.vip-card__stats {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
}

.vip-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.vip-stat__num {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 2px;
}

.vip-stat__label {
  font-size: 11px;
  color: #ccfbf1;
}

.panel-card {
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 14px;
  background-color: #ffffff;
  margin-bottom: 12px;
}

.panel-card--dark {
  background-color: #16201e;
}

.panel-card__title {
  font-size: 15px;
  font-weight: 700;
  color: #14201e;
  margin-bottom: 10px;
}

.cell-switch-right {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  width: 100%;
}

.coupon-row {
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

.coupon-row--dark {
  border-bottom-color: #253532;
}

.coupon-row__left {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 10px;
}

.coupon-row__title {
  font-size: 13px;
  font-weight: 600;
  color: #14201e;
  margin-bottom: 2px;
}

.coupon-row__sub {
  font-size: 11px;
  color: #5c6f6b;
}

.ops-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.ops-ok {
  padding: 10px;
}

.ops-ok__text {
  font-size: 13px;
  color: #16a34a;
}

.text-main--dark {
  color: #edf2f0;
}

.text-muted--dark {
  color: #9caea9;
}
</style>
