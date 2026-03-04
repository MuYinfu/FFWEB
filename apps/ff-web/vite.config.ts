import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
export default defineConfig(({ mode }) => ({
  base: mode === 'production' || mode === 'test' ? '/ff-web/' : '/',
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
  optimizeDeps: {
    // 预构建工作区包，避免运行时模块初始化问题
    include: ['@ai/store', '@ai/cache', '@ai/request'],
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // 第三方库分包
          if (id.includes('node_modules')) {
            // Vue 生态系统
            if (
              id.includes('vue') ||
              id.includes('vue-router') ||
              id.includes('pinia')
            ) {
              return 'vendor-vue';
            }
            // Element Plus 相关
            if (id.includes('element-plus')) {
              return 'vendor-element';
            }
            // 其他第三方库
            return 'vendor';
          }

          // 工作区内部包统一处理，避免循环依赖
          if (id.includes('@ai/')) {
            return 'workspace';
          }

          // 其他代码让Vite自动处理
          return undefined;
        },
      },
    },
    // 启用代码分割
    chunkSizeWarningLimit: 1000,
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
            console.log(
              'Received Response from the Target:',
              proxyRes.statusCode,
              req.url
            );
          });
        },
      },
      '/ad/v1': {
        target: 'http://localhost:8089',
        changeOrigin: true,
        secure: false,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.error('Proxy error for /ad/v1:', err);
          });
        },
      },
    },
  },
}));
