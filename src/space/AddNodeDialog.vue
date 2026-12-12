<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { FileText, Folder, X, Plus } from 'lucide-vue-next'
import { pages } from '../pages/registry'
import { canPlace, findFreeCell, type FolderNode, type Space, type SpaceNode } from './model'

const props = defineProps<{ space: Space; folder: FolderNode; point: { x: number; y: number } | null }>()
const emit = defineEmits<{ close: []; create: [data: { node: SpaceNode; x: number; y: number }] }>()
const dialog = ref<HTMLDialogElement>()
const kind = ref<'page' | 'folder'>('page')
const title = ref('')
const pageType = ref(pages[0]?.id ?? '')
const autoPlace = ref(false)
const position = computed(() => {
  if (!props.point || (kind.value === 'folder' && autoPlace.value)) return findFreeCell(props.space, props.folder, kind.value)
  const x = kind.value === 'folder' ? Math.floor(props.point.x / 3) * 3 : props.point.x
  const y = kind.value === 'folder' ? Math.floor(props.point.y / 3) * 3 : props.point.y
  return canPlace(props.space, props.folder, kind.value, x, y) ? { x, y } : null
})
const ready = computed(() => title.value.trim() && position.value && (kind.value === 'folder' || !!pageType.value))
onMounted(() => dialog.value?.showModal())
function submit() {
  if (!ready.value || !position.value) return
  const base = { id: crypto.randomUUID(), title: title.value.trim() }
  const node: SpaceNode = kind.value === 'folder' ? { ...base, kind: 'folder', children: [] } : { ...base, kind: 'page', pageType: pageType.value }
  emit('create', { node, ...position.value })
}
</script>

<template>
  <dialog ref="dialog" class="space-dialog" aria-labelledby="add-dialog-title" @close="emit('close')" @click="event => { if (event.target === dialog) dialog?.close() }">
    <form @submit.prevent="submit">
      <div class="dialog-heading"><div><span>MAKE A LITTLE ROOM</span><h2 id="add-dialog-title">添加到「{{ folder.title }}」</h2></div><button type="button" class="dialog-close" aria-label="关闭添加窗口" @click="dialog?.close()"><X :size="20" /></button></div>
      <div class="node-kind-picker" role="group" aria-label="项目类型">
        <button type="button" :aria-pressed="kind === 'page'" @click="kind = 'page'"><FileText :size="24" /><strong>独立页面</strong><span>占一个格子 · 1 × 1</span></button>
        <button type="button" :aria-pressed="kind === 'folder'" @click="kind = 'folder'"><Folder :size="24" /><strong>子文件夹</strong><span>占一个宫 · 3 × 3</span></button>
      </div>
      <label class="dialog-label" for="node-title">名称</label>
      <input id="node-title" v-model="title" class="dialog-input" placeholder="给这个小世界起个名字" maxlength="40" required autofocus />
      <template v-if="kind === 'page'"><label class="dialog-label" for="page-type">页面类型</label><select id="page-type" v-model="pageType" class="dialog-input"><option v-for="page in pages" :key="page.id" :value="page.id">{{ page.title }}</option></select><p class="dialog-help">每个页面独立保存内容，可以放心创建不同的笔记空间。</p></template>
      <p v-else class="dialog-help">打开后是新的 9 × 9 空间，可以继续放入文件夹和页面。</p>
      <div class="placement-message" :class="{ invalid: !position }">{{ position ? `放置于 ${String.fromCharCode(65 + position.x)}${position.y + 1}${kind === 'folder' ? ' 开始的 3 × 3 宫' : ' 格'}` : kind === 'folder' ? '这一宫有其他项目，请选择完整空宫。' : '当前空间没有可用格子。' }}</div>
      <button v-if="kind === 'folder' && point && !position && !autoPlace" class="space-secondary-button" type="button" @click="autoPlace = true">自动寻找空位</button>
      <div class="dialog-actions"><button type="button" class="space-secondary-button" @click="dialog?.close()">取消</button><button type="submit" class="space-primary-button" :disabled="!ready"><Plus :size="16" />创建{{ kind === 'folder' ? '文件夹' : '页面' }}</button></div>
    </form>
  </dialog>
</template>
