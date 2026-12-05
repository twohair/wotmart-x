import { requestData } from '@/services/http'
import { MockRequestError, runMockTask } from '@/services/mock/engine'
import { getMockDatabase } from '@/services/mock/retail-db'
import type {
  CartItem,
  CouponItem,
  CreateOrderPayload,
  OrderRecord,
  PointsLedgerEntry,
  ProductCategory,
  ProductItem,
  RefundRequestPayload,
  StoreInfo,
  UserProfile,
} from '@/types/retail'
import { formatNowTime } from '@/utils/format'

export interface StoreCatalogSnapshot {
  stores: StoreInfo[]
  categories: ProductCategory[]
  products: ProductItem[]
}

export interface OrderPricingSummary {
  subtotalCents: number
  couponDiscountCents: number
  pointsDiscountCents: number
  pointsUsed: number
  payableCents: number
}

export function buildCartLineKey(productId: string, optionIds: string[]): string {
  const sorted = [...optionIds].sort()
  return sorted.length > 0 ? `${productId}::${sorted.join('|')}` : productId
}

export function isCouponApplicable(coupon: CouponItem, items: CartItem[]): boolean {
  if (coupon.used) return false
  const eligibleSubtotal = items
    .filter((item) => coupon.applicableMode === 'all' || item.mode === coupon.applicableMode)
    .reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  return eligibleSubtotal >= coupon.minSpendCents
}

export function calculateOrderPricing(params: {
  items: CartItem[]
  coupon: CouponItem | null
  usePoints: boolean
  availablePoints: number
}): OrderPricingSummary {
  const subtotalCents = params.items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)

  let couponDiscountCents = 0
  if (params.coupon && isCouponApplicable(params.coupon, params.items)) {
    couponDiscountCents = Math.min(params.coupon.discountCents, subtotalCents)
  }

  const afterCoupon = Math.max(0, subtotalCents - couponDiscountCents)
  let pointsUsed = 0
  let pointsDiscountCents = 0
  if (params.usePoints && params.availablePoints >= 100 && afterCoupon > 0) {
    const maxDeductibleCents = Math.floor(afterCoupon * 0.5)
    const usableLots = Math.min(Math.floor(params.availablePoints / 100), Math.floor(maxDeductibleCents / 100))
    pointsUsed = usableLots * 100
    pointsDiscountCents = usableLots * 100
  }

  return {
    subtotalCents,
    couponDiscountCents,
    pointsDiscountCents,
    pointsUsed,
    payableCents: Math.max(0, afterCoupon - pointsDiscountCents),
  }
}

function cloneSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export async function fetchStoreCatalog(): Promise<StoreCatalogSnapshot> {
  return await requestData<StoreCatalogSnapshot>(
    { url: '/retail/catalog' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        return {
          stores: cloneSnapshot(db.stores),
          categories: cloneSnapshot(db.categories),
          products: cloneSnapshot(db.products),
        }
      }),
  )
}

export async function fetchUserState(): Promise<{
  user: UserProfile
  coupons: CouponItem[]
  pointsLedger: PointsLedgerEntry[]
}> {
  return await requestData(
    { url: '/retail/user' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        return {
          user: cloneSnapshot(db.user),
          coupons: cloneSnapshot(db.coupons),
          pointsLedger: cloneSnapshot(db.pointsLedger),
        }
      }),
  )
}

export async function fetchOrders(): Promise<OrderRecord[]> {
  return await requestData<OrderRecord[]>(
    { url: '/retail/orders' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        return cloneSnapshot(db.orders)
      }),
  )
}

export async function submitOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
  return await requestData<OrderRecord>(
    { url: '/retail/orders', method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        if (payload.items.length === 0) {
          throw new MockRequestError('购物袋为空，无法下单', 400)
        }

        // 1. 原子校验每个 SKU 库存（同一商品不同规格合并扣减校验）
        const demandedBySku = new Map<string, number>()
        for (const item of payload.items) {
          demandedBySku.set(item.productId, (demandedBySku.get(item.productId) ?? 0) + item.quantity)
        }

        for (const [skuId, qty] of demandedBySku.entries()) {
          const product = db.products.find((p) => p.id === skuId)
          if (!product) {
            throw new MockRequestError(`商品 ${skuId} 已下架`, 404)
          }
          if (product.stock < qty) {
            throw new MockRequestError(`「${product.name}」库存不足（余 ${product.stock} 件）`, 409)
          }
        }

        const coupon = payload.couponId ? (db.coupons.find((c) => c.id === payload.couponId) ?? null) : null
        if (payload.couponId && (!coupon || !isCouponApplicable(coupon, payload.items))) {
          throw new MockRequestError('所选优惠券不满足当前订单条件', 400)
        }

        const pricing = calculateOrderPricing({
          items: payload.items,
          coupon,
          usePoints: payload.usePoints,
          availablePoints: db.user.points,
        })

        if (payload.paymentMethod === 'balance' && db.user.balanceCents < pricing.payableCents) {
          throw new MockRequestError('会员余额不足，请充值或更换支付方式', 402)
        }

        // 2. 扣减库存、优惠券、积分与余额
        for (const [skuId, qty] of demandedBySku.entries()) {
          const product = db.products.find((p) => p.id === skuId)
          if (product) {
            product.stock -= qty
          }
        }

        if (coupon) {
          coupon.used = true
        }

        if (pricing.pointsUsed > 0) {
          db.user.points -= pricing.pointsUsed
          db.pointsLedger.unshift({
            id: `pt-${Date.now()}`,
            title: '点单积分抵扣',
            delta: -pricing.pointsUsed,
            timeText: formatNowTime(),
          })
        }

        if (payload.paymentMethod === 'balance') {
          db.user.balanceCents -= pricing.payableCents
        }

        // 消费赠积分（每实付 1 元得 2 积分）
        const earnedPoints = Math.floor(pricing.payableCents / 100) * 2
        if (earnedPoints > 0) {
          db.user.points += earnedPoints
          db.pointsLedger.unshift({
            id: `pt-earn-${Date.now()}`,
            title: '消费返积分',
            delta: earnedPoints,
            timeText: formatNowTime(),
          })
        }

        const store = db.stores.find((s) => s.id === payload.storeId)
        if (store && store.freeLockers > 0 && payload.fulfillmentMode === 'pickup_cabinet') {
          store.freeLockers -= 1
        }

        const seq = db.pickupSeq++
        const pickupCode = `A${String(seq).padStart(3, '0')}`
        const lockerCode =
          payload.fulfillmentMode === 'smart_cabinet'
            ? 'RFID-门柜'
            : `B${String((seq % 16) + 1).padStart(2, '0')}`

        const isInstantCabinet = payload.fulfillmentMode === 'smart_cabinet'
        const nowText = formatNowTime()
        const order: OrderRecord = {
          id: `SY${Date.now()}`,
          storeId: payload.storeId,
          storeName: payload.storeName,
          fulfillmentMode: payload.fulfillmentMode,
          paymentMethod: payload.paymentMethod,
          pickupTimeLabel: payload.pickupTimeLabel,
          pickupCode,
          lockerCode,
          status: isInstantCabinet ? 'completed' : 'preparing',
          items: payload.items.map((item) => ({
            productId: item.productId,
            name: item.name,
            mode: item.mode,
            slotCode: item.slotCode,
            specSummary: item.specSummary,
            unitPriceCents: item.unitPriceCents,
            quantity: item.quantity,
          })),
          subtotalCents: pricing.subtotalCents,
          couponDiscountCents: pricing.couponDiscountCents,
          pointsDiscountCents: pricing.pointsDiscountCents,
          pointsUsed: pricing.pointsUsed,
          payableCents: pricing.payableCents,
          couponId: coupon?.id ?? null,
          createdAtText: nowText,
          timeline: isInstantCabinet
            ? [
                { status: 'preparing', label: '智能货柜关门自动识别商品', timeText: nowText },
                { status: 'completed', label: '无感结算扣款完成', timeText: nowText },
              ]
            : [{ status: 'preparing', label: '支付成功，无人门店已接单备货', timeText: nowText }],
          refundRecord: null,
        }

        db.orders.unshift(order)
        return cloneSnapshot(order)
      }),
  )
}

export async function advanceOrderProgress(orderId: string): Promise<OrderRecord> {
  return await requestData<OrderRecord>(
    { url: `/retail/orders/${orderId}/advance`, method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        const order = db.orders.find((o) => o.id === orderId)
        if (!order) {
          throw new MockRequestError('订单不存在', 404)
        }
        const nowText = formatNowTime()
        if (order.status === 'preparing') {
          order.status = 'ready_pickup'
          order.timeline.push({
            status: 'ready_pickup',
            label: `制作/分拣完成，已放入 ${order.lockerCode} 号智能柜`,
            timeText: nowText,
          })
        } else if (order.status === 'ready_pickup') {
          order.status = 'completed'
          order.timeline.push({
            status: 'completed',
            label: `用户已开启 ${order.lockerCode} 号柜门并完成取货`,
            timeText: nowText,
          })
          const store = db.stores.find((s) => s.id === order.storeId)
          if (store && order.fulfillmentMode === 'pickup_cabinet') {
            store.freeLockers += 1
          }
        }
        return cloneSnapshot(order)
      }, { delayMs: 80 }),
  )
}

export async function cancelOrderById(orderId: string): Promise<OrderRecord> {
  return await requestData<OrderRecord>(
    { url: `/retail/orders/${orderId}/cancel`, method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        const order = db.orders.find((o) => o.id === orderId)
        if (!order) {
          throw new MockRequestError('订单不存在', 404)
        }
        if (order.status !== 'preparing') {
          throw new MockRequestError('仅备货中订单支持直接取消', 400)
        }
        order.status = 'cancelled'
        order.timeline.push({
          status: 'cancelled',
          label: '用户取消订单，库存与资产已原路退回',
          timeText: formatNowTime(),
        })

        for (const item of order.items) {
          const sku = db.products.find((p) => p.id === item.productId)
          if (sku) sku.stock += item.quantity
        }
        if (order.couponId) {
          const cp = db.coupons.find((c) => c.id === order.couponId)
          if (cp) cp.used = false
        }
        if (order.pointsUsed > 0) {
          db.user.points += order.pointsUsed
        }
        if (order.paymentMethod === 'balance') {
          db.user.balanceCents += order.payableCents
        }
        const store = db.stores.find((s) => s.id === order.storeId)
        if (store && order.fulfillmentMode === 'pickup_cabinet') {
          store.freeLockers += 1
        }
        return cloneSnapshot(order)
      }),
  )
}

export async function submitOrderRefund(payload: RefundRequestPayload): Promise<OrderRecord> {
  return await requestData<OrderRecord>(
    { url: `/retail/orders/${payload.orderId}/refund`, method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        const order = db.orders.find((o) => o.id === payload.orderId)
        if (!order) {
          throw new MockRequestError('订单不存在', 404)
        }
        if (order.status !== 'ready_pickup' && order.status !== 'completed') {
          throw new MockRequestError('当前订单状态不支持售后退款', 400)
        }
        const nowText = formatNowTime()
        order.status = 'refunded'
        order.refundRecord = {
          reason: payload.reason,
          detail: payload.detail,
          requestedAt: nowText,
          refundAmountCents: order.payableCents,
        }
        order.timeline.push({
          status: 'refunded',
          label: `无人店极速售后通过（${payload.reason}），已退回会员余额`,
          timeText: nowText,
        })
        db.user.balanceCents += order.payableCents
        return cloneSnapshot(order)
      }),
  )
}

export async function rechargeUserBalance(amountCents: number): Promise<UserProfile> {
  return await requestData<UserProfile>(
    { url: '/retail/user/recharge', method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        if (amountCents <= 0) {
          throw new MockRequestError('充值金额必须大于 0', 400)
        }
        db.user.balanceCents += amountCents
        return cloneSnapshot(db.user)
      }),
  )
}

export async function restockLowInventory(): Promise<ProductItem[]> {
  return await requestData<ProductItem[]>(
    { url: '/retail/ops/restock', method: 'POST' },
    () =>
      runMockTask(() => {
        const db = getMockDatabase()
        for (const sku of db.products) {
          if (sku.stock <= 5) {
            sku.stock = 18
          }
        }
        for (const store of db.stores) {
          if (store.status === 'restocking') {
            store.status = '24h_open'
          }
        }
        return cloneSnapshot(db.products)
      }),
  )
}
