import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { buildCartLineKey } from '@/services/retail-api'
import type { CartItem, OrderLineItem, ProductItem } from '@/types/retail'

export interface AddToCartOptions {
  storeId: string
  product: ProductItem
  selectedOptionIds?: string[]
  specSummary?: string
  unitPriceCents?: number
  quantity?: number
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const totalCount = computed<number>(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalCents = computed<number>(() => {
    return items.value.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  })

  function getQuantityForProduct(productId: string): number {
    return items.value
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0)
  }

  function addItem(options: AddToCartOptions): { ok: boolean; message?: string } {
    const qtyToAdd = options.quantity ?? 1
    if (qtyToAdd <= 0) {
      return { ok: false, message: '数量必须大于 0' }
    }

    const currentProductQty = getQuantityForProduct(options.product.id)
    if (currentProductQty + qtyToAdd > options.product.stock) {
      return { ok: false, message: `库存不足，当前仅剩 ${options.product.stock} 件` }
    }

    const optionIds = options.selectedOptionIds ?? []
    const lineKey = buildCartLineKey(options.product.id, optionIds)
    const existing = items.value.find(
      (item) => item.lineKey === lineKey && item.storeId === options.storeId,
    )

    if (existing) {
      existing.quantity += qtyToAdd
      return { ok: true }
    }

    // 切换门店时清空旧门店购物袋，避免跨门店履约混乱
    if (items.value.length > 0 && items.value[0].storeId !== options.storeId) {
      items.value = []
    }

    items.value.push({
      lineKey,
      storeId: options.storeId,
      productId: options.product.id,
      mode: options.product.mode,
      name: options.product.name,
      slotCode: options.product.slotCode,
      specSummary: options.specSummary ?? (options.product.mode === 'cabinet' ? `货道 ${options.product.slotCode}` : '标准规格'),
      unitPriceCents: options.unitPriceCents ?? options.product.priceCents,
      quantity: qtyToAdd,
    })

    return { ok: true }
  }

  function updateItemQuantity(lineKey: string, nextQuantity: number, maxStock?: number): { ok: boolean; message?: string } {
    const index = items.value.findIndex((item) => item.lineKey === lineKey)
    if (index === -1) {
      return { ok: false, message: '购物袋条目不存在' }
    }
    if (nextQuantity <= 0) {
      items.value.splice(index, 1)
      return { ok: true }
    }

    const target = items.value[index]
    if (typeof maxStock === 'number') {
      const otherQty = items.value
        .filter((i) => i.productId === target.productId && i.lineKey !== lineKey)
        .reduce((s, i) => s + i.quantity, 0)
      if (otherQty + nextQuantity > maxStock) {
        return { ok: false, message: `库存上限为 ${maxStock} 件` }
      }
    }

    target.quantity = nextQuantity
    return { ok: true }
  }

  function decrementSimpleProduct(productId: string): void {
    const target = items.value.find((item) => item.productId === productId)
    if (!target) return
    updateItemQuantity(target.lineKey, target.quantity - 1)
  }

  function clearCart(): void {
    items.value = []
  }

  function refillFromOrder(storeId: string, orderItems: OrderLineItem[], catalog: ProductItem[]): number {
    clearCart()
    let addedCount = 0
    for (const line of orderItems) {
      const sku = catalog.find((p) => p.id === line.productId)
      if (!sku || sku.stock <= 0) continue
      const safeQty = Math.min(line.quantity, sku.stock)
      const res = addItem({
        storeId,
        product: sku,
        specSummary: line.specSummary,
        unitPriceCents: line.unitPriceCents,
        quantity: safeQty,
      })
      if (res.ok) addedCount += safeQty
    }
    return addedCount
  }

  return {
    items,
    totalCount,
    totalCents,
    getQuantityForProduct,
    addItem,
    updateItemQuantity,
    decrementSimpleProduct,
    clearCart,
    refillFromOrder,
  }
})
