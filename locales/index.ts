import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import type { SupportedLocale } from '@/types/common'

export interface RetailMessages {
  common: {
    back: string
    retry: string
    loading: string
    soldOut: string
    yuanUnit: string
    pieces: string
    switchStore: string
  }
  tab: {
    home: string
    menu: string
    orders: string
    mine: string
  }
  home: {
    navTitle: string
    syncing: string
    loadFail: string
    reconnect: string
    coldCabinet: string
    hotCabinet: string
    freeLockers: string
    lockerUnit: string
    noticeText: string
    scanBadge: string
    scanTitle: string
    scanSub: string
    scanBtn: string
    orderBadge: string
    orderTitle: string
    orderSub: string
    orderBtn: string
    pickupCodePrefix: string
    openLockerBtn: string
    hotSectionTitle: string
    viewAll: string
    leftStockPrefix: string
    selectSpecBtn: string
    addCartBtn: string
    walletBalance: string
    availableCoupons: string
    points: string
    couponUnit: string
  }
  menu: {
    navTitle: string
    searchPlaceholder: string
    craftedMode: string
    cabinetMode: string
    loadingCatalog: string
    loadFail: string
    emptyCatalog: string
    slotPrefix: string
    craftedTag: string
    stockPrefix: string
    specBtn: string
    quickAddBtn: string
    bagLabel: string
    viewBagTip: string
    goCheckout: string
    pickFirst: string
  }
  scan: {
    navTitle: string
    refreshTimerLabel: string
    unlockBtn: string
    closeWithPay: string
    closeEmpty: string
    rfidTitle: string
    pickedPrefix: string
    putBackBtn: string
    takeBtn: string
    rfidListTitle: string
    doorLocked: string
    doorUnlocked: string
    doorScanning: string
    doorSettled: string
  }
  checkout: {
    navTitle: string
    emptyCart: string
    backToMenu: string
    fulfillmentTitle: string
    pickupCabinet: string
    dineIn: string
    storeLabel: string
    pickupTimeLabel: string
    itemsTitle: string
    couponLabel: string
    noCouponAvailable: string
    couponsAvailableSuffix: string
    pointsTitle: string
    pointsRulePrefix: string
    pointsRuleSuffix: string
    paymentTitle: string
    wechatPay: string
    alipay: string
    balancePay: string
    subtotal: string
    couponDiscount: string
    pointsDiscount: string
    payableTotal: string
    submitPayBtn: string
    pickTimeTitle: string
    pickCouponTitle: string
    noCouponBtn: string
    pwdTitle: string
    pwdHint: string
    keyboardTitle: string
  }
  pickup: {
    navTitle: string
    notFound: string
    viewOrdersBtn: string
    step1Title: string
    step1Desc: string
    step2Title: string
    step2Desc: string
    step3Title: string
    step3DescSuffix: string
    step4Title: string
    step4Desc: string
    codeHeader: string
    doorOpenedTip: string
    simulateReadyBtn: string
    openLockerPrefix: string
    openLockerSuffix: string
    detailBtn: string
  }
  orders: {
    navTitle: string
    tabAll: string
    tabActive: string
    tabCompleted: string
    tabRefund: string
    loadingText: string
    loadFail: string
    emptyText: string
    goOrderBtn: string
    pickupCodePrefix: string
    paidPrefix: string
    pickupBtn: string
    reorderBtn: string
  }
  detail: {
    navTitle: string
    notFound: string
    orderNoPrefix: string
    fulfillmentPrefix: string
    itemsAndFeeTitle: string
    discountLabel: string
    payableLabel: string
    timelineTitle: string
    refundRecordTitle: string
    refundReasonPrefix: string
    refundedPrefix: string
    refundDetailPrefix: string
    cancelBtn: string
    refundBtn: string
    refundPopupTitle: string
    reasonLabel: string
    detailLabel: string
    detailPlaceholder: string
    submitRefundBtn: string
  }
  mine: {
    navTitle: string
    rechargeBtn: string
    walletBalance: string
    availableCoupons: string
    points: string
    couponsTitle: string
    expiresPrefix: string
    usedLabel: string
    minusPrefix: string
    prefsTitle: string
    darkMode: string
    languageLabel: string
    languageValue: string
    weakNetLabel: string
    opsModeLabel: string
    lowStockPrefix: string
    lowStockSuffix: string
    restockBtn: string
    opsOkText: string
    slotPrefix: string
    leftPrefix: string
  }
  popup: {
    switchStoreTitle: string
    distancePrefix: string
    selectedPrefix: string
    addBagPrefix: string
    cartTitlePrefix: string
    clearCartBtn: string
    totalPrefix: string
    checkoutBtn: string
  }
}

const MESSAGES: Record<SupportedLocale, RetailMessages> = {
  'zh-CN': {
    common: {
      back: '返回',
      retry: '重试',
      loading: '加载中...',
      soldOut: '售罄',
      yuanUnit: '元',
      pieces: '件',
      switchStore: '切换门店',
    },
    tab: {
      home: '门店',
      menu: '点单',
      orders: '订单',
      mine: '我的',
    },
    home: {
      navTitle: '无人驿站 · 24H 智慧门店',
      syncing: '正在同步无人门店设备与鲜食库存...',
      loadFail: '门店信息加载失败',
      reconnect: '重新连接门店',
      coldCabinet: '冷柜',
      hotCabinet: '保温',
      freeLockers: '空闲柜格',
      lockerUnit: '格',
      noticeText: '24H 无人智能门店营业中 · 现制饮品入保温柜锁鲜 · 鲜食货柜扫码即拿即走',
      scanBadge: 'RFID 无人货柜',
      scanTitle: '扫码进店 / 开柜',
      scanSub: '动态门禁码 · 拿取即走无感结算',
      scanBtn: '立即扫码',
      orderBadge: '现制轻食自提',
      orderTitle: '在线极速点单',
      orderSub: '咖啡现磨 / 鲜食预约 · 免排队自提柜取餐',
      orderBtn: '去点单',
      pickupCodePrefix: '取餐码',
      openLockerBtn: '开柜取餐',
      hotSectionTitle: '门店人气热选',
      viewAll: '全部商品 ›',
      leftStockPrefix: '余',
      selectSpecBtn: '选规格',
      addCartBtn: '加购',
      walletBalance: '会员余额',
      availableCoupons: '可用优惠券',
      points: '积分',
      couponUnit: '张',
    },
    menu: {
      navTitle: '智慧点单',
      searchPlaceholder: '搜索咖啡 / 便当 / 轻食货道号',
      craftedMode: '现制饮品轻食',
      cabinetMode: '无人鲜食货柜',
      loadingCatalog: '正在加载商品目录...',
      loadFail: '菜单加载失败',
      emptyCatalog: '未找到匹配的门店商品',
      slotPrefix: '货道',
      craftedTag: '现制现取',
      stockPrefix: '库存',
      specBtn: '选规格',
      quickAddBtn: '+ 加购',
      bagLabel: '购物袋',
      viewBagTip: '点击查看明细',
      goCheckout: '去结算',
      pickFirst: '请先选购',
    },
    scan: {
      navTitle: '扫码进店与货柜',
      refreshTimerLabel: '动态门禁码刷新倒计时：',
      unlockBtn: '模拟扫码开门（开启 1 号冷柜）',
      closeWithPay: '关门无感结算',
      closeEmpty: '未拿商品直接关门',
      rfidTitle: '智能货柜货道模拟拿取',
      pickedPrefix: '已感应',
      putBackBtn: '放回',
      takeBtn: '拿取',
      rfidListTitle: 'RFID 实时识别清单',
      doorLocked: '柜门锁定中',
      doorUnlocked: '已开柜 · 选购中',
      doorScanning: '关门盘点扣款中',
      doorSettled: '无感结算完成',
    },
    checkout: {
      navTitle: '确认订单与结算',
      emptyCart: '当前购物袋为空，先去选点美味吧',
      backToMenu: '返回点单',
      fulfillmentTitle: '取餐与履约方式',
      pickupCabinet: '智能自提柜',
      dineIn: '门店现制堂食',
      storeLabel: '取餐门店',
      pickupTimeLabel: '取餐时段',
      itemsTitle: '商品明细',
      couponLabel: '门店优惠券',
      noCouponAvailable: '暂无可用券',
      couponsAvailableSuffix: '张可用',
      pointsTitle: '积分抵扣',
      pointsRulePrefix: '当前可用 ',
      pointsRuleSuffix: ' 积分（100 积分抵 ¥1，最高抵 50%）',
      paymentTitle: '支付方式',
      wechatPay: '微信支付（Mock 模拟免密）',
      alipay: '支付宝（Mock 模拟免密）',
      balancePay: '会员钱包余额（测试密码 123456）',
      subtotal: '商品小计',
      couponDiscount: '优惠券减免',
      pointsDiscount: '积分抵扣',
      payableTotal: '实付合计',
      submitPayBtn: '确认并支付',
      pickTimeTitle: '选择取餐时段',
      pickCouponTitle: '选择可用优惠券',
      noCouponBtn: '不使用优惠券',
      pwdTitle: '请输入 6 位钱包支付密码',
      pwdHint: 'Mock 演示密码：123456',
      keyboardTitle: '无人驿站安全键盘',
    },
    pickup: {
      navTitle: '取餐核销与开柜',
      notFound: '未找到待核销订单',
      viewOrdersBtn: '查看订单列表',
      step1Title: '已接单',
      step1Desc: '无人吧台确认',
      step2Title: '制作/备货',
      step2Desc: '现磨封装中',
      step3Title: '已入柜',
      step3DescSuffix: '格',
      step4Title: '已取餐',
      step4Desc: '完成核销',
      codeHeader: '取餐口令 · 柜格编号',
      doorOpenedTip: '号柜门已打开，请尽快取餐：',
      simulateReadyBtn: '模拟制作完成并存入自提柜',
      openLockerPrefix: '一键开',
      openLockerSuffix: '柜门并确认取餐',
      detailBtn: '查看订单详情与售后',
    },
    orders: {
      navTitle: '订单中心',
      tabAll: '全部',
      tabActive: '进行中',
      tabCompleted: '已完成',
      tabRefund: '售后',
      loadingText: '正在同步订单记录...',
      loadFail: '订单加载失败',
      emptyText: '当前分类暂无订单',
      goOrderBtn: '去点一杯',
      pickupCodePrefix: '取餐码',
      paidPrefix: '实付',
      pickupBtn: '取餐核销',
      reorderBtn: '再来一单',
    },
    detail: {
      navTitle: '订单详情与售后',
      notFound: '未查询到该订单详情',
      orderNoPrefix: '订单号：',
      fulfillmentPrefix: '履约：',
      itemsAndFeeTitle: '商品与费用',
      discountLabel: '优惠减免',
      payableLabel: '实付金额',
      timelineTitle: '全链路状态轨迹',
      refundRecordTitle: '极速售后记录',
      refundReasonPrefix: '原因：',
      refundedPrefix: '已退回 ',
      refundDetailPrefix: '说明：',
      cancelBtn: '取消订单并退还资产',
      refundBtn: '申请无人店极速售后',
      refundPopupTitle: '无人门店极速售后申诉',
      reasonLabel: '问题类型',
      detailLabel: '补充说明',
      detailPlaceholder: '请简述异常情况（至少 4 个字），提交后极速退款至会员余额',
      submitRefundBtn: '提交售后并极速退款',
    },
    mine: {
      navTitle: '会员与无人店运维',
      rechargeBtn: '充值 ¥50',
      walletBalance: '钱包余额',
      availableCoupons: '可用优惠券',
      points: '可用积分',
      couponsTitle: '我的门店券包',
      expiresPrefix: '有效期至 ',
      usedLabel: '已使用',
      minusPrefix: '减 ',
      prefsTitle: '偏好与语言设置',
      darkMode: '深夜无人店深色模式',
      languageLabel: '应用语言 / Language',
      languageValue: '简体中文',
      weakNetLabel: '弱网故障注入（50% 失败率）',
      opsModeLabel: '无人门店运维视角',
      lowStockPrefix: '低库存预警（≤3 件：',
      lowStockSuffix: '个 SKU）',
      restockBtn: '一键全店补货',
      opsOkText: '全店 SKU 库存充足，各温区设备运行正常',
      slotPrefix: '货道 ',
      leftPrefix: '仅剩 ',
    },
    popup: {
      switchStoreTitle: '切换无人门店',
      distancePrefix: '距您 ',
      selectedPrefix: '已选：',
      addBagPrefix: '加入购物袋 · ',
      cartTitlePrefix: '已选商品（',
      clearCartBtn: '清空购物袋',
      totalPrefix: '合计 ',
      checkoutBtn: '去结算',
    },
  },
  'en-US': {
    common: {
      back: 'Back',
      retry: 'Retry',
      loading: 'Loading...',
      soldOut: 'Sold Out',
      yuanUnit: 'CNY',
      pieces: 'pcs',
      switchStore: 'Switch Store',
    },
    tab: {
      home: 'Store',
      menu: 'Order',
      orders: 'Orders',
      mine: 'Mine',
    },
    home: {
      navTitle: 'WotMart 24H · Smart Station',
      syncing: 'Syncing unmanned store telemetry & stock...',
      loadFail: 'Failed to load store catalog',
      reconnect: 'Reconnect Store',
      coldCabinet: 'Chiller',
      hotCabinet: 'Warmer',
      freeLockers: 'Lockers',
      lockerUnit: 'free',
      noticeText: '24H Unmanned Store Open · Fresh drinks warmed in lockers · Scan RFID cabinet to grab & go',
      scanBadge: 'RFID Smart Cabinet',
      scanTitle: 'Scan Gate / Unlock',
      scanSub: 'Dynamic QR · Grab & auto-checkout',
      scanBtn: 'Scan Now',
      orderBadge: 'Fresh Brew & Pickup',
      orderTitle: 'Express Order',
      orderSub: 'Barista coffee & bento · Locker pickup',
      orderBtn: 'Order Now',
      pickupCodePrefix: 'Pickup Code',
      openLockerBtn: 'Unlock Locker',
      hotSectionTitle: 'Store Bestsellers',
      viewAll: 'All Items ›',
      leftStockPrefix: 'Left',
      selectSpecBtn: 'Customize',
      addCartBtn: 'Add',
      walletBalance: 'Wallet',
      availableCoupons: 'Coupons',
      points: 'Points',
      couponUnit: '',
    },
    menu: {
      navTitle: 'Smart Menu',
      searchPlaceholder: 'Search coffee / bento / slot code',
      craftedMode: 'Fresh Crafted',
      cabinetMode: 'Smart Cabinet',
      loadingCatalog: 'Loading store catalog...',
      loadFail: 'Failed to load menu',
      emptyCatalog: 'No matching items found',
      slotPrefix: 'Slot',
      craftedTag: 'Made Fresh',
      stockPrefix: 'Stock',
      specBtn: 'Options',
      quickAddBtn: '+ Add',
      bagLabel: 'Bag',
      viewBagTip: 'Tap to inspect items',
      goCheckout: 'Checkout',
      pickFirst: 'Add Items',
    },
    scan: {
      navTitle: 'Gate QR & Smart Cabinet',
      refreshTimerLabel: 'Gate QR refreshes in: ',
      unlockBtn: 'Simulate Scan & Unlock Chiller #1',
      closeWithPay: 'Close Door & Auto-Pay',
      closeEmpty: 'Close Empty Cabinet',
      rfidTitle: 'RFID Smart Cabinet Simulation',
      pickedPrefix: 'Detected',
      putBackBtn: 'Return',
      takeBtn: 'Grab',
      rfidListTitle: 'RFID Live Basket',
      doorLocked: 'Door Locked',
      doorUnlocked: 'Unlocked · Picking',
      doorScanning: 'Scanning & Settling',
      doorSettled: 'Settled',
    },
    checkout: {
      navTitle: 'Checkout',
      emptyCart: 'Your bag is empty, let us add something fresh!',
      backToMenu: 'Back to Menu',
      fulfillmentTitle: 'Fulfillment Method',
      pickupCabinet: 'Smart Pickup Locker',
      dineIn: 'In-Store Fresh',
      storeLabel: 'Store',
      pickupTimeLabel: 'Pickup Slot',
      itemsTitle: 'Order Items',
      couponLabel: 'Store Coupon',
      noCouponAvailable: 'No eligible coupon',
      couponsAvailableSuffix: ' available',
      pointsTitle: 'Redeem Points',
      pointsRulePrefix: 'Available ',
      pointsRuleSuffix: ' pts (100 pts = ¥1, max 50%)',
      paymentTitle: 'Payment Method',
      wechatPay: 'WeChat Pay (Mock)',
      alipay: 'Alipay (Mock)',
      balancePay: 'Member Wallet (PIN: 123456)',
      subtotal: 'Subtotal',
      couponDiscount: 'Coupon Discount',
      pointsDiscount: 'Points Redeemed',
      payableTotal: 'Total Payable',
      submitPayBtn: 'Confirm & Pay',
      pickTimeTitle: 'Select Pickup Time',
      pickCouponTitle: 'Select Coupon',
      noCouponBtn: 'Do not use coupon',
      pwdTitle: 'Enter 6-Digit Wallet PIN',
      pwdHint: 'Demo PIN: 123456',
      keyboardTitle: 'WotMart Secure Keypad',
    },
    pickup: {
      navTitle: 'Pickup & Locker Unlock',
      notFound: 'No active pickup order found',
      viewOrdersBtn: 'View Orders',
      step1Title: 'Accepted',
      step1Desc: 'Auto-confirmed',
      step2Title: 'Preparing',
      step2Desc: 'Brewing / Packing',
      step3Title: 'In Locker',
      step3DescSuffix: 'Box',
      step4Title: 'Picked Up',
      step4Desc: 'Completed',
      codeHeader: 'Pickup Code · Locker No.',
      doorOpenedTip: 'locker opened, collect within:',
      simulateReadyBtn: 'Simulate Ready & Load into Locker',
      openLockerPrefix: 'Unlock ',
      openLockerSuffix: ' & Confirm Pickup',
      detailBtn: 'Order Details & Support',
    },
    orders: {
      navTitle: 'Orders',
      tabAll: 'All',
      tabActive: 'Active',
      tabCompleted: 'Done',
      tabRefund: 'Refund',
      loadingText: 'Syncing orders...',
      loadFail: 'Failed to load orders',
      emptyText: 'No orders in this tab',
      goOrderBtn: 'Order Now',
      pickupCodePrefix: 'Code',
      paidPrefix: 'Paid',
      pickupBtn: 'Pickup',
      reorderBtn: 'Reorder',
    },
    detail: {
      navTitle: 'Order Details & Support',
      notFound: 'Order not found',
      orderNoPrefix: 'Order ID: ',
      fulfillmentPrefix: 'Fulfillment: ',
      itemsAndFeeTitle: 'Items & Summary',
      discountLabel: 'Discounts',
      payableLabel: 'Total Paid',
      timelineTitle: 'Fulfillment Timeline',
      refundRecordTitle: 'Express Refund Record',
      refundReasonPrefix: 'Reason: ',
      refundedPrefix: 'Refunded ',
      refundDetailPrefix: 'Note: ',
      cancelBtn: 'Cancel Order & Restore Assets',
      refundBtn: 'Request Express Refund',
      refundPopupTitle: 'Unmanned Store Express Support',
      reasonLabel: 'Issue Type',
      detailLabel: 'Details',
      detailPlaceholder: 'Describe issue (min 4 chars) for instant wallet refund',
      submitRefundBtn: 'Submit & Refund Instantly',
    },
    mine: {
      navTitle: 'Member & Store Ops',
      rechargeBtn: 'Top Up ¥50',
      walletBalance: 'Wallet',
      availableCoupons: 'Coupons',
      points: 'Points',
      couponsTitle: 'My Store Coupons',
      expiresPrefix: 'Expires ',
      usedLabel: 'Used',
      minusPrefix: 'Save ',
      prefsTitle: 'Preferences & Diagnostics',
      darkMode: 'Night Store Dark Mode',
      languageLabel: 'App Language / 语言',
      languageValue: 'English',
      weakNetLabel: 'Simulate Weak Network (50% Fail)',
      opsModeLabel: 'Store Operator Console',
      lowStockPrefix: 'Low Stock Alert (<=3: ',
      lowStockSuffix: ' SKUs)',
      restockBtn: 'Restock All',
      opsOkText: 'All SKUs stocked and cabinet temperatures nominal',
      slotPrefix: 'Slot ',
      leftPrefix: 'Left ',
    },
    popup: {
      switchStoreTitle: 'Switch Unmanned Store',
      distancePrefix: 'Distance ',
      selectedPrefix: 'Selected: ',
      addBagPrefix: 'Add to Bag · ',
      cartTitlePrefix: 'Bag Items (',
      clearCartBtn: 'Clear Bag',
      totalPrefix: 'Total ',
      checkoutBtn: 'Checkout',
    },
  },
}

export function useI18n() {
  const appStore = useAppStore()
  const m = computed<RetailMessages>(() => MESSAGES[appStore.locale])
  return {
    locale: computed<SupportedLocale>(() => appStore.locale),
    m,
  }
}
