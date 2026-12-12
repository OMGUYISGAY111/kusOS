<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ChevronLeft, ChevronRight, Grid3X3, Layers, Plus, Home, Folder, FileText } from 'lucide-vue-next'
import FolderView from './FolderView.vue'
import PageHost from './PageHost.vue'
import AddNodeDialog from './AddNodeDialog.vue'
import { ancestors, type SpaceNode } from './model'
import { nodeHash, resolveHash } from './navigation'
import { createSpaceStore } from './store'
import './space.css'
import './chrome.css'

const { space, notice, insert } = createSpaceStore()
const hash = ref(window.location.hash)
const currentId = computed(() => resolveHash(space.value, hash.value))
const current = computed(() => currentId.value ? space.value.nodes[currentId.value] : undefined)
const path = computed(() => current.value ? ancestors(space.value, current.value.id) : [])
const parent = computed(() => path.value.length > 1 ? path.value[path.value.length - 2] : undefined)
const adding = ref(false)
const addPoint = ref<{ x: number; y: number } | null>(null)
const error = ref('')
function syncHash() { hash.value = window.location.hash; adding.value = false; error.value = '' }
function add(point: { x: number; y: number } | null = null) { addPoint.value = point; adding.value = true }
function create(data: { node: SpaceNode; x: number; y: number }) {
  if (!current.value || current.value.kind !== 'folder') return
  try {
    insert(current.value.id, data.node, data.x, data.y)
    adding.value = false
    error.value = ''
  } catch (cause) { error.value = cause instanceof Error ? cause.message : '添加失败' }
}
onMounted(() => window.addEventListener('hashchange', syncHash))
onUnmounted(() => window.removeEventListener('hashchange', syncHash))
</script>

<template>
  <div class="space-app" :class="{ 'space-page-open': current?.kind === 'page' }">
    <header class="space-header">
      <a class="space-brand" :href="nodeHash(space, space.rootId)" aria-label="KusOS 我的空间"><span><Layers :size="23" /></span><strong>KusOS<small>小格，自成世界。</small></strong></a>
      <div class="space-header-divider"></div>
      <nav class="space-breadcrumbs" aria-label="空间路径">
        <template v-for="(node, index) in path" :key="node.id"><ChevronRight v-if="index" :size="14" /><a :href="nodeHash(space, node.id)" :aria-current="index === path.length - 1 ? 'page' : undefined"><Home v-if="!index" :size="15" /><span>{{ node.title }}</span></a></template>
        <span v-if="!current">找不到的空间</span>
      </nav>
      <div class="space-header-actions"><a v-if="parent" class="space-back-link" :href="nodeHash(space, parent.id)"><ChevronLeft :size="16" />返回上级</a><button v-if="current?.kind === 'folder'" class="space-primary-button" @click="add()"><Plus :size="17" /><span>添加项目</span></button><span v-else-if="current?.kind === 'page'" class="page-mode-label"><FileText :size="14" />独立页面</span></div>
    </header>

    <div v-if="notice || error" class="space-notice" role="status">{{ error || notice }}</div>
    <FolderView v-if="current?.kind === 'folder'" :space="space" :folder="current" @add="add" />
    <KeepAlive :max="8"><PageHost v-if="current?.kind === 'page'" :key="current.id" :node="current" /></KeepAlive>
    <div v-if="!current" class="space-not-found"><Grid3X3 :size="42" /><h1>这个空间还不存在</h1><p>入口可能已失效，你可以回到起点继续探索。</p><a class="space-primary-button" :href="nodeHash(space, space.rootId)">回到我的空间</a></div>

    <footer v-if="current?.kind === 'folder'" class="space-footer"><span><Grid3X3 :size="14" />一个网格，无限层次。</span><span>{{ path.length === 1 ? '根空间' : `第 ${path.length - 1} 层文件夹` }}<i>·</i><Folder :size="13" />{{ current.title }}</span><span>KusOS / YOUR PERSONAL UNIVERSE</span></footer>
    <AddNodeDialog v-if="adding && current?.kind === 'folder'" :space="space" :folder="current" :point="addPoint" @close="adding = false" @create="create" />
  </div>
</template>
