# 数据结构

B 端为 React 单页应用，状态集中在 `App.jsx` 顶层的 `useState`。
数据持久化到 `localStorage`，键名 `qiyecamp-v1`。

---

## 顶层状态

```js
{
  sites:        [],   // 营位
  reservations: [],   // 预约
  waitlist:     [],   // 候补
  partners:     [],   // 合作营地
  selectedDate: "YYYY-MM-DD",
  activeView:   "map" | "arrivals" | "reservations" | "customers" | "settings",
  mapMode:      "map" | "list",
  modal:        null | { type, payload }
}
```

## sites[]（营位，9 个）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | `A01` / `B02` / `C03` |
| `zone` | string | 分区 |
| `size` | object | `{ length, width }` 单位米 |
| `electric` | string | `32A 交流电` / `16A` |
| `water` | string | `独立水口` / `共享水口` |
| `restroomDistance` | number | 离卫生间距离（米） |
| `status` | string | `available` / `occupied` / `arriving` / `maintenance` |
| `layout` | object | 平面图坐标 `{ x, y, w, h }`，百分比 |

**`layout` 是 B 端特有字段**：决定营位在平面图上的真实位置，
A 端用分区卡片布局，无此字段。

## reservations[]（预约）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 预约编号 |
| `siteId` | string | 营位 |
| `guest` | string | 住客姓名 |
| `phone` | string | 手机号 |
| `plate` | string | 车牌 |
| `vehicle` | string | 车型 |
| `people` | number | 人数 |
| `date` | string | 日期 |
| `eta` | string | 预计到达 `HH:mm` |
| `request` | string | 特殊需求 |
| `status` | string | `scheduled` / `arrived` / `delayed` |

## briefing（入场说明，运行时生成，不存储）

点开到店卡片时由 `buildBriefing(reservation)` 现算：

```js
{
  entrance:  "南门 · 访客入口（距你最近 260m）",
  speed:     "全程 ≤ 10 km/h",
  garbage:   "南门西侧 40m",
  greyWater: "洗漱间北侧",
  quiet:     "22:00 — 次日 07:00",
  route:     [{x,y}, ...]   // 路线图坐标
}
```

`route` 用于绘制从入口到车位的折线示意图，是 B 端相对 A 端的额外产出。

## partners[]（合作营地）

| 字段 | 说明 |
|---|---|
| `id` / `name` | 编号与名称 |
| `distance` | 距离（km） |
| `available` | 余位 |
| `electric` / `water` | 水电条件 |
| `maxLength` | 限长（米） |
| `contact` / `phone` | 联系人、电话 |

---

## 状态派生

| 派生值 | 计算方式 |
|---|---|
| 营位当日状态 | 由预约 + `layout` 位置共同决定，渲染时计算 |
| 到店三分类 | `scheduled` 且未超时 → 未到；`arrived` → 已到；超时未到 → 延迟 |
| 顶部统计 | 遍历 `sites` 按 `status` 计数 |

## 持久化

```js
useEffect(() => {
  localStorage.setItem("qiyecamp-v1", JSON.stringify(state));
}, [state]);
```

整体序列化，不做字段级 diff。首次加载若无缓存则写入示例数据。
