<template>
  <view class="menu-page">
    <!-- 顶部门店与搜索分段区 -->
    <view class="menu-header" :class="appStore.isDark ? 'menu-header--dark' : ''">
      <view class="menu-header__store" @click="showStorePopup = true">
        <text class="menu-header__store-name" :class="appStore.isDark ? 'text-main--dark' : ''">
          {{ catalogStore.currentStore?.name || '无人驿站 24H' }} ▾
        </text>
        <text class="menu-header__store-meta">
          {{ m.home.freeLockers }} {{ catalogStore.currentStore?.freeLockers ?? 0 }}
        </text>
      </view>

      <wd-search
        v-model="keyword"
        :placeholder="m.menu.searchPlaceholder"
        hide-cancel
      />

      <view class="menu-header__segment">
        <wd-segmented
          :value="activeModeLabel"
          :options="modeOptions"
          @update:value="handleModeChange"
        />
      </view>
    </view>

    <!-- 主内容区 -->
    <view v-if="catalogStore.status === 'loading'" class="state-box">
      <wd-loading />
      <text class="state-box__text">{{ m.menu.loadingCatalog }}</text>
    </view>

    <view v-else-if="catalogStore.status === 'error'" class="state-box">
      <wd-empty :tip="catalogStore.errorMessage || m.menu.loadFail">
        <template #bottom>
          <view class="empty-action">
            <wd-button size="small" type="warning" :text="m.common.retry" @click="catalogStore.loadCatalog(true)" />
          </view>
        </template>
      </wd-empty>
    </view>

    <view v-else class="menu-workspace">
      <wd-sidebar
        :model-value="activeCategoryId"
        custom-class="menu-sidebar"
        @update:model-value="handleCategorySelect"
      >
        <wd-sidebar-item
          v-for="cat in modeCategories"
          :key="cat.id"
          :label="cat.label"
          :value="cat.id"
        />
      </wd-sidebar>

      <scroll-view direction="vertical" class="menu-list">
        <view class="menu-list__inner">
          <view v-if="filteredProducts.length === 0" class="state-box">
            <wd-empty :tip="m.menu.emptyCatalog" />
          </view>

          <view
            v-for="sku in filteredProducts"
            :key="sku.id"
            class="sku-card"
            :class="appStore.isDark ? 'sku-card--dark' : ''"
          >
            <view class="sku-card__top">
              <text class="sku-card__name" :class="appStore.isDark ? 'text-main--dark' : ''">{{ sku.name }}</text>
              <wd-tag
                size="small"
                :type="sku.stock <= 3 ? 'danger' : 'primary'"
                variant="light"
              >
                {{ sku.mode === 'cabinet' ? `${m.menu.slotPrefix} ${sku.slotCode}` : m.menu.craftedTag }}
              </wd-tag>
            </view>

            <text class="sku-card__sub" :class="appStore.isDark ? 'text-muted--dark' : ''">{{ sku.subtitle }}</text>

            <view class="sku-card__bottom">
              <view class="sku-card__price-col">
                <text class="sku-card__price">{{ formatYuan(sku.priceCents) }}</text>
                <text class="sku-card__stock">{{ m.menu.stockPrefix }} {{ sku.stock }}</text>
              </view>

              <view class="sku-card__actions">
                <wd-button
                  v-if="sku.specGroups.length > 0"
                  size="small"
                  type="primary"
                  :disabled="sku.stock <= 0"
                  :text="sku.stock > 0 ? m.menu.specBtn : m.common.soldOut"
                  @click="openSpec(sku)"
                />
                <view v-else class="qty-inline">
                  <wd-button
                    v-if="cartStore.getQuantityForProduct(sku.id) > 0"
                    size="mini"
                    variant="plain"
                    text="-"
                    @click="cartStore.decrementSimpleProduct(sku.id)"
                  />
                  <text
                    v-if="cartStore.getQuantityForProduct(sku.id) > 0"
                    class="qty-inline__num"
                    :class="appStore.isDark ? 'text-main--dark' : ''"
                  >
                    {{ cartStore.getQuantityForProduct(sku.id) }}
                  </text>
                  <wd-button
                    size="small"
                    type="primary"
                    :disabled="sku.stock <= 0"
                    :text="sku.stock > 0 ? m.menu.quickAddBtn : m.common.soldOut"
                    @click="quickAdd(sku)"
                  />
                </view>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 吸底购物袋条 -->
    <view class="cart-bar" :class="appStore.isDark ? 'cart-bar--dark' : ''">
      <view class="cart-bar__left" @click="openCartDrawer">
        <wd-badge :value="cartStore.totalCount" :show-zero="false" type="warning">
          <view class="cart-bar__bag">
            <text class="cart-bar__bag-text">{{ m.menu.bagLabel }}</text>
          </view>
        </wd-badge>
        <view class="cart-bar__amount-wrap">
          <text class="cart-bar__amount">{{ formatYuan(cartStore.totalCents) }}</text>
          <text class="cart-bar__tip">{{ m.menu.viewBagTip }}</text>
        </view>
      </view>
      <wd-button
        type="primary"
        :disabled="cartStore.totalCount === 0"
        :text="cartStore.totalCount > 0 ? m.menu.goCheckout : m.menu.pickFirst"
        @click="goCheckout"
      />
    </view>

    <StorePickerPopup
      :visible="showStorePopup"
      :stores="catalogStore.stores"
      :active-store-id="catalogStore.currentStoreId"
      :is-dark="appStore.isDark"
      @update:visible="showStorePopup = $event"
      @select="catalogStore.selectStore($event)"
    />

    <ProductSpecPopup
      :visible="showSpecPopup"
      :product="specProduct"
      :is-dark="appStore.isDark"
      @update:visible="showSpecPopup = $event"
      @confirm="handleSpecConfirm"
    />

    <CartDrawerPopup
      :visible="showCartDrawer"
      :items="cartStore.items"
      :total-count="cartStore.totalCount"
      :total-cents="cartStore.totalCents"
      :is-dark="appStore.isDark"
      @update:visible="showCartDrawer = $event"
      @clear="handleClearCart"
      @update-qty="handleCartQtyChange"
      @checkout="goCheckout"
    />

    <wd-toast />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useToast, type SidebarValue } from '@wot-ui/x'
import CartDrawerPopup from '@/components/CartDrawerPopup.vue'
import ProductSpecPopup, { type SpecConfirmPayload } from '@/components/ProductSpecPopup.vue'
import StorePickerPopup from '@/components/StorePickerPopup.vue'
import { useI18n } from '@/locales'
import { useAppStore } from '@/stores/app'
import { useCartStore } from '@/stores/cart'
import { useStoreCatalogStore } from '@/stores/store'
import type { ProductCategory, ProductItem, ProductMode } from '@/types/retail'
import { formatYuan } from '@/utils/format'

const appStore = useAppStore()
const catalogStore = useStoreCatalogStore()
const cartStore = useCartStore()
const { m } = useI18n()
const toast = useToast()

const activeMode = ref<ProductMode>('crafted')
const activeCategoryId = ref<string>('cat-coffee')
const keyword = ref<string>('')
const showStorePopup = ref<boolean>(false)
const showSpecPopup = ref<boolean>(false)
const showCartDrawer = ref<boolean>(false)
const specProduct = ref<ProductItem | null>(null)

const modeOptions = computed<string[]>(() => [m.value.menu.craftedMode, m.value.menu.cabinetMode])
const activeModeLabel = computed<string>(() =>
  activeMode.value === 'cabinet' ? m.value.menu.cabinetMode : m.value.menu.craftedMode,
)

const modeCategories = computed<ProductCategory[]>(() => {
  return catalogStore.getCategoriesByMode(activeMode.value)
})

watch(
  modeCategories,
  (cats) => {
    if (cats.length > 0 && !cats.some((c) => c.id === activeCategoryId.value)) {
      activeCategoryId.value = cats[0].id
    }
  },
  { immediate: true },
)

watch(
  () => appStore.pendingMenuMode,
  (nextMode) => {
    if (nextMode) {
      activeMode.value = nextMode
      appStore.setPendingMenuMode(null)
    }
  },
  { immediate: true },
)

const filteredProducts = computed<ProductItem[]>(() => {
  const q = keyword.value.trim().toLowerCase()
  return catalogStore.products.filter((item) => {
    if (item.mode !== activeMode.value) return false
    if (q) {
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.slotCode.toLowerCase().includes(q)
      )
    }
    return item.categoryId === activeCategoryId.value
  })
})

function handleModeChange(val: string | number): void {
  activeMode.value = val === m.value.menu.cabinetMode ? 'cabinet' : 'crafted'
}

function handleCategorySelect(val: SidebarValue): void {
  if (typeof val === 'string') {
    activeCategoryId.value = val
  }
}

function openSpec(product: ProductItem): void {
  specProduct.value = product
  showSpecPopup.value = true
}

function quickAdd(product: ProductItem): void {
  const res = cartStore.addItem({
    storeId: catalogStore.currentStoreId,
    product,
  })
  if (!res.ok) {
    toast.warning(res.message || m.value.common.soldOut)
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
    toast.warning(res.message || m.value.common.soldOut)
  }
}

function openCartDrawer(): void {
  if (cartStore.totalCount === 0) {
    toast.info(m.value.checkout.emptyCart)
    return
  }
  showCartDrawer.value = true
}

function handleClearCart(): void {
  cartStore.clearCart()
  showCartDrawer.value = false
}

function handleCartQtyChange(payload: { lineKey: string; quantity: number }): void {
  const line = cartStore.items.find((i) => i.lineKey === payload.lineKey)
  const product = line ? catalogStore.getProductById(line.productId) : undefined
  const res = cartStore.updateItemQuantity(payload.lineKey, payload.quantity, product?.stock)
  if (!res.ok) {
    toast.warning(res.message || m.value.common.soldOut)
  }
}

function goCheckout(): void {
  if (cartStore.totalCount === 0) return
  uni.navigateTo({ url: '/pages/checkout/index' })
}

onMounted(() => {
  void catalogStore.loadCatalog()
})
</script>

<style lang="scss" scoped>
.menu-page {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 0;
}

.menu-header {
  display: flex;
  flex-direction: column;
  padding: 10px 14px;
  background-color: #ffffff;
}

.menu-header--dark {
  background-color: #16201e;
}

.menu-header__store {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.menu-header__store-name {
  font-size: 14px;
  font-weight: 700;
  color: #14201e;
}

.menu-header__store-meta {
  font-size: 11px;
  color: #0f766e;
}

.menu-header__segment {
  margin-top: 8px;
}

.menu-workspace {
  display: flex;
  flex-direction: row;
  flex: 1;
  height: 0;
}

.menu-sidebar {
  width: 96px;
}

.menu-list {
  flex: 1;
  height: 100%;
}

.menu-list__inner {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
}

.sku-card {
  display: flex;
  flex-direction: column;
  padding: 12px;
  border-radius: 12px;
  background-color: #ffffff;
  margin-bottom: 10px;
}

.sku-card--dark {
  background-color: #16201e;
}

.sku-card__top {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.sku-card__name {
  font-size: 14px;
  font-weight: 700;
  color: #14201e;
  flex: 1;
  margin-right: 6px;
}

.sku-card__sub {
  font-size: 12px;
  color: #5c6f6b;
  margin-bottom: 10px;
}

.sku-card__bottom {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.sku-card__price-col {
  display: flex;
  flex-direction: column;
}

.sku-card__price {
  font-size: 15px;
  font-weight: 700;
  color: #0f766e;
}

.sku-card__stock {
  font-size: 11px;
  color: #64748b;
}

.sku-card__actions {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.qty-inline {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.qty-inline__num {
  font-size: 13px;
  font-weight: 700;
  color: #14201e;
  margin-left: 6px;
  margin-right: 6px;
}

.cart-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: #ffffff;
  border-top-width: 1px;
  border-top-style: solid;
  border-top-color: #e2e8f0;
}

.cart-bar--dark {
  background-color: #16201e;
  border-top-color: #253532;
}

.cart-bar__left {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.cart-bar__bag {
  padding: 6px 10px;
  border-radius: 8px;
  background-color: #0f766e;
}

.cart-bar__bag-text {
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
}

.cart-bar__amount-wrap {
  display: flex;
  flex-direction: column;
  margin-left: 12px;
}

.cart-bar__amount {
  font-size: 16px;
  font-weight: 700;
  color: #0f766e;
}

.cart-bar__tip {
  font-size: 11px;
  color: #64748b;
}

.state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 16px;
  flex: 1;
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
