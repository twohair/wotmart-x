import type {
  CouponItem,
  OrderRecord,
  PointsLedgerEntry,
  ProductCategory,
  ProductItem,
  StoreInfo,
  UserProfile,
} from '@/types/retail'

export interface RetailDatabase {
  stores: StoreInfo[]
  categories: ProductCategory[]
  products: ProductItem[]
  coupons: CouponItem[]
  orders: OrderRecord[]
  user: UserProfile
  pointsLedger: PointsLedgerEntry[]
  pickupSeq: number
}

function createInitialDatabase(): RetailDatabase {
  return {
    stores: [
      {
        id: 'store-cbd-01',
        name: '无人驿站 · 科创园区旗舰亭',
        address: '高新南九道 18 号 A 座首层无人智慧亭',
        distanceMeters: 180,
        status: '24h_open',
        coldCabinetTemp: 4.1,
        hotCabinetTemp: 62.5,
        freeLockers: 14,
        tags: ['24H无人值守', 'RFID货柜', '智能保温柜'],
      },
      {
        id: 'store-metro-02',
        name: '无人驿站 · 地铁站厅快闪柜',
        address: '科技园站 B 口换乘通道东侧 20m',
        distanceMeters: 460,
        status: '24h_open',
        coldCabinetTemp: 3.8,
        hotCabinetTemp: 61.0,
        freeLockers: 9,
        tags: ['即拿即走', '现制咖啡角'],
      },
      {
        id: 'store-park-03',
        name: '无人驿站 · 滨海公寓社区站',
        address: '蓝楹路 66 号北门智能微超',
        distanceMeters: 1250,
        status: 'restocking',
        coldCabinetTemp: 4.5,
        hotCabinetTemp: 60.2,
        freeLockers: 18,
        tags: ['生鲜补货中', '夜间特惠'],
      },
    ],
    categories: [
      { id: 'cat-coffee', mode: 'crafted', label: '现磨咖啡' },
      { id: 'cat-tea', mode: 'crafted', label: '鲜萃果茶' },
      { id: 'cat-bakery', mode: 'crafted', label: '现烤轻食' },
      { id: 'cat-bento', mode: 'cabinet', label: '鲜食便当' },
      { id: 'cat-salad', mode: 'cabinet', label: '轻卡沙拉' },
      { id: 'cat-drink', mode: 'cabinet', label: '冷柜饮品' },
    ],
    products: [
      {
        id: 'sku-latte',
        categoryId: 'cat-coffee',
        mode: 'crafted',
        name: '生椰冷萃拿铁',
        subtitle: 'IIAC 金奖豆现磨萃取，零乳糖植物椰乳',
        badgeText: '门店TOP1',
        priceCents: 1800,
        originalPriceCents: 2400,
        slotCode: 'M1-01',
        stock: 20,
        isHot: true,
        specGroups: [
          {
            id: 'size',
            title: '杯型',
            multiple: false,
            required: true,
            options: [
              { id: 'regular', label: '标准杯', priceDeltaCents: 0 },
              { id: 'large', label: '超大杯', priceDeltaCents: 300 },
            ],
          },
          {
            id: 'temp',
            title: '温度',
            multiple: false,
            required: true,
            options: [
              { id: 'ice', label: '标准冰', priceDeltaCents: 0 },
              { id: 'less_ice', label: '少冰', priceDeltaCents: 0 },
              { id: 'hot', label: '热饮', priceDeltaCents: 0 },
            ],
          },
          {
            id: 'topping',
            title: '加料定制',
            multiple: true,
            required: false,
            options: [
              { id: 'espresso', label: '加浓缩', priceDeltaCents: 400 },
              { id: 'oat', label: '换燕麦奶', priceDeltaCents: 300 },
            ],
          },
        ],
      },
      {
        id: 'sku-americano',
        categoryId: 'cat-coffee',
        mode: 'crafted',
        name: '山茶花美式',
        subtitle: '清冽花香拼配，0 糖 0 脂提神首选',
        badgeText: '人气',
        priceCents: 1500,
        originalPriceCents: 1900,
        slotCode: 'M1-02',
        stock: 16,
        isHot: true,
        specGroups: [
          {
            id: 'temp',
            title: '温度',
            multiple: false,
            required: true,
            options: [
              { id: 'ice', label: '冰饮', priceDeltaCents: 0 },
              { id: 'hot', label: '热饮', priceDeltaCents: 0 },
            ],
          },
          {
            id: 'sweet',
            title: '甜度',
            multiple: false,
            required: true,
            options: [
              { id: 'zero', label: '无糖', priceDeltaCents: 0 },
              { id: 'half', label: '微甜', priceDeltaCents: 0 },
            ],
          },
        ],
      },
      {
        id: 'sku-matcha',
        categoryId: 'cat-tea',
        mode: 'crafted',
        name: '宇治抹茶牛乳茶',
        subtitle: '冷泡手打抹茶融合鲜牛乳，清甜顺滑',
        badgeText: '新品',
        priceCents: 1900,
        originalPriceCents: 2300,
        slotCode: 'M2-01',
        stock: 12,
        isHot: false,
        specGroups: [
          {
            id: 'sweet',
            title: '甜度',
            multiple: false,
            required: true,
            options: [
              { id: 'half', label: '五分糖', priceDeltaCents: 0 },
              { id: 'less', label: '三分糖', priceDeltaCents: 0 },
            ],
          },
          {
            id: 'topping',
            title: '小料',
            multiple: true,
            required: false,
            options: [
              { id: 'jelly', label: '寒天晶球', priceDeltaCents: 200 },
            ],
          },
        ],
      },
      {
        id: 'sku-panini',
        categoryId: 'cat-bakery',
        mode: 'crafted',
        name: '黑椒牛肉恰巴塔',
        subtitle: '现烤酥脆麦香面包夹低温慢煮牛肉片',
        badgeText: '热销',
        priceCents: 2200,
        originalPriceCents: 2600,
        slotCode: 'M3-01',
        stock: 3,
        isHot: true,
        specGroups: [
          {
            id: 'heat',
            title: '出餐处理',
            multiple: false,
            required: true,
            options: [
              { id: 'toasted', label: '现烤加热', priceDeltaCents: 0 },
              { id: 'sliced', label: '对半切块', priceDeltaCents: 0 },
            ],
          },
        ],
      },
      {
        id: 'sku-bento-teriyaki',
        categoryId: 'cat-bento',
        mode: 'cabinet',
        name: '照烧鸡腿温泉蛋便当',
        subtitle: '货道 A1-01 · 每日凌晨冷链直达，自提柜免费复热',
        badgeText: '货柜热销',
        priceCents: 2490,
        originalPriceCents: 2990,
        slotCode: 'A1-01',
        stock: 8,
        isHot: true,
        specGroups: [],
      },
      {
        id: 'sku-bento-beef',
        categoryId: 'cat-bento',
        mode: 'cabinet',
        name: '黑金和牛咖喱饭',
        subtitle: '货道 A1-04 · 36 小时慢熬浓香日式咖喱',
        badgeText: '限量',
        priceCents: 2890,
        originalPriceCents: 3400,
        slotCode: 'A1-04',
        stock: 2,
        isHot: false,
        specGroups: [],
      },
      {
        id: 'sku-salad-salmon',
        categoryId: 'cat-salad',
        mode: 'cabinet',
        name: '烟熏三文鱼藜麦碗',
        subtitle: '货道 B2-02 · 仅 380kcal，配焙煎芝麻酱',
        badgeText: '轻食TOP',
        priceCents: 2680,
        originalPriceCents: 3200,
        slotCode: 'B2-02',
        stock: 6,
        isHot: true,
        specGroups: [],
      },
      {
        id: 'sku-drink-sparkling',
        categoryId: 'cat-drink',
        mode: 'cabinet',
        name: '白桃乌龙气泡水 480ml',
        subtitle: '货道 C3-05 · 4℃ 冷柜直取，0 糖真茶底',
        badgeText: '直取',
        priceCents: 650,
        originalPriceCents: 800,
        slotCode: 'C3-05',
        stock: 15,
        isHot: false,
        specGroups: [],
      },
      {
        id: 'sku-drink-milk',
        categoryId: 'cat-drink',
        mode: 'cabinet',
        name: 'A2 高钙低温鲜牛奶 250ml',
        subtitle: '货道 C3-08 · 巴氏杀菌 7 天短保鲜奶',
        badgeText: '缺货预警',
        priceCents: 880,
        originalPriceCents: 1050,
        slotCode: 'C3-08',
        stock: 2,
        isHot: false,
        specGroups: [],
      },
    ],
    coupons: [
      {
        id: 'cp-20-5',
        title: '全场满 20 减 5 元无人店体验券',
        minSpendCents: 2000,
        discountCents: 500,
        applicableMode: 'all',
        expiresAt: '2026-12-31',
        used: false,
      },
      {
        id: 'cp-35-10',
        title: '鲜食货柜满 35 减 10 元券',
        minSpendCents: 3500,
        discountCents: 1000,
        applicableMode: 'cabinet',
        expiresAt: '2026-12-31',
        used: false,
      },
      {
        id: 'cp-15-3',
        title: '现制饮品满 15 减 3 元券',
        minSpendCents: 1500,
        discountCents: 300,
        applicableMode: 'crafted',
        expiresAt: '2026-12-31',
        used: false,
      },
    ],
    orders: [
      {
        id: 'WM202612010038',
        storeId: 'store-cbd-01',
        storeName: '无人驿站 · 科创园区旗舰亭',
        fulfillmentMode: 'pickup_cabinet',
        paymentMethod: 'wechat',
        pickupTimeLabel: '立即制作 · 约 5 分钟入柜',
        pickupCode: 'A038',
        lockerCode: 'B08',
        status: 'ready_pickup',
        items: [
          {
            productId: 'sku-latte',
            name: '生椰冷萃拿铁',
            mode: 'crafted',
            slotCode: 'M1-01',
            specSummary: '标准杯 / 少冰',
            unitPriceCents: 1800,
            quantity: 1,
          },
        ],
        subtotalCents: 1800,
        couponDiscountCents: 300,
        pointsDiscountCents: 0,
        pointsUsed: 0,
        payableCents: 1500,
        couponId: null,
        createdAtText: '11:24:10',
        timeline: [
          { status: 'preparing', label: '无人吧台自动接单萃取', timeText: '11:24:12' },
          { status: 'ready_pickup', label: '已存入 B08 号保温自提柜', timeText: '11:27:45' },
        ],
        refundRecord: null,
      },
    ],
    user: {
      id: 'usr-wotmart-001',
      nickname: '驿站体验官',
      levelName: '黑金 VIP · 享 95 折积分翻倍',
      balanceCents: 12800,
      points: 650,
    },
    pointsLedger: [
      { id: 'pt-1', title: '每日签到领积分', delta: 50, timeText: '今天 08:30' },
      { id: 'pt-2', title: '门店首次扫码进店奖励', delta: 200, timeText: '昨天 19:15' },
    ],
    pickupSeq: 39,
  }
}

let dbInstance: RetailDatabase = createInitialDatabase()

export function getMockDatabase(): RetailDatabase {
  return dbInstance
}

export function resetMockDatabase(): RetailDatabase {
  dbInstance = createInitialDatabase()
  return dbInstance
}
