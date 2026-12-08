# 运行手册与故障排查

## 环境要求

| 项 | 要求 | 说明 |
|---|---|---|
| 浏览器 | Chrome / Edge / Firefox 近两年版本 | 用到 `navigator.clipboard`，有降级方案 |
| Node.js | ≥ 18 | 仅在需要 `server.js` 或跑测试时使用 |
| 操作系统 | 不限 | Windows / macOS / Linux 均可 |
| 网络 | 不需要 | 全部本地资源，无 CDN、无 API |

---

## 三种运行方式

### 1. 直接双击（最简单）

```
双击 index.html
```

**原理**：`index.html` 使用普通 `<script src="app.js">`（非 module），
资源为相对路径，`file://` 协议下无 CORS 限制。

### 2. 本地静态服务

```bash
node server.js
```

访问 `http://localhost:4173`。端口可用 `PORT` 环境变量覆盖：

```bash
PORT=8080 node server.js
```

### 3. 任意静态服务器

因为无构建步骤，用 Python 也可以：

```bash
python -m http.server 4173
```

---

## 自动化测试

```bash
# 终端 1
node server.js

# 终端 2
node browser-test.js
```

**前提**：Chrome 装在 `C:\Program Files\Google\Chrome\Application\chrome.exe`。
若路径不同，修改 `browser-test.js` 第 6 行的 `chromePath`。

**原理**：脚本启动一个 headless Chrome（调试端口 9333），
通过 CDP 连接真实页面，执行点击与断言。

---

## 故障排查

### 页面白屏

| 可能原因 | 检查方法 | 解决 |
|---|---|---|
| 浏览器拦截了本地文件脚本 | F12 控制台是否有 CORS 报错 | 改用 `node server.js` 起服务 |
| 打开了错误的文件 | 确认文件名为 `index.html` | 重新双击 |
| localStorage 数据损坏 | 控制台是否报 JSON 解析错误 | 清除站点数据后刷新 |

### 复制按钮无反应

`file://` 协议下 `navigator.clipboard` 可能被禁用。
代码已内置降级：创建隐藏 `textarea` + `document.execCommand('copy')`。
若仍失败，改用 `node server.js` 通过 HTTP 访问。

### 数据没保存

检查浏览器是否处于无痕模式——无痕窗口关闭后 `localStorage` 会清空。

### 测试脚本报 "Chrome DevTools did not start"

1. 确认端口 9333 未被占用
2. 确认 `chromePath` 路径正确
3. 确认 `server.js` 已在 4173 端口运行（脚本会访问该地址）

---

## 重置演示数据

浏览器控制台执行：

```javascript
localStorage.removeItem('qiyecamp-campground-v1');
location.reload();
```

---

## 代码结构说明

| 文件 | 职责 | 关键函数 |
|---|---|---|
| `index.html` | 页面骨架 + SVG 图标 sprite | — |
| `app.js` | 状态管理、渲染、事件绑定 | `loadState` / `saveState` / `render` |
| `styles.css` | 全部样式 | — |
| `server.js` | 静态文件服务 | — |
| `browser-test.js` | CDP 回归测试 | `run` / `evaluate` |

`app.js` 采用「单一 state + 全量重绘」模式：
所有交互修改 `state` 后调用 `saveState()` 与对应的 `render*()`，不做局部 DOM 补丁。
