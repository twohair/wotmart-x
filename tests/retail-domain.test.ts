import { describe, expect, it } from 'vitest'
import { MockRequestError, runMockTask } from '@/services/mock/engine'
import { getMockDatabase } from '@/services/mock/retail-db'
import {
  advanceOrderProgress,
  buildCartLineKey,
  calculateOrderPricing,
  cancelOrderById,
  isCouponApplicable,
  restockLowInventory,
  submitOrder,
  submitOrderRefund,
} from '@/services/retail-api'
import { useCartStore } from '@/stores/cart'
import type { CartItem } from '@/types/retail'

describe('新零售领域逻辑与事务闭环测试', () => {
  it('购物袋按规格区分条目且严格校验门店 SKU 库存上限', () => {
    const db = getMockDatabase()
    const panini = db.products.find((p) => p.id === 'sku-panini')!
    expect(panini.stock).toBe(3)

    const cart = useCartStore()
    const keyA = buildCartLineKey(panini.id, ['toasted'])
    const keyB = buildCartLineKey(panini.id, ['sliced'])
    expect(keyA).not.toBe(keyB)

    expect(cart.addItem({ storeId: 'store-cbd-01', product: panini, selectedOptionIds: ['toasted'], quantity: 2 }).ok).toBe(true)
    expect(cart.addItem({ storeId: 'store-cbd-01', product: panini, selectedOptionIds: ['sliced'], quantity: 1 }).ok).toBe(true)
    // 同商品跨规格合计已达库存 3，再加购必须被拦截
    const overflow = cart.addItem({ storeId: 'store-cbd-01', product: panini, selectedOptionIds: ['sliced'], quantity: 1 })
    expect(overflow.ok).toBe(false)
    expect(cart.totalCount).toBe(3)
  })

  it('优惠券门槛按适用模式计算，积分抵扣不超过券后 50%', () => {
    const db = getMockDatabase()
    const cabinetCoupon = db.coupons.find((c) => c.id === 'cp-35-10')!
    const allCoupon = db.coupons.find((c) => c.id === 'cp-20-5')!

    const craftedItems: CartItem[] = [
      {
        lineKey: 'sku-latte',
        storeId: 'store-cbd-01',
        productId: 'sku-latte',
        mode: 'crafted',
        name: '生椰冷萃拿铁',
        slotCode: 'M1-01',
        specSummary: '标准杯',
        unitPriceCents: 2500,
        quantity: 2,
      },
    ]

    expect(isCouponApplicable(cabinetCoupon, craftedItems)).toBe(false)
    expect(isCouponApplicable(allCoupon, craftedItems)).toBe(true)

    const summary = calculateOrderPricing({
      items: craftedItems,
      coupon: allCoupon,
      usePoints: true,
      availablePoints: 10000,
    })

    expect(summary.subtotalCents).toBe(5000)
    expect(summary.couponDiscountCents).toBe(500)
    // 券后 4500 分，50% 上限 2250 分，整百积分最多抵 2200 分
    expect(summary.pointsDiscountCents).toBe(2200)
    expect(summary.pointsUsed).toBe(2200)
    expect(summary.payableCents).toBe(2300)
  })

  it('下单扣库存与资产、取消订单回滚、状态推进及售后退款全链路正确', async () => {
    const db = getMockDatabase()
    const latte = db.products.find((p) => p.id === 'sku-latte')!
    const initialStock = latte.stock
    const initialBalance = db.user.balanceCents

    const order = await submitOrder({
      storeId: 'store-cbd-01',
      storeName: db.stores[0].name,
      fulfillmentMode: 'pickup_cabinet',
      paymentMethod: 'balance',
      pickupTimeLabel: '立即制作',
      couponId: 'cp-20-5',
      usePoints: true,
      items: [
        {
          lineKey: 'sku-latte::large',
          storeId: 'store-cbd-01',
          productId: 'sku-latte',
          mode: 'crafted',
          name: latte.name,
          slotCode: latte.slotCode,
          specSummary: '超大杯',
          unitPriceCents: 2100,
          quantity: 1,
        },
      ],
    })

    expect(order.status).toBe('preparing')
    expect(order.couponDiscountCents).toBe(500)
    expect(latte.stock).toBe(initialStock - 1)
    expect(db.user.balanceCents).toBe(initialBalance - order.payableCents)

    // 取消备货中订单 -> 库存、券与余额完整退回
    const cancelled = await cancelOrderById(order.id)
    expect(cancelled.status).toBe('cancelled')
    expect(latte.stock).toBe(initialStock)
    expect(db.user.balanceCents).toBe(initialBalance)
    expect(db.coupons.find((c) => c.id === 'cp-20-5')?.used).toBe(false)

    // 再次下单并推进状态至取餐完成，然后申请极速退款
    const order2 = await submitOrder({
      storeId: 'store-cbd-01',
      storeName: db.stores[0].name,
      fulfillmentMode: 'pickup_cabinet',
      paymentMethod: 'balance',
      pickupTimeLabel: '立即制作',
      couponId: null,
      usePoints: false,
      items: [
        {
          lineKey: 'sku-latte',
          storeId: 'store-cbd-01',
          productId: 'sku-latte',
          mode: 'crafted',
          name: latte.name,
          slotCode: latte.slotCode,
          specSummary: '标准杯',
          unitPriceCents: 1800,
          quantity: 1,
        },
      ],
    })
    const ready = await advanceOrderProgress(order2.id)
    expect(ready.status).toBe('ready_pickup')
    const completed = await advanceOrderProgress(order2.id)
    expect(completed.status).toBe('completed')

    const refunded = await submitOrderRefund({
      orderId: order2.id,
      reason: '饮品洒漏或包装破损',
      detail: '杯盖松动导致漏洒',
    })
    expect(refunded.status).toBe('refunded')
    expect(db.user.balanceCents).toBe(initialBalance)
  })

  it('运维补货恢复低库存 SKU 且 Mock 异常可拦截', async () => {
    const db = getMockDatabase()
    expect(db.products.some((p) => p.stock <= 3)).toBe(true)

    await restockLowInventory()
    expect(db.products.some((p) => p.stock <= 5)).toBe(false)

    await expect(runMockTask(() => true, { forceError: '门禁连接超时' })).rejects.toBeInstanceOf(MockRequestError)
  })
})
