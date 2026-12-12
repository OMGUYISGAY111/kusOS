<script setup lang="ts">
import { computed } from 'vue'
import { FileText, Folder, Plus, CornerDownRight, Home } from 'lucide-vue-next'
import { canPlace, sizeOf, type FolderNode, type Space } from './model'
import { nodeHash } from './navigation'

const props = defineProps<{ space: Space; folder: FolderNode }>()
defineEmits<{ add: [point: { x: number; y: number } | null] }>()
const cells = Array.from({ length: 81 }, (_, index) => ({ x: index % 9, y: Math.floor(index / 9) }))
const items = computed(() => props.folder.children.map(item => ({ ...item, node: props.space.nodes[item.nodeId]! })))
const folders = computed(() => items.value.filter(item => item.node.kind === 'folder').length)
const pages = computed(() => items.value.length - folders.value)
const occupied = computed(() => folders.value * 9 + pages.value)
</script>

<template>
  <div class="folder-view">
    <div class="space-heading">
      <div><div class="space-eyebrow">A PLACE FOR EVERY LITTLE WORLD</div><h1>{{ folder.id === space.rootId ? '给你的世界，留一格。' : folder.title }}</h1><p>{{ folder.id === space.rootId ? '把页面放进格子，把灵感收进文件夹。每一层，都有新的可能。' : '一个文件夹，就是一个完整的世界。继续打开，或从空白的一格开始。' }}</p></div>
      <span class="space-heading-tag"><span class="tiny-matrix" aria-hidden="true"><i v-for="n in 9" :key="n"></i></span>9 × 9 空间</span>
    </div>

    <div class="space-desk">
      <section class="board-section" aria-label="文件夹网格">
        <div class="board-topline"><span>{{ folder.title }}</span><span>{{ occupied }} / 81 格已使用</span></div>
        <div class="board-scroll" tabindex="0" aria-label="九乘九网格，窄屏可横向滚动">
          <div class="board-with-axis">
            <div class="board-column-axis" aria-hidden="true"><span v-for="n in 9" :key="n">{{ String.fromCharCode(64 + n) }}</span></div>
            <div class="board-row-axis" aria-hidden="true"><span v-for="n in 9" :key="n">{{ String(n).padStart(2, '0') }}</span></div>
            <div class="sudoku-board">
              <div v-for="cell in cells" :key="`${cell.x}:${cell.y}`" class="board-cell" :class="{ 'palace-right': cell.x === 2 || cell.x === 5, 'palace-bottom': cell.y === 2 || cell.y === 5 }" :style="{ gridColumn: cell.x + 1, gridRow: cell.y + 1 }">
                <button v-if="canPlace(space, folder, 'page', cell.x, cell.y)" class="empty-cell" :aria-label="`在 ${String.fromCharCode(65 + cell.x)}${cell.y + 1} 添加项目`" @click="$emit('add', cell)"><Plus :size="16" /><span class="empty-dot"></span></button>
              </div>
              <a v-for="item in items" :key="item.nodeId" class="space-tile" :class="[item.node.kind === 'folder' ? 'folder-tile' : 'page-tile', `tile-tone-${(item.x / 3 + item.y / 3) % 3}`]" :href="nodeHash(space, item.nodeId)" :aria-label="`打开${item.node.kind === 'folder' ? '文件夹' : '页面'}：${item.node.title}`" :title="item.node.title" :style="{ gridColumn: `${item.x + 1} / span ${sizeOf(item.node)}`, gridRow: `${item.y + 1} / span ${sizeOf(item.node)}` }">
                <template v-if="item.node.kind === 'folder'">
                  <div class="folder-tile-top"><Folder :size="24" :stroke-width="1.5" /><span>文件夹</span></div>
                  <div class="folder-preview" aria-hidden="true"><i v-for="n in 81" :key="n" :style="{ gridColumn: (n - 1) % 9 + 1, gridRow: Math.floor((n - 1) / 9) + 1 }"></i><b v-for="child in item.node.children" :key="child.nodeId" :style="{ gridColumn: `${child.x + 1} / span ${sizeOf(space.nodes[child.nodeId]!)}`, gridRow: `${child.y + 1} / span ${sizeOf(space.nodes[child.nodeId]!)}` }"></b></div>
                  <div class="folder-tile-bottom"><div><strong>{{ item.node.title }}</strong><span>{{ item.node.children.length }} 个项目</span></div><CornerDownRight :size="19" /></div>
                </template>
                <template v-else><FileText :size="23" :stroke-width="1.5" /><span>{{ item.node.title }}</span></template>
              </a>
            </div>
          </div>
        </div>
        <div class="board-console">
          <a class="console-dial" :href="nodeHash(space, space.rootId)" aria-label="回到根空间" title="回到根空间"><Home :size="22" :stroke-width="1.5" /></a>
          <div class="console-counter"><span>文件夹</span><strong>{{ String(folders).padStart(2, '0') }}</strong></div>
          <span class="console-instruction">点击打开 · 空格可添加</span>
          <div class="console-counter"><span>页面</span><strong>{{ String(pages).padStart(2, '0') }}</strong></div>
          <button class="console-dial" aria-label="添加新项目" title="添加新项目" @click="$emit('add', null)"><Plus :size="25" :stroke-width="1.5" /></button>
        </div>
      </section>

      <aside class="space-guide">
        <div class="guide-caption">INSIDE THIS SPACE</div>
        <h2>世界由小格组成。</h2>
        <p>一个页面是一格。<br />一个文件夹是一宫。<br />打开它，又是一个完整的空间。</p>
        <div class="space-stats"><div><strong>{{ folders }}</strong><span>文件夹</span></div><div><strong>{{ pages }}</strong><span>独立页面</span></div><div><strong>{{ 81 - occupied }}</strong><span>空白格子</span></div></div>
        <div class="guide-rule"></div>
        <div class="space-legend"><span class="legend-folder"><Folder :size="17" /></span><div><strong>文件夹 · 3 × 3</strong><p>点击展开下一层空间</p></div></div>
        <div class="space-legend"><span class="legend-page"><FileText :size="17" /></span><div><strong>页面 · 1 × 1</strong><p>打开一个独立的应用</p></div></div>
        <div class="space-tip"><span class="tip-spark">✳</span><strong>从一个小世界开始</strong><p>{{ folder.children.length ? '试试打开一个文件夹。导航路径会记住你走过的每一层。' : '这里还是一张白纸。点击任意空格，放入第一个页面或文件夹。' }}</p></div>
        <span class="guide-footnote">布局会保存在当前浏览器。</span>
      </aside>
    </div>
  </div>
</template>
