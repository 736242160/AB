# 运行手册

## 环境要求

| 项 | 双击单文件 | 源码开发 |
|---|---|---|
| 浏览器 | Chrome / Edge / Firefox 近两年版本 | 同左 |
| Node.js | **不需要** | ≥ 18 |
| npm | **不需要** | 需要 |
| 网络 | **不需要** | 首次 `npm install` 需要 |

---

## 三种运行方式

### 1. 双击单文件（最简单，推荐验收用）

```
双击 standalone/index.html
```

单文件 265 KB，JS/CSS 已全部内联，`file://` 下可运行。

### 2. 本地开发

```bash
npm install
npm run dev          # http://localhost:5173
```

支持热更新。

### 3. 构建后预览

```bash
npm install
npm run build:all    # 同时生成 dist 和 standalone
npm run preview      # http://localhost:5173
```

---

## 构建命令对照

| 命令 | 产物 | 用途 |
|---|---|---|
| `npm run build` | `dist/`（index.html + assets/） | HTTP 部署 |
| `npm run build:standalone` | `standalone/index.html` | 双击打开 |
| `npm run build:all` | 两者都出 | 完整交付 |

### `build:standalone` 的三步

1. `vite build --mode inline`：输出 IIFE 格式（`format: "iife"`），去掉 ESM 语义
2. `scripts/build-standalone.cjs`：把 `app.js`、`app.css` 内联进 HTML
3. **把内联 `<script>` 移到 `</body>` 之前**

第 3 步不可省。若脚本留在 `<head>`，会先于 `<div id="root">` 执行，
报 `React error #299: Target container is not a DOM element`，页面白屏。

---

## 故障排查

### 双击 `dist/index.html` 白屏

**这是原始产物的问题**，不是你的环境问题。原因有两层：

1. Vite 未配 `base`，资源路径为 `/assets/...` 绝对路径 → `file://` 下 404
2. 即使改成相对路径，`<script type="module">` 在 `file://` 下仍被跨域策略拦截

**解决**：用 `standalone/index.html`，或起本地服务。

### 双击 `standalone/index.html` 仍白屏

| 检查 | 方法 |
|---|---|
| 文件是否完整 | 大小应约 265 KB |
| 控制台报错 | F12 看是否有 `React error #299`（脚本位置问题）或 `#418`（数据问题） |
| 是否改过源码后忘了重建 | 重新跑 `npm run build:standalone` |

### `npm install` 报 `EPERM`

多见于受限环境（沙箱、只读缓存）。可尝试：

```bash
npm install --cache ./.npm-cache
```

### `vite build` 报 `Cannot read directory "../../../.."`

`vite.config.js` 的 `root` 被解析错了。本快照的配置未设 `root`，
默认取配置文件所在目录，不应出现此错误。
若出现，检查是否在错误的目录下执行了 `npm run build`。

### 端口 5173 被占用

```bash
npx vite --port 5174
```

---

## 重置演示数据

浏览器控制台：

```js
localStorage.removeItem("qiyecamp-v1");
location.reload();
```

---

## 代码结构

| 文件 | 行数 | 职责 |
|---|---|---|
| `src/App.jsx` | 1974 | 全部组件：布局、营位图、到店、预约、候补、设置 |
| `src/main.jsx` | 10 | React 挂载 |
| `src/styles.css` | 3604 | 全部样式 |

`App.jsx` 为单文件组件结构，未做组件拆分。
状态用 `useState` 集中在顶层，通过 props 下发。

### 关键函数

| 函数 | 作用 |
|---|---|
| `buildBriefing(reservation)` | 生成入场说明对象（五要素 + 路线坐标） |
| `getSiteState(site, date)` | 计算营位当日状态 |
| `groupArrivals(list)` | 按未到 / 已到 / 延迟分组 |

---

## 与原产物的差异

本快照相对原始产物做了以下修改，均为**修复交付缺陷**，未改动业务逻辑：

| 修改 | 原因 |
|---|---|
| `vite.config.js` 增加 `base: "./"` 与 inline 构建模式 | 原配置导致 `dist` 无法直接打开 |
| 新增 `scripts/build-standalone.cjs` | 产出可直接双击的单文件版 |
| `package.json` 增加 `build:standalone`、`build:all` 脚本 | 便于复现构建 |
| 剔除 `dev.log` 等 6 个调试日志 | 非交付物 |
| 剔除 `node_modules`、`dist` | 依赖与构建产物不入库 |
