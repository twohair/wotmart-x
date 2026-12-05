import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchStoreCatalog, restockLowInventory } from '@/services/retail-api'
import type { AsyncStatus } from '@/types/common'
import type { ProductCategory, ProductItem, ProductMode, StoreInfo } from '@/types/retail'

export const useStoreCatalogStore = defineStore('storeCatalog', () => {
  const status = ref<AsyncStatus>('idle')
  const errorMessage = ref<string>('')
  const stores = ref<StoreInfo[]>([])
  const categories = ref<ProductCategory[]>([])
  const products = ref<ProductItem[]>([])
  const currentStoreId = ref<string>('store-cbd-01')

  const currentStore = computed<StoreInfo | null>(() => {
    return stores.value.find((s) => s.id === currentStoreId.value) ?? stores.value[0] ?? null
  })

  const lowStockProducts = computed<ProductItem[]>(() => {
    return products.value.filter((p) => p.stock <= 3)
  })

  function selectStore(storeId: string): void {
    if (stores.value.some((s) => s.id === storeId)) {
      currentStoreId.value = storeId
    }
  }

  function getCategoriesByMode(mode: ProductMode): ProductCategory[] {
    return categories.value.filter((c) => c.mode === mode)
  }

  function getProductById(productId: string): ProductItem | undefined {
    return products.value.find((p) => p.id === productId)
  }

  async function loadCatalog(force = false): Promise<void> {
    if (!force && status.value === 'success' && products.value.length > 0) {
      return
    }
    status.value = 'loading'
    errorMessage.value = ''
    try {
      const snapshot = await fetchStoreCatalog()
      stores.value = snapshot.stores
      categories.value = snapshot.categories
      products.value = snapshot.products
      if (!stores.value.some((s) => s.id === currentStoreId.value) && stores.value.length > 0) {
        currentStoreId.value = stores.value[0].id
      }
      status.value = snapshot.products.length === 0 ? 'empty' : 'success'
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : '加载门店商品失败'
      status.value = 'error'
    }
  }

  async function restockAllLowItems(): Promise<void> {
    const updated = await restockLowInventory()
    products.value = updated
    await loadCatalog(true)
  }

  return {
    status,
    errorMessage,
    stores,
    categories,
    products,
    currentStoreId,
    currentStore,
    lowStockProducts,
    selectStore,
    getCategoriesByMode,
    getProductById,
    loadCatalog,
    restockAllLowItems,
  }
})
