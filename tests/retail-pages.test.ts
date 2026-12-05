import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import CheckoutPage from '@/pages/checkout/index.uvue'
import IndexPage from '@/pages/index/index.uvue'
import MenuPage from '@/pages/menu/index.uvue'
import MinePage from '@/pages/mine/index.uvue'
import OrderDetailPage from '@/pages/order-detail/index.uvue'
import OrdersPage from '@/pages/orders/index.uvue'
import PickupPage from '@/pages/pickup/index.uvue'
import ScanPage from '@/pages/scan/index.uvue'
import { useAppStore } from '@/stores/app'
import { useCabinetStore } from '@/stores/cabinet'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { useStoreCatalogStore } from '@/stores/store'

async function flushUi(rounds = 12): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 15)
  })
  for (let i = 0; i < rounds; i++) {
    await nextTick()
  }
}

describe('新零售与无人门店全链路页面契约测试', () => {
  it('首页挂载自定义 Navbar 与 Tabbar，支持无闪烁 Tab 原位切换与全量中英文', async () => {
    const pinia = createPinia()
    const wrapper = mount(IndexPage, { global: { plugins: [pinia] } })
    await flushUi()

    const appStore = useAppStore(pinia)
    expect(wrapper.find('.wd-navbar').exists()).toBe(true)
    expect(wrapper.find('.wd-tabbar').exists()).toBe(true)
    expect(wrapper.text()).toContain('无人驿站 · 科创园区旗舰亭')
    expect(wrapper.text()).toContain('取餐码 A038')
    expect(wrapper.text()).toContain('生椰冷萃拿铁')

    // 校验白色主按钮的文字真实解析为松石绿（buttonMainColor）而非白底白字
    const scanTextEl = wrapper.findAll('.wd-button__text').find((node) => node.text().includes('立即扫码'))
    expect(scanTextEl).toBeTruthy()
    const scanTextStyle = scanTextEl!.attributes('style') || ''
    expect(scanTextStyle.toLowerCase()).toMatch(/(#0f766e|rgb\(15,\s*118,\s*110\)|--wot-button-main-color)/)

    // 原位切换到点单、订单、我的 Tab
    appStore.setActiveTab('menu')
    await flushUi()
    expect(wrapper.text()).toContain('智慧点单')
    expect(wrapper.text()).toContain('现制饮品轻食')

    appStore.setActiveTab('orders')
    await flushUi()
    expect(wrapper.text()).toContain('订单中心')

    appStore.setActiveTab('mine')
    await flushUi()
    expect(wrapper.text()).toContain('会员与无人店运维')
    expect(wrapper.text()).toContain('充值 ¥50')

    appStore.setLocale('en-US')
    await flushUi()
    expect(wrapper.text()).toContain('Member & Store Ops')
    expect(wrapper.text()).toContain('Top Up ¥50')
  })

  it('点单工作台支持切换无人鲜食货柜模式并加入购物袋', async () => {
    const pinia = createPinia()
    const wrapper = mount(MenuPage, { global: { plugins: [pinia] } })
    await flushUi()

    expect(wrapper.text()).toContain('生椰冷萃拿铁')

    // 切换到无人鲜食货柜模式
    const segmentedItems = wrapper.findAll('.wd-segmented__item')
    expect(segmentedItems.length).toBeGreaterThanOrEqual(2)
    await segmentedItems[1].trigger('click')
    await flushUi()

    expect(wrapper.text()).toContain('照烧鸡腿温泉蛋便当')

    const catalogStore = useStoreCatalogStore(pinia)
    const cartStore = useCartStore(pinia)
    const bento = catalogStore.products.find((p) => p.id === 'sku-bento-teriyaki')!
    cartStore.addItem({ storeId: catalogStore.currentStoreId, product: bento })
    await flushUi()

    expect(cartStore.totalCount).toBe(1)
    expect(wrapper.text()).toContain('¥24.90')
  })

  it('扫码进店与智能货柜支持开柜、RFID 拿取并完成无感扣款', async () => {
    const pinia = createPinia()
    const wrapper = mount(ScanPage, { global: { plugins: [pinia] } })
    await flushUi()

    const cabinetStore = useCabinetStore(pinia)
    const catalogStore = useStoreCatalogStore(pinia)
    const orderStore = useOrderStore(pinia)

    expect(cabinetStore.doorState).toBe('locked')
    cabinetStore.unlockDoor()
    await flushUi()
    expect(wrapper.text()).toContain('已开柜 · 选购中')

    const salad = catalogStore.products.find((p) => p.id === 'sku-salad-salmon')!
    cabinetStore.pickCabinetProduct(catalogStore.currentStoreId, salad)
    await flushUi()
    expect(cabinetStore.pickedCount).toBe(1)
    expect(wrapper.text()).toContain('烟熏三文鱼藜麦碗 × 1')

    // 触发关门无感结算按钮
    const closeBtn = wrapper.findAll('button').find((b) => b.text().includes('关门无感结算'))
    expect(closeBtn).toBeTruthy()
    await closeBtn!.trigger('click')
    await flushUi()

    expect(cabinetStore.doorState).toBe('settled')
    expect(orderStore.orders[0].fulfillmentMode).toBe('smart_cabinet')
    expect(orderStore.orders[0].status).toBe('completed')
  })

  it('结算页自动匹配最优券并完成下单', async () => {
    const pinia = createPinia()
    const catalogStore = useStoreCatalogStore(pinia)
    const cartStore = useCartStore(pinia)
    const orderStore = useOrderStore(pinia)
    await catalogStore.loadCatalog()
    const latte = catalogStore.products.find((p) => p.id === 'sku-latte')!
    cartStore.addItem({ storeId: 'store-cbd-01', product: latte, quantity: 2 })

    const wrapper = mount(CheckoutPage, { global: { plugins: [pinia] } })
    await flushUi()

    expect(wrapper.text()).toContain('生椰冷萃拿铁')
    expect(wrapper.text()).toContain('¥31.00')

    const submitBtn = wrapper.findAll('button').find((b) => b.text().includes('确认并支付'))
    expect(submitBtn).toBeTruthy()
    await submitBtn!.trigger('click')
    await flushUi()

    expect(cartStore.totalCount).toBe(0)
    expect(orderStore.orders.length).toBe(1)
    expect(orderStore.orders[0].payableCents).toBe(3100)
  })

  it('取餐核销页、订单中心与售后详情页可完整挂载与交互', async () => {
    const pinia = createPinia()
    const orderStore = useOrderStore(pinia)
    await orderStore.loadOrders()

    const pickupWrapper = mount(PickupPage, { global: { plugins: [pinia] } })
    await flushUi()
    expect(pickupWrapper.text()).toContain('A038 · B08')

    const ordersWrapper = mount(OrdersPage, { global: { plugins: [pinia] } })
    await flushUi()
    expect(ordersWrapper.text()).toContain('生椰冷萃拿铁')

    const detailWrapper = mount(OrderDetailPage, { global: { plugins: [pinia] } })
    await flushUi()
    expect(detailWrapper.text()).toContain('全链路状态轨迹')
  })

  it('我的与运维页面支持深色模式、中英文实时切换与一键补货联动', async () => {
    const pinia = createPinia()
    const wrapper = mount(MinePage, { global: { plugins: [pinia] } })
    await flushUi()

    const appStore = useAppStore(pinia)
    const catalogStore = useStoreCatalogStore(pinia)

    expect(wrapper.find('.wd-navbar').exists()).toBe(true)
    expect(wrapper.find('.wd-tabbar').exists()).toBe(true)
    expect(wrapper.text()).toContain('我的门店券包')

    appStore.setLocale('en-US')
    await flushUi()
    expect(wrapper.text()).toContain('My Store Coupons')
    expect(wrapper.text()).toContain('Member & Store Ops')

    appStore.setLocale('zh-CN')
    await flushUi()
    expect(wrapper.text()).toContain('我的门店券包')

    expect(catalogStore.lowStockProducts.length).toBeGreaterThan(0)
    appStore.setOpsMode(true)
    await flushUi()
    expect(wrapper.text()).toContain('低库存预警')

    await catalogStore.restockAllLowItems()
    await flushUi()
    expect(catalogStore.lowStockProducts.length).toBe(0)
    expect(wrapper.text()).toContain('全店 SKU 库存充足')
  })
})
