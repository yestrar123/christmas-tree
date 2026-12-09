import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 子路径：https://USERNAME.github.io/christmas-tree/
// 本地开发使用根路径；如仓库名不同，可设置环境变量 VITE_BASE 覆盖。
const base = process.env.VITE_BASE || '/christmas-tree/'

export default defineConfig(({ command, isPreview }) => ({
  // 生产构建与 `vite preview` 都使用 GitHub Pages 子路径；仅开发服务器使用根路径
  base: command === 'build' || isPreview ? base : '/',
  plugins: [react()],
  server: { port: 5173, host: true },
  build: { target: 'es2020' },
}))
