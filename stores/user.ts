import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchUserState, rechargeUserBalance } from '@/services/retail-api'
import type { AsyncStatus } from '@/types/common'
import type { CouponItem, PointsLedgerEntry, UserProfile } from '@/types/retail'

export const useUserStore = defineStore('user', () => {
  const status = ref<AsyncStatus>('idle')
  const errorMessage = ref<string>('')
  const profile = ref<UserProfile>({
    id: 'usr-wotmart-001',
    nickname: '驿站体验官',
    levelName: '黑金 VIP · 享 95 折积分翻倍',
    balanceCents: 12800,
    points: 650,
  })
  const coupons = ref<CouponItem[]>([])
  const pointsLedger = ref<PointsLedgerEntry[]>([])

  const availableCoupons = computed<CouponItem[]>(() => {
    return coupons.value.filter((c) => !c.used)
  })

  async function loadUserState(force = false): Promise<void> {
    if (!force && status.value === 'success' && coupons.value.length > 0) {
      return
    }
    status.value = 'loading'
    errorMessage.value = ''
    try {
      const data = await fetchUserState()
      profile.value = data.user
      coupons.value = data.coupons
      pointsLedger.value = data.pointsLedger
      status.value = 'success'
    } catch (err) {
      errorMessage.value = err instanceof Error ? err.message : '加载会员信息失败'
      status.value = 'error'
    }
  }

  async function recharge(amountCents: number): Promise<void> {
    const updated = await rechargeUserBalance(amountCents)
    profile.value = updated
  }

  return {
    status,
    errorMessage,
    profile,
    coupons,
    availableCoupons,
    pointsLedger,
    loadUserState,
    recharge,
  }
})
