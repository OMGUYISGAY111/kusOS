<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ChevronLeft, ChevronRight, Grid3X3, Layers, Home, FileText } from 'lucide-vue-next'
import FolderView from './FolderView.vue'
import PageHost from './PageHost.vue'
import AddNodeDialog from './AddNodeDialog.vue'
import { ancestors, type SpaceNode } from './model'
import { nodeHash, resolveHash } from './navigation'
import { createSpaceStore } from './store'
import { useFolderZoom } from './useFolderZoom'
import './space.css'
import './chrome.css'
import './board.css'

const { space, notice, insert } = createSpaceStore()
const zoom = useFolderZoom()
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
  <div class="space-app" :class="{ 'space-page-open': current?.kind === 'page', 'space-grid-open': current?.kind === 'folder' }">
    <header v-if="current?.kind !== 'folder'" class="space-header">
      <a class="space-brand" :href="nodeHash(space, space.rootId)" aria-label="KusOS 我的空间"><span><Layers :size="23" /></span><strong>KusOS<small>小格，自成世界。</small></strong></a>
      <div class="space-header-divider"></div>
      <nav class="space-breadcrumbs" aria-label="空间路径">
        <template v-for="(node, index) in path" :key="node.id"><ChevronRight v-if="index" :size="14" /><a :href="nodeHash(space, node.id)" :aria-current="index === path.length - 1 ? 'page' : undefined"><Home v-if="!index" :size="15" /><span>{{ node.title }}</span></a></template>
        <span v-if="!current">找不到的空间</span>
      </nav>
      <div class="space-header-actions"><a v-if="parent" class="space-back-link" :href="nodeHash(space, parent.id)"><ChevronLeft :size="16" />返回上级</a><span v-if="current?.kind === 'page'" class="page-mode-label"><FileText :size="14" />独立页面</span></div>
    </header>

    <div v-if="notice || error" class="space-notice" role="status">{{ error || notice }}</div>
    <main v-if="current?.kind === 'folder'" class="folder-view" :aria-label="current.title">
      <nav class="folder-path" aria-label="空间路径">
        <a v-if="parent" :href="nodeHash(space, parent.id)" aria-label="返回上级">
          <ChevronLeft :size="17" aria-hidden="true" />返回上级
        </a>
        <strong :title="current.title" aria-live="polite">{{ current.title }}</strong>
      </nav>
      <div class="folder-stage">
        <Transition :css="false" v-on="zoom">
          <FolderView :key="current.id" :space="space" :folder="current" @add="add" />
        </Transition>
      </div>
    </main>
    <KeepAlive :max="8"><PageHost v-if="current?.kind === 'page'" :key="current.id" :node="current" /></KeepAlive>
    <div v-if="!current" class="space-not-found"><Grid3X3 :size="42" /><h1>这个空间还不存在</h1><p>入口可能已失效，你可以回到起点继续探索。</p><a class="space-primary-button" :href="nodeHash(space, space.rootId)">回到我的空间</a></div>
    <AddNodeDialog v-if="adding && current?.kind === 'folder'" :space="space" :folder="current" :point="addPoint" @close="adding = false" @create="create" />
  </div>
</template>
