<script setup lang="ts">
import { computed, onActivated, onDeactivated, onUnmounted, provide, ref } from 'vue'
import { themes } from '../../core/registry'
import { themeKey } from '../../core/theme-context'
import { createWorkspace, workspaceKey } from '../../core/workspace'
const props = defineProps<{ nodeId: string }>()
const workspace = createWorkspace(props.nodeId)
provide(workspaceKey, workspace)
let remembered = ''
try { remembered = localStorage.getItem('kusos-theme') ?? '' } catch { /* 存储不可用仍可切换 */ }
const currentId = ref(themes.some(t => t.id === remembered) ? remembered : 'modern2025')
const theme = computed(() => themes.find(t => t.id === currentId.value) ?? themes[0]!)
provide(themeKey, theme)
function switchTheme(id: string) {
  if (!themes.some(t => t.id === id) || id === currentId.value) return
  currentId.value = id
  try { localStorage.setItem('kusos-theme', id) } catch { /* 主题选择可不持久化 */ }
  workspace.notify('年代已切换，草稿仍然保留')
}
function shortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    workspace.save()
  }
}
onActivated(() => window.addEventListener('keydown', shortcut))
onDeactivated(() => window.removeEventListener('keydown', shortcut))
onUnmounted(() => window.removeEventListener('keydown', shortcut))
</script>
<template>
  <div class="app-root" :data-era="theme.id">
    <component :is="theme.shell">
      <template #theme-switch>
        <div class="era-switch" role="group" aria-label="切换年代">
          <span class="era-switch-label">时间旅行</span>
          <button v-for="item in themes" :key="item.id" :aria-pressed="theme.id === item.id" :title="item.description" @click="switchTheme(item.id)">
            {{ item.year }}<span>{{ item.label }}</span>
          </button>
        </div>
      </template>
    </component>
  </div>
</template>
