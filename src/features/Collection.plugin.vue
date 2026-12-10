<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'collection', label: '笔记列表', region: 'collection', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { FileText, Star, SearchX } from 'lucide-vue-next'
import { useWorkspace } from '../core/workspace'
const { state, visibleNotes, select, dirty } = useWorkspace()
function date(value: string) { return new Date(value).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) }
</script>
<template>
  <div class="collection-plugin">
    <div class="collection-heading"><span>{{ state.view === 'starred' ? '我的收藏' : '全部笔记' }}</span><span class="count-badge">{{ visibleNotes.length }}</span></div>
    <div class="note-list">
      <button v-for="note in visibleNotes" :key="note.id" class="note-card" :class="{ selected: note.id === state.selectedId }" :aria-current="note.id === state.selectedId ? 'true' : undefined" @click="select(note.id)">
        <div class="note-card-top"><FileText :size="16" /><span>{{ date(note.updated) }}</span><Star v-if="note.starred" :size="13" class="small-star" /></div>
        <strong>{{ note.id === state.selectedId ? state.draftTitle || '未命名笔记' : note.title }}<span v-if="note.id === state.selectedId && dirty" class="draft-marker"> ·</span></strong>
        <p>{{ (note.id === state.selectedId ? state.draftBody : note.body).replace(/\n/g, ' ') || '空白的一页，等一个新想法。' }}</p>
      </button>
      <div v-if="!visibleNotes.length" class="empty-list"><SearchX :size="28" /><strong>{{ state.query ? '没有找到笔记' : '还没有收藏' }}</strong><p>{{ state.query ? '试试其他关键词，或清空搜索。' : '点击笔记右上角的星标即可收藏。' }}</p></div>
    </div>
    <div class="collection-bottom">一点一滴，都是你的灵感。</div>
  </div>
</template>
