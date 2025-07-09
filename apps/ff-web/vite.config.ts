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
        manualChunks: {
          // 第三方库分包
          'vendor-vue': ['vue', 'vue-router'],
          'vendor-element': ['element-plus', '@element-plus/icons-vue'],
          'vendor-workspace': ['@ai/cache', '@ai/store', '@ai/request'],
          
          // 业务模块分包
          'auth': [
            './src/views/login/index.vue',
            './src/views/register/index.vue', 
            './src/views/reset-password/index.vue'
          ],
          'app-management': [
            './src/views/app/app-management/index.vue',
            './src/views/app/sdk-management/index.vue'
          ],
          'data-analysis': [
            './src/views/data-analysis/growth/index.vue',
            './src/views/data-analysis/user-behavior/index.vue',
            './src/views/data-analysis/conversion-funnel/index.vue'
          ],
          'super-app': [
            './src/views/super-app/ad-popup/config-list/index.vue',
            './src/views/super-app/ad-popup/popup-config/index.vue',
            './src/views/super-app/landing-page/column-list/index.vue',
            './src/views/super-app/landing-page/column-config/index.vue',
            './src/views/super-app/landing-page/page-list/index.vue',
            './src/views/super-app/landing-page/page-config/index.vue'
          ],
          'system': [
            './src/views/system/profile/account-info/index.vue',
            './src/views/system/profile/password-management/index.vue',
            './src/views/system/team-management/index.vue'
          ]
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
