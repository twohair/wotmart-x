# 无人驿站 · WotMart 24H（新零售点单 / 无人门店全链路 uni-app x 应用）

基于 `wot-x-starter` 骨架与 `@wot-ui/x@2.5.0` 构建的 `uni-app x` (Vapor) 全链路零售与无人门店应用。

## 全链路核心能力

- **无人门店驾驶舱（`pages/index/index.uvue`）**：多门店切换、冷柜/保温柜实时温湿度与空闲柜格展示、进行中取餐码直达、爆品热选。
- **双模点单工作台（`pages/menu/index.uvue`）**：`wd-segmented` 切换「现制饮品轻食 / 无人鲜食货柜」，`wd-sidebar` 分类联动、`wd-search` 关键词/货道号检索、规格加价弹窗、购物袋明细抽屉。
- **扫码进店与智能货柜（`pages/scan/index.uvue`）**：`wd-qr-code` + `wd-count-down` 动态门禁码、开柜/RFID 拿取与放回实时识别、关门无感结算直出订单。
- **智能结算中心（`pages/checkout/index.uvue`）**：履约模式与预约时段（`wd-picker`）、最优优惠券推荐、积分抵扣、余额支付安全键盘（`wd-password-input` + `wd-keyboard`，测试密码 `123456`）。
- **取餐核销与开柜（`pages/pickup/index.uvue`）**：`wd-steps` 实时进度、二维码/条形码双码核销、`wd-dialog` 确认开柜与取餐完成。
- **订单中心与极速售后（`pages/orders/index.uvue`、`pages/order-detail/index.uvue`）**：状态筛选、再来一单、取消备货订单原路退回库存/券/余额、`wd-form` 极速售后退款。
- **会员中心与无人店运维（`pages/mine/index.uvue`）**：钱包充值、券包展示、深色模式 & 中英语言切换、弱网故障注入开关、低库存 SKU 预警与一键全店补货。

## 开发与校验

```bash
pnpm install
pnpm lint
pnpm type-check
pnpm test
```

> 运行与真机打包：请在 **HBuilderX 5.31+** 中打开 `retail-app/` 目录并运行至 Android / iOS / 鸿蒙 / 微信小程序 / Web。
