import { computed, inject, reactive, watch, type InjectionKey } from 'vue'
import { decodeSnapshot, matches, seedNotes, type Snapshot } from './model'
export function createWorkspace(nodeId = 'workbench') {
  // 原工作台保留旧存储；其它页面实例使用各自的命名空间。
  const storageKey = nodeId === 'workbench' ? 'kusos-workspace-v1' : `kusos-workspace-v1:${encodeURIComponent(nodeId)}`
  let cached: Snapshot | null = null
  try { cached = decodeSnapshot(localStorage.getItem(storageKey)) } catch { /* 浏览器可能禁用存储 */ }
  const initial = cached ?? { notes: seedNotes.map(n => ({ ...n })), selectedId: seedNotes[0]!.id, draftTitle: seedNotes[0]!.title, draftBody: seedNotes[0]!.body }
  const state = reactive({ ...initial, query: '', view: 'all' as 'all' | 'starred', message: '', storageAvailable: true })
  const selected = computed(() => state.notes.find(n => n.id === state.selectedId)!)
  const dirty = computed(() => state.draftTitle !== selected.value.title || state.draftBody !== selected.value.body)
  const visibleNotes = computed(() => state.notes.filter(n => (state.view !== 'starred' || n.starred) && matches(n.id === state.selectedId ? { title: state.draftTitle, body: state.draftBody } : n, state.query)))
  let messageTimer: ReturnType<typeof setTimeout> | undefined
  function notify(message: string) {
    state.message = message
    clearTimeout(messageTimer)
    messageTimer = setTimeout(() => { state.message = '' }, 4000)
  }
  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ notes: state.notes, selectedId: state.selectedId, draftTitle: state.draftTitle, draftBody: state.draftBody }))
      state.storageAvailable = true
      return true
    } catch { state.storageAvailable = false; return false }
  }
  // 草稿也持久化；切换主题不触碰这一层状态。
  watch(() => [state.notes, state.selectedId, state.draftTitle, state.draftBody], persist, { deep: true, flush: 'sync' })
  function save(silent = false) {
    selected.value.title = state.draftTitle.trim() || '未命名笔记'
    selected.value.body = state.draftBody
    selected.value.updated = new Date().toISOString()
    state.draftTitle = selected.value.title
    const stored = persist()
    if (!silent) notify(stored ? '已保存到此浏览器' : '已保留在当前页面；浏览器存储不可用')
  }
  function select(id: string) {
    if (id === state.selectedId) return
    const next = state.notes.find(n => n.id === id)
    if (!next) return
    if (dirty.value) save(true)
    state.selectedId = id
    state.draftTitle = next.title
    state.draftBody = next.body
  }
  function create() {
    if (dirty.value) save(true)
    const note = { id: crypto.randomUUID(), title: '未命名笔记', body: '', updated: new Date().toISOString(), starred: false }
    state.notes.unshift(note)
    select(note.id)
    state.query = ''
    state.view = 'all'
    notify('新笔记已准备好')
  }
  function toggleStar() {
    selected.value.starred = !selected.value.starred
    notify(selected.value.starred ? '已加入收藏' : '已取消收藏')
  }
  return { state, selected, dirty, visibleNotes, save, select, create, toggleStar, notify }
}
export type Workspace = ReturnType<typeof createWorkspace>
export const workspaceKey: InjectionKey<Workspace> = Symbol('workspace')
export function useWorkspace() {
  const workspace = inject(workspaceKey)
  if (!workspace) throw new Error('需要由应用宿主提供工作台状态')
  return workspace
}
