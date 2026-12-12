# KusOS 网格空间

Vue 3 + TypeScript + Vite 实例：用固定 9×9 网格组织递归文件夹与独立页面。文件夹在父空间占 3×3，打开后拥有自己的完整网格；页面占 1×1，按注册表独立加载。原有的 1998 / 2025 年代工作台已接入为页面。

## 运行

```sh
npm install
npm run dev
```

`npm run build` 执行类型检查并生成 `dist/`，`npm test` 验证布局与树结构、导航地址、插件契约、搜索及缓存数据校验。

## 使用网格空间

- 点击文件夹进入下一层，点击页面打开应用。进入文件夹后，点击“返回上级”或使用浏览器返回。
- 切换文件夹时，外框和顶部导航位置固定。周围八个宫在原位缩小，选中的宫展开为新棋盘。返回时动画反向播放。系统开启“减少动态效果”后直接切换。
- 点击凹陷的空格添加项目。若当前宫放不下文件夹，可在弹窗中自动寻找空位。
- 页面占一个格子；文件夹按九宫对齐，必须有完整空宫。位置从零计数，文件夹左上角的 x/y 必须是 0、3 或 6。
- 页面与文件夹布局保存在当前浏览器。棋盘随屏幕大小缩放。
- 访问 `#/folder/fragments` 可以直达示例的第二层文件夹，`#/page/workbench` 可以直达原工作台；哈希路由不依赖服务器重写。

## 核心入口

- `src/A.vue`：应用入口，只挂载空间宿主。
- `src/space/SpaceHost.vue`：导航、面包屑、页面缓存及新增操作。
- `src/space/model.ts`：节点表、布局、树结构校验与位置查找；尺寸由节点类型推导。
- `src/space/FolderView.vue`：各层共用的九乘九网格，不包含子页面业务。
- `src/space/PageHost.vue`：按页面实现标识加载注册组件，传入稳定的 `nodeId`。
- `src/pages/registry.ts`：自动发现 `.page.ts` 页面实现。
- `src/pages/workbench/Workbench.vue`：原工作台宿主，提供页面实例自己的业务状态与年代主题。
- `src/core/registry.ts`：使用 Vite glob 自动发现 `.plugin.vue` 与 `.theme.ts`。
- `src/core/workspace.ts`：工作台业务状态，位于主题树之外。不同页面实例按 nodeId 隔离笔记；原工作台沿用旧存储键。
- `src/core/PluginOutlet.vue`：按语义区域渲染插件。
- `src/core/ThemeButton.vue`：按主题选择按钮实现，属性和事件透传。
- `src/themes/*/Shell.vue`：主题自己安排出口的位置。

## 新增一种页面实现

在 `src/pages/` 下新增 `my-page.page.ts`，导出满足 `PageDefinition` 的对象。注册表会自动发现，添加项目时会出现该页面类型，不需要修改 A 或网格代码：

```ts
import { defineAsyncComponent } from 'vue'
import type { PageDefinition } from './contracts'

export default {
  id: 'my-page',
  title: '我的页面',
  description: '一个独立的小世界。',
  component: defineAsyncComponent(() => import('./MyPage.vue')),
} satisfies PageDefinition
```

页面组件接收 `nodeId: string`。需要持久化时，把这个 ID 纳入存储键，使同一实现的多个实例互不干扰。空间只处理节点与位置；页面内部可以自由使用自己的状态和插件。

根节点必须是文件夹，每个非根节点只有一个父节点。数据校验拒绝悬空引用、重叠、越界、多父节点与循环。每一层采用同一规则，没有写死文件夹层数。

页面通过 KeepAlive 缓存最近八个实例；重要业务数据仍由页面自己的持久化层保存。页面快捷键应在激活时绑定、停用时解绑，避免后台页面处理快捷键。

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

## 字体与风景背景

棋盘改用系统自带的年代字体，不再打包字库：文件夹名和面包屑用黑体（`SimHei` / 黑体-简 / `Heiti SC`），计数、页面名和返回链接用宋体（`SimSun` / 华文宋体 / `Noto Serif CJK SC`）。2000 年代中文界面的粗糙感本来就来自宋体 12px 的点阵边缘和黑体笔画的钝角，字面越普通，越像当年直接截下来的图；独立页面仍使用各自的主题字体。

`public/fonts/fusion-pixel/` 里是上一版试过的 [缝合像素 / Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font/releases/tag/2026.11.10)（SIL OFL 1.1，约 680 KB）。想换回像素字，把它加回 `src/space/board.css` 的 `@font-face` 与 `.space-grid-open` 的 `font-family` 即可；确定不用时删除该目录可以省下这份体积。候选字（宋体、黑体、华文中宋、幼圆、楷体、微软雅黑、文泉驿正黑）的横向样张见 `docs/font-specimen/index.html`。

棋盘背景使用 ClickerHappy 在 [Pexels 发布的绿坡与独树照片](https://www.pexels.com/photo/green-tree-on-green-grass-field-under-white-clouds-and-blue-sky-1083386/)，遵循 [Pexels 许可](https://www.pexels.com/license/)。照片随应用打包，色彩和裁切由 CSS 控制。
