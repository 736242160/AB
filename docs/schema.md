# 数据结构（localStorage）

存储键：`qiyecamp-campground-v1`

## state 根对象

```json
{
  "sites":        [],
  "reservations": [],
  "waitlist":     [],
  "partners":     [],
  "availabilityDate": "YYYY-MM-DD",
  "settings":     {}
}
```

## sites[]（营位，18 条）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 营位编号，如 `A01` / `B03` / `C05` |
| `zone` | string | 分区：`A` 湖景 / `B` 林间 / `C` 草坪 |
| `area` | string | 分区中文名，如「湖景营位」 |
| `sizeLength` | number | 长（米） |
| `sizeWidth` | number | 宽（米） |
| `electric` | string | 电力：`32A` / `16A` / `无` |
| `water` | string | 供水：`独立水口` / `公共水口` / `无` |
| `trailerFit` | boolean | 是否适合拖挂房车 |
| `trailerLimit` | number | 拖挂上限（米），不适配时为 0 |
| `restroomDistance` | number | 离卫生间距离（米） |
| `baseStatus` | string | 基础状态：`available` / `maintenance` |
| `baseOccupied` | object\|null | 常驻占用信息 `{guest, plate, vehicle, people, until}` |

**状态推导**：`当日实际状态` 由 `baseStatus` + `baseOccupied` + 该日预约共同计算，
不直接存储，避免数据不一致。

## reservations[]（预约）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 预约编号 |
| `siteId` | string | 占用营位 |
| `guest` | string | 住客姓名 |
| `phone` | string | 手机号 |
| `plate` | string | 车牌号 |
| `vehicle` | string | 车型 |
| `vehicleModel` | string | 车辆型号 |
| `people` | number | 到店人数 |
| `date` | string | 入营日期 `YYYY-MM-DD` |
| `eta` | string | 预计到达时间 `HH:mm` |
| `special` | string | 特殊需求 |
| `status` | string | `scheduled` 未到 / `arrived` 已到 / `delayed` 延迟 |

**延迟判定**：`status === 'scheduled'` 且当前时间超过 `eta` 加阈值，展示层归入「延迟」，
不写回存储，避免时间基准漂移。

## waitlist[]（候补）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 候补编号 `W001` 起 |
| `date` | string | 日期 |
| `guest` / `phone` / `plate` / `people` / `vehicle` / `eta` / `special` | — | 同预约 |
| `partnerId` | string\|null | 分配的合作营地 |
| `createdAt` | string | 创建时间 ISO |

## partners[]（合作营地）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | `partner-1` 等 |
| `name` | string | 营地名称 |
| `direction` | string | 方位描述 |
| `address` | string | 详细地址 |
| `contact` | string | 联系人 |
| `phone` | string | 联系电话 |
| `distanceKm` | number | 距离（公里） |
| `available` | number | 当前余位 |
| `facilities` | array | 设施列表 |

## settings

| 字段 | 说明 |
|---|---|
| `campName` | 营地名称，用于入场说明抬头 |
| `entrance` | 推荐入口文案 |
| `route` | 入园路线 |
| `speed` | 限速要求 |
| `trash` | 垃圾投放点 |
| `grayWater` | 灰水排放位置 |
| `quietHours` | 夜间安静时间 |

---

## 一致性保证

1. **单一写入点**：所有变更走 `saveState()`，全量序列化写入
2. **状态派生而非存储**：营位当日状态、延迟判定都在渲染时计算
3. **容错读取**：`loadState()` 对缺字段做默认值补齐，旧数据不会导致页面崩溃
