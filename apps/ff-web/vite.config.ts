import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/ff-web/' : '/',
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // 第三方库分包
          if (id.includes('node_modules')) {
            // Vue 生态系统
            if (id.includes('vue') || id.includes('vue-router') || id.includes('pinia')) {
              return 'vendor-vue';
            }
            // Element Plus 相关
            if (id.includes('element-plus') || id.includes('@element-plus')) {
              return 'vendor-element';
            }
            // 工作区内部包
            if (id.includes('@ai/')) {
              return 'vendor-workspace';
            }
            // 其他常用第三方库
            if (id.includes('axios') || id.includes('dayjs') || id.includes('lodash')) {
              return 'vendor-utils';
            }
            // 其他第三方库
            return 'vendor';
          }

          // 业务模块分包
          // 认证模块
          if (id.includes('/views/login/') || 
              id.includes('/views/register/') || 
              id.includes('/views/reset-password/')) {
            return 'auth';
          }

          // 应用管理模块
          if (id.includes('/views/app/')) {
            return 'app-management';
          }

          // 数据分析模块
          if (id.includes('/views/data-analysis/')) {
            return 'data-analysis';
          }

          // 超级应用模块
          if (id.includes('/views/super-app/')) {
            return 'super-app';
          }

          // 系统设置模块
          if (id.includes('/views/system/')) {
            return 'system';
          }

          // 品牌广告模块（完整）
          if (id.includes('/views/brand-advertising/')) {
            return 'brand-advertising';
          }

          // 类型定义文件
          if (id.includes('/types/')) {
            return 'types';
          }

          // 工具函数和组件
          if (id.includes('/utils/') || id.includes('/components/')) {
            return 'shared';
          }
        }
      }
    },
    // 启用代码分割
    chunkSizeWarningLimit: 1000
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "@/styles/variables" as *;
          @use "@/styles/mixins" as *;
        `,
      },
    },
  },
  server: {
    port: 8080,
    proxy: {
      // 代理API请求到后端服务器
      '/api': {
        target: 'http://101.200.230.25:8080',
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (_proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      },
    },
  },
}));
