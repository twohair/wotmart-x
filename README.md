<p align="center">
  <img src="./static/icons/icon-1024.png" width="96" height="96" alt="无人驿站 WotMart 24H Logo" />
</p>

<h1 align="center">无人驿站 · WotMart 24H</h1>

<p align="center">
  基于 <code>uni-app x</code>（Vapor）与 <code>@wot-ui/x@2.5.0</code> 构建的「新零售点单 / 无人门店」全链路跨端示例应用
</p>

## 实机界面预览（Android 真机 / 模拟器实拍）

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./docs/screenshots/01-home.png" width="210" alt="无人门店驾驶舱" /><br />
      <sub><b>1. 无人门店驾驶舱</b><br />多店切换 · 温控柜格 · 爆品热选</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/02-menu.png" width="210" alt="双模点单工作台" /><br />
      <sub><b>2. 双模智慧点单</b><br />现制轻食 / 无人鲜食货柜切换</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/03-scan.png" width="210" alt="扫码进店与 RFID 货柜" /><br />
      <sub><b>3. 扫码开柜 & RFID</b><br />动态门禁码 · 拿取放回无感结算</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/04-checkout.png" width="210" alt="智能结算中心" /><br />
      <sub><b>4. 智能结算中心</b><br />最优券匹配 · 积分抵扣 · 余额支付</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="./docs/screenshots/05-pickup.png" width="210" alt="取餐核销与开柜" /><br />
      <sub><b>5. 取餐核销与开柜</b><br />履约步骤 · 二维码 / 条形码双核销</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/06-orders.png" width="210" alt="订单中心" /><br />
      <sub><b>6. 订单中心</b><br />状态筛选 · 取餐跳转 · 再来一单</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/07-mine-light.png" width="210" alt="会员中心" /><br />
      <sub><b>7. 会员与偏好中心</b><br />VIP 充值 · 券包 · 中英双语切换</sub>
    </td>
    <td align="center" width="25%">
      <img src="./docs/screenshots/08-mine-dark-ops.png" width="210" alt="深色模式与无人店运维" /><br />
      <sub><b>8. 深色模式 & 运维视角</b><br />低库存预警 · 一键全店补货</sub>
    </td>
  </tr>
</table>

## 全链路核心能力

- **无人门店驾驶舱（`pages/index/index.uvue` + `HomeTabView.vue`）**：多门店切换、冷柜/保温柜实时温湿度与空闲柜格展示、进行中取餐码直达、爆品热选。
- **双模点单工作台（`MenuTabView.vue` / `pages/menu/index.uvue`）**：`wd-segmented` 切换「现制饮品轻食 / 无人鲜食货柜」，`wd-sidebar` 分类联动、`wd-search` 关键词/货道号检索、规格加价弹窗、购物袋明细抽屉。
- **扫码进店与智能货柜（`pages/scan/index.uvue`）**：`wd-qr-code` + `wd-count-down` 动态门禁码、开柜/RFID 拿取与放回实时识别、关门无感结算直出订单。
- **智能结算中心（`pages/checkout/index.uvue`）**：履约模式与预约时段（`wd-picker`）、最优优惠券推荐、积分抵扣、余额支付安全键盘（`wd-password-input` + `wd-keyboard`，测试密码 `123456`）。
- **取餐核销与开柜（`pages/pickup/index.uvue`）**：`wd-steps` 实时进度、二维码/条形码双码核销、`wd-dialog` 确认开柜与取餐完成。
- **订单中心与极速售后（`OrdersTabView.vue`、`pages/order-detail/index.uvue`）**：状态筛选、再来一单、取消备货订单原路退回库存/券/余额、`wd-form` 极速售后退款。
- **会员中心与无人店运维（`MineTabView.vue` / `pages/mine/index.uvue`）**：钱包充值、券包展示、深色模式 & 中英语言实时切换、弱网故障注入开关、低库存 SKU 预警与一键全店补货。

## 开发与校验

```bash
pnpm install
pnpm lint
pnpm type-check
pnpm test
```

> 运行与真机打包：请在 **HBuilderX 5.31+** 中打开 `wotmart-x/` 目录并运行至 Android / iOS / 鸿蒙 / 微信小程序 / Web。
