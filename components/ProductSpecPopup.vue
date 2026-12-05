<template>
  <wd-popup
    :model-value="visible"
    position="bottom"
    root-portal
    closable
    custom-style="border-top-left-radius:16px;border-top-right-radius:16px;"
    @update:model-value="emit('update:visible', $event)"
  >
    <view v-if="product" class="spec-popup" :class="isDark ? 'spec-popup--dark' : ''">
      <view class="spec-popup__head">
        <text class="spec-popup__title" :class="isDark ? 'text-main--dark' : ''">{{ product.name }}</text>
        <text class="spec-popup__sub" :class="isDark ? 'text-muted--dark' : ''">{{ product.subtitle }}</text>
        <text class="spec-popup__price">{{ formatYuan(computedUnitPriceCents) }}</text>
      </view>

      <scroll-view direction="vertical" class="spec-popup__scroll">
        <view v-for="group in product.specGroups" :key="group.id" class="spec-group">
          <text class="spec-group__title" :class="isDark ? 'text-main--dark' : ''">
            {{ group.title }}（{{ group.multiple ? '可多选' : '必选' }}）
          </text>

          <wd-checkbox-group
            v-if="group.multiple"
            :model-value="multiSelection[group.id] ?? []"
            type="button"
            direction="horizontal"
            @update:model-value="onMultiChange(group.id, $event)"
          >
            <wd-checkbox v-for="opt in group.options" :key="opt.id" :name="opt.id">
              {{ opt.label }}{{ opt.priceDeltaCents > 0 ? ` +${formatYuan(opt.priceDeltaCents)}` : '' }}
            </wd-checkbox>
          </wd-checkbox-group>

          <wd-radio-group
            v-else
            :model-value="singleSelection[group.id] ?? ''"
            type="button"
            direction="horizontal"
            @update:model-value="onSingleChange(group.id, $event)"
          >
            <wd-radio v-for="opt in group.options" :key="opt.id" :value="opt.id">
              {{ opt.label }}{{ opt.priceDeltaCents > 0 ? ` +${formatYuan(opt.priceDeltaCents)}` : '' }}
            </wd-radio>
          </wd-radio-group>
        </view>
      </scroll-view>

      <view class="spec-popup__footer">
        <text class="spec-popup__summary" :class="isDark ? 'text-muted--dark' : ''">
          {{ m.popup.selectedPrefix }}{{ specSummary }}
        </text>
        <wd-button
          type="primary"
          block
          :disabled="product.stock <= 0"
          :text="product.stock > 0 ? `${m.popup.addBagPrefix}${formatYuan(computedUnitPriceCents)}` : m.common.soldOut"
          @click="handleConfirm"
        />
      </view>
    </view>
  </wd-popup>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { CheckboxValue, RadioValue } from '@wot-ui/x'
import { useI18n } from '@/locales'
import type { ProductItem } from '@/types/retail'
import { formatYuan } from '@/utils/format'

const { m } = useI18n()

export interface SpecConfirmPayload {
  product: ProductItem
  selectedOptionIds: string[]
  specSummary: string
  unitPriceCents: number
}

interface Props {
  visible: boolean
  product: ProductItem | null
  isDark?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [payload: SpecConfirmPayload]
}>()

const singleSelection = reactive<Record<string, string>>({})
const multiSelection = reactive<Record<string, string[]>>({})

watch(
  () => props.product,
  (next) => {
    for (const key of Object.keys(singleSelection)) {
      delete singleSelection[key]
    }
    for (const key of Object.keys(multiSelection)) {
      delete multiSelection[key]
    }
    if (!next) return
    for (const group of next.specGroups) {
      if (group.multiple) {
        multiSelection[group.id] = []
      } else if (group.options.length > 0) {
        singleSelection[group.id] = group.options[0].id
      }
    }
  },
  { immediate: true },
)

function onSingleChange(groupId: string, val: RadioValue | null): void {
  if (typeof val === 'string') {
    singleSelection[groupId] = val
  }
}

function onMultiChange(groupId: string, val: CheckboxValue[]): void {
  multiSelection[groupId] = val.filter((item): item is string => typeof item === 'string')
}

const selectedOptionIds = computed<string[]>(() => {
  if (!props.product) return []
  const ids: string[] = []
  for (const group of props.product.specGroups) {
    if (group.multiple) {
      ids.push(...(multiSelection[group.id] ?? []))
    } else if (singleSelection[group.id]) {
      ids.push(singleSelection[group.id])
    }
  }
  return ids
})

const specSummary = computed<string>(() => {
  if (!props.product) return ''
  const labels: string[] = []
  for (const group of props.product.specGroups) {
    if (group.multiple) {
      const picked = multiSelection[group.id] ?? []
      for (const opt of group.options) {
        if (picked.includes(opt.id)) labels.push(opt.label)
      }
    } else {
      const pickedId = singleSelection[group.id]
      const matched = group.options.find((o) => o.id === pickedId)
      if (matched) labels.push(matched.label)
    }
  }
  return labels.length > 0 ? labels.join(' / ') : '标准规格'
})

const computedUnitPriceCents = computed<number>(() => {
  if (!props.product) return 0
  let delta = 0
  for (const group of props.product.specGroups) {
    if (group.multiple) {
      const picked = multiSelection[group.id] ?? []
      for (const opt of group.options) {
        if (picked.includes(opt.id)) delta += opt.priceDeltaCents
      }
    } else {
      const pickedId = singleSelection[group.id]
      const matched = group.options.find((o) => o.id === pickedId)
      if (matched) delta += matched.priceDeltaCents
    }
  }
  return props.product.priceCents + delta
})

function handleConfirm(): void {
  if (!props.product) return
  emit('confirm', {
    product: props.product,
    selectedOptionIds: selectedOptionIds.value,
    specSummary: specSummary.value,
    unitPriceCents: computedUnitPriceCents.value,
  })
  emit('update:visible', false)
}
</script>

<style lang="scss" scoped>
.spec-popup {
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: #ffffff;
}

.spec-popup--dark {
  background-color: #16201e;
}

.spec-popup__head {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}

.spec-popup__title {
  font-size: 17px;
  font-weight: 700;
  color: #14201e;
  margin-bottom: 4px;
}

.spec-popup__sub {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 6px;
}

.spec-popup__price {
  font-size: 18px;
  font-weight: 700;
  color: #0f766e;
}

.spec-popup__scroll {
  max-height: 280px;
  margin-bottom: 12px;
}

.spec-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 12px;
}

.spec-group__title {
  font-size: 13px;
  font-weight: 600;
  color: #14201e;
  margin-bottom: 8px;
}

.spec-popup__footer {
  display: flex;
  flex-direction: column;
}

.spec-popup__summary {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 10px;
}

.text-main--dark {
  color: #edf2f0;
}

.text-muted--dark {
  color: #9caea9;
}
</style>
