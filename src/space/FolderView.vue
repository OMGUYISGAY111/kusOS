<script setup lang="ts">
import { computed } from 'vue'
import { FileText, Plus } from 'lucide-vue-next'
import { canPlace, sizeOf, type FolderNode, type Space } from './model'
import { nodeHash } from './navigation'

const props = defineProps<{ space: Space; folder: FolderNode }>()
defineEmits<{ add: [point: { x: number; y: number }] }>()
const cells = Array.from({ length: 81 }, (_, index) => ({ x: index % 9, y: Math.floor(index / 9) }))
const emptyCells = computed(() => cells.filter(({ x, y }) => canPlace(props.space, props.folder, 'page', x, y)))
const items = computed(() => props.folder.children.map(item => ({ ...item, node: props.space.nodes[item.nodeId]! })))

// Leave one narrow gutter track between adjacent 3 × 3 groups.
function track(index: number) {
  return index + 1 + Math.floor(index / 3)
}
</script>

<template>
  <main class="folder-view" :aria-label="folder.title">
    <slot />
    <section class="sudoku-board" aria-label="九乘九网格">
      <button v-for="cell in emptyCells" :key="cell.y * 9 + cell.x" class="empty-cell"
        :style="{ gridColumn: track(cell.x), gridRow: track(cell.y) }"
        :aria-label="`在 ${String.fromCharCode(65 + cell.x)}${cell.y + 1} 添加项目`"
        @click="$emit('add', cell)">
        <Plus aria-hidden="true" />
      </button>
      <a v-for="item in items" :key="item.nodeId" class="space-tile"
        :class="item.node.kind === 'folder' ? 'folder-tile' : 'page-tile'"
        :href="nodeHash(space, item.nodeId)"
        :aria-label="`打开${item.node.kind === 'folder' ? '文件夹' : '页面'}：${item.node.title}`"
        :title="item.node.title"
        :style="{ gridColumn: `${track(item.x)} / span ${sizeOf(item.node)}`, gridRow: `${track(item.y)} / span ${sizeOf(item.node)}` }">
        <template v-if="item.node.kind === 'folder'">
          <span class="folder-icon" aria-hidden="true"></span>
          <span class="folder-preview" aria-hidden="true">
            <b v-for="child in item.node.children" :key="child.nodeId"
              :style="{ gridColumn: `${child.x + 1} / span ${sizeOf(space.nodes[child.nodeId]!)}`, gridRow: `${child.y + 1} / span ${sizeOf(space.nodes[child.nodeId]!)}` }"></b>
          </span>
          <strong>{{ item.node.title }}</strong>
          <small>{{ item.node.children.length }} 个项目</small>
        </template>
        <template v-else>
          <FileText aria-hidden="true" />
          <span>{{ item.node.title }}</span>
        </template>
      </a>
    </section>
  </main>
</template>
