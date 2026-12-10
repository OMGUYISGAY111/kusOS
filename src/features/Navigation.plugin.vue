<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'navigation', label: '笔记导航', region: 'navigation', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { BookOpen, Star, Plus, FolderClosed } from 'lucide-vue-next'
import { useWorkspace } from '../core/workspace'
import ThemeButton from '../core/ThemeButton.vue'
const { state, create } = useWorkspace()
</script>
<template>
  <div class="navigation-plugin">
    <div class="nav-heading">我的空间</div>
    <button class="nav-item" :class="{ active: state.view === 'all' }" :aria-pressed="state.view === 'all'" @click="state.view = 'all'"><BookOpen :size="19" />全部笔记<span>{{ state.notes.length }}</span></button>
    <button class="nav-item" :class="{ active: state.view === 'starred' }" :aria-pressed="state.view === 'starred'" @click="state.view = 'starred'"><Star :size="19" />我的收藏<span>{{ state.notes.filter(n => n.starred).length }}</span></button>
    <div class="nav-divider"></div>
    <div class="nav-heading">灵感归档</div>
    <div class="nav-folder"><FolderClosed :size="17" />日常与想法<span>{{ state.notes.length }}</span></div>
    <ThemeButton class="new-note" @click="create"><Plus :size="17" />新建笔记</ThemeButton>
  </div>
</template>
