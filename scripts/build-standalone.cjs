/**
 * 把 standalone 产物合成单文件 HTML
 * ---------------------------------
 * 目的：让 B 端也能像 A 端一样双击打开，不依赖 HTTP 服务。
 *
 * 踩过的两个坑：
 *   1. Vite 输出 <script type="module">，file:// 下 ESM 被跨域策略拦截
 *      → 改为 IIFE 格式 + 内联进 HTML
 *   2. 直接把 JS 内联在原 <head> 位置，脚本先于 <div id="root"> 执行，
 *      报 React error #299（Target container is not a DOM element）
 *      → 必须把内联脚本移到 </body> 之前
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dir = path.join(root, "standalone");
const outFile = path.join(dir, "index.html");

let html = fs.readFileSync(outFile, "utf8");

// 1) 取出 CSS 并内联
let cssInline = "";
html = html.replace(
  /<link[^>]*rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g,
  (m, href) => {
    cssInline += "\n<style>\n" + fs.readFileSync(path.join(dir, href), "utf8") + "\n</style>\n";
    return "";
  }
);

// 2) 取出 JS，暂存并从原位置移除
let jsInline = "";
html = html.replace(
  /<script[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g,
  (m, src) => {
    jsInline = fs.readFileSync(path.join(dir, src), "utf8");
    return "";
  }
);

// 3) CSS 放回 head 末尾
html = html.replace("</head>", cssInline + "</head>");

// 4) JS 放到 </body> 之前，确保 #root 已存在
html = html.replace("</body>", `<script>\n${jsInline}\n</script>\n</body>`);

fs.writeFileSync(outFile, html, "utf8");
const size = (fs.statSync(outFile).size / 1024).toFixed(0);
console.log(`✅ index.html 已生成（${size} KB，JS/CSS 全内联，脚本移至 body 末尾）`);

// 清理已内联的独立文件
for (const f of ["app.js", "app.css"]) {
  const p = path.join(dir, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}
console.log("已清理独立的 app.js / app.css");
