# 栖野营地 · 营地管理（B 端快照）

面向独立房车营地主理人的桌面端预约与到店管理工具。

技术栈：**React 18 + Vite 6**。

---

## 三种打开方式

### 方式一：双击单文件（无需任何环境）

双击 `standalone/index.html`。

这是把 JS/CSS 全部内联后的单文件版本，`file://` 协议下可直接运行，
不依赖 Node、不需要起服务、不需要 `npm install`。

### 方式二：本地开发

```bash
npm install
npm run dev        # http://localhost:5173
```

### 方式三：构建后预览

```bash
npm install
npm run build      # 输出 dist/
npm run preview
```

---

## 构建说明

本项目有**两种产物**：

| 命令 | 产物 | 用途 |
|---|---|---|
| `npm run build` | `dist/`（index.html + assets/） | HTTP 部署 |
| `npm run build:standalone` | `standalone/index.html` | **双击直接打开** |

`build:standalone` 做了什么：

1. 用 `--mode inline` 构建，`vite.config.js` 中把输出格式设为 `iife`（去掉 ESM 语义）
2. `scripts/build-standalone.cjs` 把 JS/CSS 内联进 HTML
3. **关键**：内联脚本必须放在 `</body>` 之前——放在 `<head>` 里会先于
   `<div id="root">` 执行，报 `React error #299 (Target container is not a DOM element)`

### 为什么需要单独做单文件版

Vite 默认输出 `<script type="module">`。`file://` 协议下浏览器会把 ESM 加载
按跨域处理并拦截，即使把 `base` 设为 `./` 改成相对路径仍然白屏。
只有「IIFE 格式 + 内联脚本 + 脚本置于 body 末尾」三条同时满足才能双击运行。

---

## 功能

### 营位图
- **实时平面图**布局：9 个营位按真实方位摆放，标注洗水槽、垃圾站、营地入口
- 每个营位卡片显示：尺寸（如 8.6 × 4.2 m）、水电（32A / 独立水口）、
  离卫生间距离（约 60m）、当日状态
- 顶部统计：可预约 / 已入住 / 待到达 / 维护中
- 右侧详情面板：选营位后显示规格、今日到店住客、可「打开营位单」「新建预约」
- 支持平面图 / 列表视图切换

### 到店管理
- 按时间排序，分「未到 / 已到 / 延迟」三列
- 延迟项标注超时时长

### 入场说明
点击到店卡片弹出说明，含 5 项要素 + **路线示意图**：

| 要素 | 示例内容 |
|---|---|
| 推荐入口 | 南门 · 访客入口（距你最近 260m） |
| 园内限速 | 全程 ≤ 10 km/h |
| 垃圾投放 | 南门西侧 40m |
| 灰水排放 | 洗漱间北侧 |
| 夜间安静 | 22:00 — 次日 07:00 |

底部提供「复制说明」「打印」「确认到店并发送」。

### 预约与候补
- 新建预约表单
- 满位候补：分配附近合作营地并生成导航说明

---

## 目录结构

```
run-b/
├── README.md                      # 本文件
├── index.html                     # Vite 入口模板
├── package.json                   # 依赖与脚本
├── vite.config.js                 # 构建配置（含 inline 模式）
├── standalone/
│   └── index.html                 # ★ 单文件版，双击即开
├── src/
│   ├── main.jsx                   # React 挂载入口
│   ├── App.jsx                    # 全部组件与业务逻辑（1974 行）
│   └── styles.css                 # 样式（3604 行）
├── scripts/
│   └── build-standalone.cjs       # 单文件合成脚本
└── docs/
    ├── schema.md                  # 数据结构
    ├── acceptance.md              # 端到端验收
    └── runbook.md                 # 运行与故障排查
```

## 依赖

| 包 | 版本 | 用途 |
|---|---|---|
| react | ^18.3.1 | UI 框架 |
| react-dom | ^18.3.1 | DOM 渲染 |
| lucide-react | ^0.468.0 | 图标 |
| vite | ^6.0.5 | 构建工具 |
| @vitejs/plugin-react | ^4.3.4 | React 支持 |

## 已知问题

- 原始产物的 `vite.config.js` 未配置 `base`，`dist` 使用 `/assets/...` 绝对路径，
  双击会 404 白屏。本快照已修正为 `base: "./"` 并补充 `standalone` 单文件版。
- 原始产物未包含自动化测试，本快照的验收依赖手工流程（见 `docs/acceptance.md`）。
