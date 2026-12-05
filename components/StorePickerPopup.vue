<template>
  <wd-popup
    :model-value="visible"
    position="bottom"
    root-portal
    closable
    custom-style="border-top-left-radius:16px;border-top-right-radius:16px;"
    @update:model-value="emit('update:visible', $event)"
  >
    <view class="store-popup" :class="isDark ? 'store-popup--dark' : ''">
      <text class="store-popup__title" :class="isDark ? 'text-main--dark' : ''">{{ m.popup.switchStoreTitle }}</text>
      <scroll-view direction="vertical" class="store-popup__list">
        <view
          v-for="store in stores"
          :key="store.id"
          class="store-item"
          :class="[
            store.id === activeStoreId ? 'store-item--active' : '',
            isDark ? 'store-item--dark' : '',
          ]"
          @click="handleSelect(store.id)"
        >
          <view class="store-item__top">
            <text class="store-item__name" :class="isDark ? 'text-main--dark' : ''">{{ store.name }}</text>
            <wd-tag
              :type="store.status === '24h_open' ? 'success' : 'warning'"
              variant="light"
              size="small"
            >
              {{ getStoreStatusLabel(store.status, locale) }}
            </wd-tag>
          </view>
          <text class="store-item__addr" :class="isDark ? 'text-muted--dark' : ''">
            {{ store.address }} · {{ m.popup.distancePrefix }}{{ formatDistance(store.distanceMeters) }}
          </text>
          <view class="store-item__metrics">
            <text class="store-item__metric">{{ m.home.coldCabinet }} {{ store.coldCabinetTemp.toFixed(1) }}℃</text>
            <text class="store-item__metric">{{ m.home.hotCabinet }} {{ store.hotCabinetTemp.toFixed(1) }}℃</text>
            <text class="store-item__metric">{{ m.home.freeLockers }} {{ store.freeLockers }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
  </wd-popup>
</template>

<script setup lang="ts">
import { useI18n } from '@/locales'
import type { StoreInfo } from '@/types/retail'
import { formatDistance, getStoreStatusLabel } from '@/utils/format'

const { m, locale } = useI18n()

interface Props {
  visible: boolean
  stores: StoreInfo[]
  activeStoreId: string
  isDark?: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  select: [storeId: string]
}>()

function handleSelect(storeId: string): void {
  emit('select', storeId)
  emit('update:visible', false)
}
</script>

<style lang="scss" scoped>
.store-popup {
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: #ffffff;
}

.store-popup--dark {
  background-color: #16201e;
}

.store-popup__title {
  font-size: 16px;
  font-weight: 700;
  color: #14201e;
  margin-bottom: 12px;
}

.store-popup__list {
  max-height: 360px;
}

.store-item {
  display: flex;
  flex-direction: column;
  padding: 12px;
  border-radius: 10px;
  border-width: 1px;
  border-style: solid;
  border-color: #e2e8f0;
  margin-bottom: 10px;
  background-color: #f8faf9;
}

.store-item--dark {
  background-color: #1d2b28;
  border-color: #2b3f3b;
}

.store-item--active {
  border-color: #0f766e;
  background-color: #f0fdfa;
}

.store-item__top {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.store-item__name {
  font-size: 14px;
  font-weight: 600;
  color: #14201e;
  flex: 1;
  margin-right: 8px;
}

.store-item__addr {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 6px;
}

.store-item__metrics {
  display: flex;
  flex-direction: row;
}

.store-item__metric {
  font-size: 11px;
  color: #0f766e;
  margin-right: 12px;
}

.text-main--dark {
  color: #edf2f0;
}

.text-muted--dark {
  color: #9caea9;
}
</style>
