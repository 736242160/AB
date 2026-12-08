import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * 双产物配置：
 *   dist/      —— 常规构建（index.html + assets/），用于 HTTP 部署
 *   standalone/—— 单文件内联构建，用于 file:// 双击直接打开
 *
 * 为什么需要 standalone：
 *   Vite 默认输出 <script type="module">，file:// 协议下浏览器会按跨域处理
 *   并拦截 ESM 加载，即使把路径改成相对路径 ./assets/ 仍会白屏。
 *   解法是把 JS/CSS 全部内联进 HTML，并用 IIFE 格式去掉 module 语义。
 */
export default defineConfig(({ mode }) => {
  const inline = mode === "inline";
  return {
    plugins: [react()],
    base: "./",
    build: inline
      ? {
          outDir: "standalone",
          assetsInlineLimit: 100 * 1024 * 1024,  // 全部内联
          cssCodeSplit: false,
          rollupOptions: {
            output: {
              format: "iife",
              inlineDynamicImports: true,
              entryFileNames: "app.js",
              assetFileNames: "app.[ext]",
            },
          },
        }
      : { outDir: "dist" },
    server: { host: "0.0.0.0", port: 5173 },
    preview: { host: "0.0.0.0", port: 5173 },
  };
});
