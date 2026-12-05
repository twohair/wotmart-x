import type { SupportedLocale } from '@/types/common'
import type { FulfillmentMode, OrderStatus, StoreStatus } from '@/types/retail'

export function formatYuan(cents: number): string {
  const safe = Math.max(0, Math.round(cents))
  return `¥${(safe / 100).toFixed(2)}`
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}m`
  }
  return `${(meters / 1000).toFixed(1)}km`
}

export function formatNowTime(): string {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

export function getStoreStatusLabel(status: StoreStatus, locale: SupportedLocale = 'zh-CN'): string {
  if (locale === 'en-US') {
    if (status === '24h_open') return '24H Open'
    if (status === 'restocking') return 'Restocking'
    return 'Maintenance'
  }
  if (status === '24h_open') return '24H 营业中'
  if (status === 'restocking') return '补货巡检中'
  return '设备维护中'
}

export function getOrderStatusLabel(status: OrderStatus, locale: SupportedLocale = 'zh-CN'): string {
  if (locale === 'en-US') {
    switch (status) {
      case 'pending_pay':
        return 'Pending Pay'
      case 'preparing':
        return 'Preparing'
      case 'ready_pickup':
        return 'Ready in Locker'
      case 'completed':
        return 'Completed'
      case 'refunding':
        return 'Refunding'
      case 'refunded':
        return 'Refunded'
      case 'cancelled':
        return 'Cancelled'
    }
  }
  switch (status) {
    case 'pending_pay':
      return '待支付'
    case 'preparing':
      return '制作/备货中'
    case 'ready_pickup':
      return '待取餐 · 已入柜'
    case 'completed':
      return '已完成'
    case 'refunding':
      return '售后审核中'
    case 'refunded':
      return '已退款'
    case 'cancelled':
      return '已取消'
  }
}

export function getFulfillmentLabel(mode: FulfillmentMode, locale: SupportedLocale = 'zh-CN'): string {
  if (locale === 'en-US') {
    if (mode === 'pickup_cabinet') return 'Smart Pickup Locker'
    if (mode === 'dine_in') return 'In-Store Fresh'
    return 'RFID Smart Cabinet'
  }
  if (mode === 'pickup_cabinet') return '智能自提柜取餐'
  if (mode === 'dine_in') return '门店现制堂食'
  return '无人货柜无感直结'
}
