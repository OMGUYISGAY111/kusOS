<script setup lang="ts">
import { computed } from 'vue'
import { FileText, Plus } from 'lucide-vue-next'
import { canPlace, sizeOf, type FolderNode, type Space } from './model'
import { nodeHash } from './navigation'

const props = defineProps<{ space: Space; folder: FolderNode }>()
defineEmits<{ add: [point: { x: number; y: number }] }>()
const cells = Array.from({ length: 81 }, (_, index) => ({ x: index % 9, y: Math.floor(index / 9) }))
const groups = computed(() => {
  const emptyCells = cells.filter(({ x, y }) => canPlace(props.space, props.folder, 'page', x, y))
  const items = props.folder.children.map(item => ({ ...item, node: props.space.nodes[item.nodeId]! }))
  return Array.from({ length: 9 }, (_, index) => {
    const inGroup = ({ x, y }: { x: number; y: number }) => Math.floor(y / 3) * 3 + Math.floor(x / 3) === index
    return { emptyCells: emptyCells.filter(inGroup), items: items.filter(inGroup) }
  })
})
</script>

<template>
  <main class="folder-view" :aria-label="folder.title">
    <slot />
    <section class="sudoku-board" aria-label="九乘九网格">
      <div v-for="(group, index) in groups" :key="index" class="sudoku-group">
        <button v-for="cell in group.emptyCells" :key="cell.y * 9 + cell.x" class="empty-cell"
          :style="{ gridColumn: cell.x % 3 + 1, gridRow: cell.y % 3 + 1 }"
          :aria-label="`在 ${String.fromCharCode(65 + cell.x)}${cell.y + 1} 添加项目`"
          @click="$emit('add', cell)">
          <Plus aria-hidden="true" />
        </button>
        <a v-for="item in group.items" :key="item.nodeId" class="space-tile"
          :class="item.node.kind === 'folder' ? 'folder-tile' : 'page-tile'"
          :href="nodeHash(space, item.nodeId)"
          :aria-label="`打开${item.node.kind === 'folder' ? '文件夹' : '页面'}：${item.node.title}`"
          :title="item.node.title"
          :style="{ gridColumn: `${item.x % 3 + 1} / span ${sizeOf(item.node)}`, gridRow: `${item.y % 3 + 1} / span ${sizeOf(item.node)}` }">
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
      </div>
    </section>
  </main>
</template>
