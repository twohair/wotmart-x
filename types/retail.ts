export type StoreStatus = '24h_open' | 'restocking' | 'maintenance'

export type ProductMode = 'crafted' | 'cabinet'

export type FulfillmentMode = 'pickup_cabinet' | 'dine_in' | 'smart_cabinet'

export type PaymentMethod = 'balance' | 'wechat' | 'alipay'

export type OrderStatus =
  | 'pending_pay'
  | 'preparing'
  | 'ready_pickup'
  | 'completed'
  | 'refunding'
  | 'refunded'
  | 'cancelled'

export type CabinetDoorState = 'locked' | 'unlocked' | 'scanning' | 'settled'

export interface StoreInfo {
  id: string
  name: string
  address: string
  distanceMeters: number
  status: StoreStatus
  coldCabinetTemp: number
  hotCabinetTemp: number
  freeLockers: number
  tags: string[]
}

export interface ProductCategory {
  id: string
  mode: ProductMode
  label: string
}

export interface ProductSpecOption {
  id: string
  label: string
  priceDeltaCents: number
}

export interface ProductSpecGroup {
  id: string
  title: string
  multiple: boolean
  required: boolean
  options: ProductSpecOption[]
}

export interface ProductItem {
  id: string
  categoryId: string
  mode: ProductMode
  name: string
  subtitle: string
  badgeText: string
  priceCents: number
  originalPriceCents: number
  slotCode: string
  stock: number
  isHot: boolean
  specGroups: ProductSpecGroup[]
}

export interface CartItem {
  lineKey: string
  storeId: string
  productId: string
  mode: ProductMode
  name: string
  slotCode: string
  specSummary: string
  unitPriceCents: number
  quantity: number
}

export interface CouponItem {
  id: string
  title: string
  minSpendCents: number
  discountCents: number
  applicableMode: 'all' | ProductMode
  expiresAt: string
  used: boolean
}

export interface OrderLineItem {
  productId: string
  name: string
  mode: ProductMode
  slotCode: string
  specSummary: string
  unitPriceCents: number
  quantity: number
}

export interface OrderTimelineEntry {
  status: OrderStatus
  label: string
  timeText: string
}

export interface RefundRecord {
  reason: string
  detail: string
  requestedAt: string
  refundAmountCents: number
}

export interface OrderRecord {
  id: string
  storeId: string
  storeName: string
  fulfillmentMode: FulfillmentMode
  paymentMethod: PaymentMethod
  pickupTimeLabel: string
  pickupCode: string
  lockerCode: string
  status: OrderStatus
  items: OrderLineItem[]
  subtotalCents: number
  couponDiscountCents: number
  pointsDiscountCents: number
  pointsUsed: number
  payableCents: number
  couponId: string | null
  createdAtText: string
  timeline: OrderTimelineEntry[]
  refundRecord: RefundRecord | null
}

export interface PointsLedgerEntry {
  id: string
  title: string
  delta: number
  timeText: string
}

export interface UserProfile {
  id: string
  nickname: string
  levelName: string
  balanceCents: number
  points: number
}

export interface CreateOrderPayload {
  storeId: string
  storeName: string
  fulfillmentMode: FulfillmentMode
  paymentMethod: PaymentMethod
  pickupTimeLabel: string
  couponId: string | null
  usePoints: boolean
  items: CartItem[]
}

export interface RefundRequestPayload {
  orderId: string
  reason: string
  detail: string
}
