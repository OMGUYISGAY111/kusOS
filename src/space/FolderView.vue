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
    <div class="space-desk">
      <section class="board-section" aria-label="文件夹网格">
        <div class="board-topline"><h1>{{ folder.title }}</h1><span>{{ occupied }} / 81 格已使用</span></div>
        <div class="board-scroll" aria-label="九乘九网格">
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
          <span class="console-instruction">点击空格添加项目</span>
          <div class="console-counter"><span>页面</span><strong>{{ String(pages).padStart(2, '0') }}</strong></div>
          <button class="console-dial" aria-label="添加新项目" title="添加新项目" @click="$emit('add', null)"><Plus :size="25" :stroke-width="1.5" /></button>
        </div>
      </section>

    </div>
  </div>
</template>
