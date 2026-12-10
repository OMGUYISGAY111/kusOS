<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'editor', label: '笔记编辑器', region: 'content', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { computed } from 'vue'
import { CalendarDays, FileText, Star } from 'lucide-vue-next'
import { useWorkspace } from '../core/workspace'
const { state, selected, dirty, toggleStar } = useWorkspace()
const date = computed(() => new Date(selected.value.updated).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }))
</script>
<template>
  <div class="editor-plugin">
    <div class="editor-topline"><span><FileText :size="15" />我的笔记<span class="breadcrumb-separator">/</span><span class="breadcrumb-title">{{ state.draftTitle || '未命名笔记' }}</span></span><button class="icon-button star-button" :class="{ starred: selected.starred }" :aria-pressed="selected.starred" :aria-label="selected.starred ? '取消收藏' : '收藏笔记'" @click="toggleStar"><Star :size="20" /></button></div>
    <div class="writing-page">
      <span class="note-category">日常与想法</span>
      <input v-model="state.draftTitle" class="title-input" aria-label="笔记标题" placeholder="给这个想法起个名字" maxlength="120" />
      <div class="editor-meta"><CalendarDays :size="14" /><span>{{ date }}</span><span class="meta-dot">·</span><span>{{ dirty ? '编辑中' : '已保存' }}</span></div>
      <div class="writing-rule"></div>
      <textarea v-model="state.draftBody" class="body-input" aria-label="笔记正文" placeholder="从一个小小的想法开始…" spellcheck="false"></textarea>
      <div class="page-end"><span></span><span>留一点空间，给下一个想法</span><span></span></div>
    </div>
    <div class="editor-bottom"><span>{{ Array.from(state.draftBody.replace(/\s/g, '')).length }} 字</span><span>{{ dirty ? '草稿已保留 · 点击保存完成修改' : '每一个想法，都有自己的位置' }}</span></div>
  </div>
</template>
