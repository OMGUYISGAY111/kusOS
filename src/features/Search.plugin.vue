<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'search', label: '全文搜索', region: 'search', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'
import { useWorkspace } from '../core/workspace'
const { state } = useWorkspace()
</script>
<template>
  <div class="search-field">
    <Search :size="18" aria-hidden="true" />
    <input v-model="state.query" type="search" aria-label="搜索笔记" placeholder="搜索笔记或灵感…" />
    <button v-if="state.query" class="icon-button" aria-label="清空搜索" @click="state.query = ''"><X :size="15" /></button>
    <span v-else class="search-hint">全文搜索</span>
  </div>
</template>
