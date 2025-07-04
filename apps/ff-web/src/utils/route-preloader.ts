/**
 * 路由预加载工具
 * 提供智能的路由预加载策略
 */

interface PreloadConfig {
  delay?: number; // 延迟时间（毫秒）
  priority?: 'high' | 'medium' | 'low'; // 优先级
  condition?: () => boolean; // 预加载条件
}

interface RoutePreloadItem {
  path: string;
  config?: PreloadConfig;
}

class RoutePreloader {
  private preloadedRoutes = new Set<string>();
  private preloadQueue: RoutePreloadItem[] = [];
  private isPreloading = false;

  /**
   * 添加路由到预加载队列
   */
  addToQueue(routes: RoutePreloadItem[]) {
    this.preloadQueue.push(...routes);
    this.processQueue();
  }

  /**
   * 立即预加载指定路由
   */
  async preloadRoute(path: string): Promise<void> {
    if (this.preloadedRoutes.has(path)) {
      return;
    }

    try {
      await import(/* webpackChunkName: "preload-[request]" */ `../views/${path}`);
      this.preloadedRoutes.add(path);
      console.log(`✅ 预加载成功: ${path}`);
    } catch (error) {
      console.warn(`⚠️ 预加载失败: ${path}`, error);
    }
  }

  /**
   * 处理预加载队列
   */
  private async processQueue() {
    if (this.isPreloading || this.preloadQueue.length === 0) {
      return;
    }

    this.isPreloading = true;

    // 按优先级排序
    const sortedQueue = this.preloadQueue.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const aPriority = priorityOrder[a.config?.priority || 'medium'];
      const bPriority = priorityOrder[b.config?.priority || 'medium'];
      return aPriority - bPriority;
    });

    for (const item of sortedQueue) {
      // 检查预加载条件
      if (item.config?.condition && !item.config.condition()) {
        continue;
      }

      // 应用延迟
      if (item.config?.delay) {
        await new Promise(resolve => setTimeout(resolve, item.config!.delay!));
      }

      await this.preloadRoute(item.path);
    }

    this.preloadQueue = [];
    this.isPreloading = false;
  }

  /**
   * 基于用户行为的智能预加载
   */
  setupIntelligentPreload() {
    // 鼠标悬停预加载
    this.setupHoverPreload();
    
    // 空闲时间预加载
    this.setupIdlePreload();
    
    // 网络状态感知预加载
    this.setupNetworkAwarePreload();
  }

  /**
   * 鼠标悬停预加载
   */
  private setupHoverPreload() {
    document.addEventListener('mouseover', (event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[href], [data-preload]');
      
      if (link) {
        const href = link.getAttribute('href') || link.getAttribute('data-preload');
        if (href && href.startsWith('/')) {
          // 延迟预加载，避免误触
          setTimeout(() => {
            this.extractRouteFromPath(href);
          }, 100);
        }
      }
    });
  }

  /**
   * 空闲时间预加载
   */
  private setupIdlePreload() {
    if ('requestIdleCallback' in window) {
      const preloadOnIdle = () => {
        requestIdleCallback(() => {
          this.addToQueue([
            { path: 'app-management/index.vue', config: { priority: 'high' } },
            { path: 'profile/account-info.vue', config: { priority: 'medium' } },
            { path: 'team-management/index.vue', config: { priority: 'low' } }
          ]);
        });
      };
      
      // 页面加载完成后开始空闲预加载
      if (document.readyState === 'complete') {
        preloadOnIdle();
      } else {
        window.addEventListener('load', preloadOnIdle);
      }
    }
  }

  /**
   * 网络状态感知预加载
   */
  private setupNetworkAwarePreload() {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      
      // 只在良好网络条件下预加载
      const shouldPreload = () => {
        return connection.effectiveType === '4g' && !connection.saveData;
      };

      if (shouldPreload()) {
        this.addToQueue([
          { 
            path: 'app-management/index.vue', 
            config: { 
              priority: 'high',
              condition: shouldPreload
            } 
          }
        ]);
      }
    }
  }

  /**
   * 从路径提取路由组件路径
   */
  private extractRouteFromPath(path: string) {
    const routeMap: Record<string, string> = {
      '/app-management': 'app-management/index.vue',
      '/system/profile': 'profile/account-info.vue',
      '/system/team': 'team-management/index.vue',
      '/login': 'login/index.vue',
      '/register': 'register/index.vue'
    };

    const componentPath = routeMap[path];
    if (componentPath) {
      this.preloadRoute(componentPath);
    }
  }

  /**
   * 清理预加载缓存
   */
  clearCache() {
    this.preloadedRoutes.clear();
    this.preloadQueue = [];
  }
}

// 创建全局实例
export const routePreloader = new RoutePreloader();

// 导出类型
export type { PreloadConfig, RoutePreloadItem };