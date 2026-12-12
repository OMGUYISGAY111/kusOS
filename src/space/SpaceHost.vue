<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ChevronLeft, ChevronRight, Grid3X3, Layers, Plus, Home, FileText, Minus, Square, X, Monitor, Wifi, Volume2 } from 'lucide-vue-next'
import FolderView from './FolderView.vue'
import PageHost from './PageHost.vue'
import AddNodeDialog from './AddNodeDialog.vue'
import { ancestors, type SpaceNode } from './model'
import { nodeHash, resolveHash } from './navigation'
import { createSpaceStore } from './store'
import './space.css'
import './chrome.css'
import './desktop.css'

const { space, notice, insert } = createSpaceStore()
const hash = ref(window.location.hash)
const currentId = computed(() => resolveHash(space.value, hash.value))
const current = computed(() => currentId.value ? space.value.nodes[currentId.value] : undefined)
const path = computed(() => current.value ? ancestors(space.value, current.value.id) : [])
const parent = computed(() => path.value.length > 1 ? path.value[path.value.length - 2] : undefined)
const adding = ref(false)
const addPoint = ref<{ x: number; y: number } | null>(null)
const error = ref('')
const windowOpen = ref(true)
const maximized = ref(false)
const startOpen = ref(false)
const now = ref(new Date())
const clock = computed(() => now.value.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }))
const date = computed(() => now.value.toLocaleDateString('zh-CN'))
let clockTimer: ReturnType<typeof setInterval> | undefined
function restoreWindow() { windowOpen.value = true; startOpen.value = false }
function openDesktop() { window.location.hash = nodeHash(space.value, space.value.rootId); restoreWindow() }
function syncHash() { hash.value = window.location.hash; adding.value = false; error.value = ''; restoreWindow() }
function add(point: { x: number; y: number } | null = null) { addPoint.value = point; adding.value = true }
function create(data: { node: SpaceNode; x: number; y: number }) {
  if (!current.value || current.value.kind !== 'folder') return
  try {
    insert(current.value.id, data.node, data.x, data.y)
    adding.value = false
    error.value = ''
  } catch (cause) { error.value = cause instanceof Error ? cause.message : '添加失败' }
}
onMounted(() => { window.addEventListener('hashchange', syncHash); clockTimer = setInterval(() => { now.value = new Date() }, 30000) })
onUnmounted(() => { window.removeEventListener('hashchange', syncHash); clearInterval(clockTimer) })
</script>

<template>
  <div class="space-app" @click="startOpen = false" @keydown.esc="startOpen = false" :class="{ 'space-page-open': current?.kind === 'page' }">
    <div v-if="current?.kind === 'folder'" class="desktop-shortcuts">
      <button @click="openDesktop"><Monitor :size="36" /><span>我的空间</span></button>
      <button @click="restoreWindow"><Grid3X3 :size="34" /><span>数独空间</span></button>
    </div>
    <div v-if="current?.kind === 'folder'" class="wallpaper-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="desktop-window" :class="{ maximized: maximized && current?.kind === 'folder' }" v-show="current?.kind !== 'folder' || windowOpen">
    <div v-if="current?.kind === 'folder'" class="desktop-titlebar" @dblclick.self="maximized = !maximized">
      <span><Grid3X3 :size="17" /><span>{{ current.title }} — KusOS</span></span>
      <div class="desktop-window-controls"><button aria-label="最小化窗口" @click="windowOpen = false"><Minus :size="14" /></button><button :aria-label="maximized ? '还原窗口' : '最大化窗口'" @click="maximized = !maximized"><Square :size="12" /></button><button class="desktop-close" aria-label="关闭空间窗口" @click="windowOpen = false"><X :size="15" /></button></div>
    </div>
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
    </div>
    <template v-if="current?.kind === 'folder'">
      <div v-if="startOpen" class="desktop-start-menu"><span class="start-user"><Layers :size="24" />KusOS</span><button @click="openDesktop"><Home :size="20" />我的空间</button><button @click="restoreWindow"><Grid3X3 :size="20" />打开数独空间</button><button @click="restoreWindow(); add()"><Plus :size="20" />添加项目</button><p>你的小世界，都在这里。</p></div>
      <footer class="desktop-taskbar"><button class="desktop-start" aria-label="开始菜单" :aria-expanded="startOpen" @click.stop="startOpen = !startOpen"><span class="windows-flag" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button><button class="taskbar-app" :class="{ active: windowOpen }" :aria-pressed="windowOpen" @click="windowOpen = !windowOpen"><Grid3X3 :size="24" /><span>数独空间</span></button><span class="taskbar-spacer"></span><span class="taskbar-tray" aria-label="桌面状态"><Wifi :size="16" /><Volume2 :size="17" /></span><time class="taskbar-clock"><strong>{{ clock }}</strong><span>{{ date }}</span></time><button class="show-desktop" aria-label="显示桌面" @click="windowOpen = false; startOpen = false"></button></footer>
    </template>
    <AddNodeDialog v-if="adding && current?.kind === 'folder'" :space="space" :folder="current" :point="addPoint" @close="adding = false" @create="create" />
  </div>
</template>
