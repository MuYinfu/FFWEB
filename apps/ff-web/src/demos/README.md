# 组件演示文件夹

本文件夹包含各种组件的演示页面，用于展示和测试组件功能。

## 菜单位置

组件演示现在是一个独立的顶级菜单项，位于导航栏中的"组件演示"菜单下。

## 文件夹结构

```
demos/
├── README.md                    # 本文档
└── cascade-selector/           # 级联选择器演示
    ├── index.vue               # 演示页面组件
    ├── README.md               # 组件说明文档
    └── FIX.md                  # 修复说明文档
```

## 现有演示组件

### 级联选择器 (cascade-selector)
- **路径**: `/component-demo/cascade-selector`
- **文件夹**: `demos/cascade-selector/`
- **功能**: 支持单选/多选的级联选择器组件
- **特性**: 
  - 省市区三级联动
  - 支持多选模式
  - 全选/取消全选功能
  - 搜索功能
  - 导出功能

## 添加新的演示组件

1. 在 `demos/` 文件夹下创建新的组件文件夹
2. 创建 `index.vue` 作为演示页面
3. 创建 `README.md` 说明组件功能和使用方法
4. 在路由配置中添加对应的路由
5. 更新本文档的组件列表

## 命名规范

- 文件夹名使用 kebab-case（短横线分隔）
- 演示页面统一命名为 `index.vue`
- 说明文档统一命名为 `README.md`
- 其他文档使用描述性名称，如 `FIX.md`、`GUIDE.md` 等

## 路由配置

所有演示组件的路由都在 `/component-demo/` 路径下，在 `router/index.ts` 中的 `ComponentDemo` 路由组下进行配置。