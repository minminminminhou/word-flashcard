import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// 手机版构建：纯静态产物（相对路径），不套妙搭的 output/output_resource 分层
const buildId = String(Date.now());

function stampBuildPlugin(): Plugin {
  return {
    name: 'stamp-build',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(import.meta.dirname, 'dist-phone');
      // public/word-images 是 2048px 原图（1.5GB），手机版只用 512px 副本，构建后剔除
      const heavyDir = path.join(dist, 'word-images');
      if (fs.existsSync(heavyDir)) fs.rmSync(heavyDir, { recursive: true, force: true });
      const swPath = path.join(dist, 'sw.js');
      if (fs.existsSync(swPath)) {
        // 收集带 hash 的入口资源，注入 Service Worker 预缓存列表
        const assetsDir = path.join(dist, 'assets');
        const precache: string[] = [];
        if (fs.existsSync(assetsDir)) {
          for (const name of fs.readdirSync(assetsDir)) {
            if (/\.(js|css|woff2?|ttf)$/.test(name)) precache.push(`./assets/${name}`);
          }
        }
        const stamped = fs.readFileSync(swPath, 'utf-8')
          .replace('__BUILD_ID__', buildId)
          .replace('[/* __PRECACHE__ */]', JSON.stringify(precache));
        fs.writeFileSync(swPath, stamped, 'utf-8');
      }
      fs.writeFileSync(
        path.join(dist, 'version.json'),
        JSON.stringify({ version: '1.6.2', buildId, builtAt: new Date().toISOString() }, null, 2) + '\n',
        'utf-8',
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stampBuildPlugin()],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist-phone',
    emptyOutDir: true,
    target: 'es2019',
  },
});




