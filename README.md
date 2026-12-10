# KusOS 年代工作台

Vue 3 + TypeScript + Vite 实例：1998 门户与 2025 现代工作台共享笔记、收藏、搜索和草稿，切换年代会更换布局与按钮实现。

## 运行

```sh
npm install
npm run dev
```

`npm run build` 执行类型检查并生成 `dist/`，`npm test` 验证插件契约、搜索及缓存数据校验。

## 核心入口

- `src/A.vue`：宿主。提供共享工作台、响应式主题和切换控件，不导入具体功能或主题。
- `src/core/registry.ts`：使用 Vite glob 自动发现 `.plugin.vue` 与 `.theme.ts`。
- `src/core/workspace.ts`：业务状态与操作，位于主题树之外；草稿与笔记保存在当前浏览器 localStorage。
- `src/core/PluginOutlet.vue`：按语义区域渲染插件。
- `src/core/ThemeButton.vue`：按主题选择按钮实现，属性和事件透传。
- `src/themes/*/Shell.vue`：主题自己安排出口的位置。

## 新增功能：只添加一个文件

在 `src/features/` 下新建 `Example.plugin.vue`，不需要修改 A 或注册表：

```vue
<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = {
  id: 'example', label: '示例功能', region: 'actions', order: 20,
} satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import ThemeButton from '../core/ThemeButton.vue'
import { useWorkspace } from '../core/workspace'
const { notify } = useWorkspace()
</script>
<template>
  <ThemeButton @click="notify('插件已接入')">示例功能</ThemeButton>
</template>
```

可用区域：`navigation`、`search`、`collection`、`content`、`actions`、`status`。区域是功能语义，具体位置由主题布局决定。新增物理区域需要扩展契约，并在所有主题中提供出口。

## 新增主题

新建 `src/themes/my-era/index.theme.ts`，默认导出满足 `Theme` 的对象，并提供 Shell 和 Button。注册表会自动发现，切换器会自动出现新选项。Shell 必须实际渲染全部约定出口；元数据校验只能验证声明。

按钮保持标准 HTML button 接口；其它插件通过 CSS 变量与主题根节点选择器适配。需要完全不同 DOM 的复杂功能，可以继续增加 Theme 的组件契约。本例主题样式集中在 `src/style.css`，所有规则通过主题属性或主题专属类限定，避免相互污染。

## 数据行为与边界

- 切换主题不保存或重置业务状态，未保存的标题、正文、搜索词、列表筛选和当前笔记都会保留。
- 点击保存或按 Ctrl/Cmd+S 完成当前笔记；切换笔记和新建笔记会先保存当前修改。
- 草稿也保存在 localStorage，刷新可恢复；关闭存储或配额不足时会显示状态提示。
- 数据只保存在当前浏览器，不提供服务器同步。不要将本演示作为唯一的数据备份。
- Vite glob 在开发/构建时发现文件；已发布的网站增加源文件后需要重新构建部署。
- 应用使用现代浏览器技术，复刻的是视觉与布局，不要求旧版浏览器。
