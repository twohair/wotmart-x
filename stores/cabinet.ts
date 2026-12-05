import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { CabinetDoorState, CartItem, ProductItem } from '@/types/retail'

export const useCabinetStore = defineStore('cabinet', () => {
  const doorState = ref<CabinetDoorState>('locked')
  const gateTokenSeed = ref<number>(1)
  const pickedItems = ref<CartItem[]>([])
  const lockerNotice = ref<string>('请向门禁或智能冷柜扫码器出示下方动态码')

  const gateQrPayload = computed<string>(() => {
    return `WOTMART://GATE/DOOR-01?token=WM${gateTokenSeed.value * 7919}`
  })

  const pickedCount = computed<number>(() => {
    return pickedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const pickedTotalCents = computed<number>(() => {
    return pickedItems.value.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  })

  function refreshGateToken(): void {
    gateTokenSeed.value += 1
  }

  function unlockDoor(): void {
    doorState.value = 'unlocked'
    lockerNotice.value = '1 号智能鲜食冰柜已开锁，可直接拿取商品（支持放回自动扣减）'
  }

  function pickCabinetProduct(storeId: string, product: ProductItem): { ok: boolean; message?: string } {
    if (doorState.value !== 'unlocked') {
      return { ok: false, message: '请先模拟扫码开门解锁货柜' }
    }
    if (product.mode !== 'cabinet') {
      return { ok: false, message: '仅货柜商品支持 RFID 拿取' }
    }
    const existing = pickedItems.value.find((item) => item.productId === product.id)
    const currentQty = existing?.quantity ?? 0
    if (currentQty + 1 > product.stock) {
      return { ok: false, message: `该货道仅余 ${product.stock} 件` }
    }
    if (existing) {
      existing.quantity += 1
    } else {
      pickedItems.value.push({
        lineKey: product.id,
        storeId,
        productId: product.id,
        mode: 'cabinet',
        name: product.name,
        slotCode: product.slotCode,
        specSummary: `RFID 感应 · 货道 ${product.slotCode}`,
        unitPriceCents: product.priceCents,
        quantity: 1,
      })
    }
    return { ok: true }
  }

  function returnCabinetProduct(productId: string): void {
    const index = pickedItems.value.findIndex((item) => item.productId === productId)
    if (index === -1) return
    if (pickedItems.value[index].quantity <= 1) {
      pickedItems.value.splice(index, 1)
    } else {
      pickedItems.value[index].quantity -= 1
    }
  }

  function closeDoorAndScan(): void {
    if (pickedItems.value.length === 0) {
      doorState.value = 'locked'
      lockerNotice.value = '未检测到拿取商品，柜门已安全上锁'
      return
    }
    doorState.value = 'scanning'
    lockerNotice.value = '正在进行视觉 + RFID 双重校验并生成无感结算单...'
  }

  function markSettled(): void {
    doorState.value = 'settled'
    pickedItems.value = []
    lockerNotice.value = '无感扣款完成，欢迎再次光临无人驿站 24H'
  }

  function resetSession(): void {
    doorState.value = 'locked'
    pickedItems.value = []
    lockerNotice.value = '请向门禁或智能冷柜扫码器出示下方动态码'
  }

  return {
    doorState,
    gateQrPayload,
    pickedItems,
    pickedCount,
    pickedTotalCents,
    lockerNotice,
    refreshGateToken,
    unlockDoor,
    pickCabinetProduct,
    returnCabinetProduct,
    closeDoorAndScan,
    markSettled,
    resetSession,
  }
})
