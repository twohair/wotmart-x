import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  advanceOrderProgress,
  cancelOrderById,
  fetchOrders,
  submitOrder,
  submitOrderRefund,
} from '@/services/retail-api'
import { useStoreCatalogStore } from '@/stores/store'
import { useUserStore } from '@/stores/user'
import type { AsyncStatus } from '@/types/common'
import type { CreateOrderPayload, OrderRecord, RefundRequestPayload } from '@/types/retail'

export const useOrderStore = defineStore('order', () => {
  const status = ref<AsyncStatus>('idle')
  const errorMessage = ref<string>('')
  const orders = ref<OrderRecord[]>([])
  const activeOrderId = ref<string>('')

  const activeOrder = computed<OrderRecord | null>(() => {
    if (activeOrderId.value) {
      const matched = orders.value.find((o) => o.id === activeOrderId.value)
      if (matched) return matched
    }
    return orders.value[0] ?? null
  })

  const latestActivePickupOrder = computed<OrderRecord | null>(() => {
    return (
      orders.value.find((o) => o.status === 'ready_pickup' || o.status === 'preparing') ?? null
    )
  })

  function setActiveOrderId(orderId: string): void {
    activeOrderId.value = orderId
  }

  function getOrderById(orderId: string): OrderRecord | undefined {
    return orders.value.find((o) => o.id === orderId)
  }

  async function loadOrders(force = false): Promise<void> {
    if (!force && status.value === 'success' && orders.value.length > 0) {
      return
    }
    status.value = 'loading'
    errorMessage.value = ''
    try {
      const list = await fetchOrders()
      orders.value = list
      if (!activeOrderId.value && list.length > 0) {
        activeOrderId.value = list[0].id
      }
      status.value = list.length === 0 ? 'empty' : 'success'
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : '获取订单列表失败'
      status.value = 'error'
    }
  }

  async function syncCatalogAndUser(): Promise<void> {
    const catalogStore = useStoreCatalogStore()
    const userStore = useUserStore()
    await Promise.all([catalogStore.loadCatalog(true), userStore.loadUserState(true)])
  }

  async function placeOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
    const created = await submitOrder(payload)
    orders.value.unshift(created)
    activeOrderId.value = created.id
    status.value = 'success'
    await syncCatalogAndUser()
    return created
  }

  async function advanceOrder(orderId: string): Promise<OrderRecord> {
    const updated = await advanceOrderProgress(orderId)
    const idx = orders.value.findIndex((o) => o.id === orderId)
    if (idx !== -1) {
      orders.value[idx] = updated
    }
    const catalogStore = useStoreCatalogStore()
    await catalogStore.loadCatalog(true)
    return updated
  }

  async function cancelOrder(orderId: string): Promise<OrderRecord> {
    const updated = await cancelOrderById(orderId)
    const idx = orders.value.findIndex((o) => o.id === orderId)
    if (idx !== -1) {
      orders.value[idx] = updated
    }
    await syncCatalogAndUser()
    return updated
  }

  async function requestRefund(payload: RefundRequestPayload): Promise<OrderRecord> {
    const updated = await submitOrderRefund(payload)
    const idx = orders.value.findIndex((o) => o.id === payload.orderId)
    if (idx !== -1) {
      orders.value[idx] = updated
    }
    await syncCatalogAndUser()
    return updated
  }

  return {
    status,
    errorMessage,
    orders,
    activeOrderId,
    activeOrder,
    latestActivePickupOrder,
    setActiveOrderId,
    getOrderById,
    loadOrders,
    placeOrder,
    advanceOrder,
    cancelOrder,
    requestRefund,
  }
})
