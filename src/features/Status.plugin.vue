<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'status', label: '保存状态', region: 'status', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { Check, HardDrive, AlertCircle } from 'lucide-vue-next'
import { useWorkspace } from '../core/workspace'
const { state, dirty } = useWorkspace()
</script>
<template>
  <div class="status-plugin"><span><HardDrive :size="13" />本地工作台</span><span>{{ state.notes.length }} 篇笔记</span><span class="status-right"><Check v-if="state.storageAvailable" :size="13" /><AlertCircle v-else :size="13" />{{ !state.storageAvailable ? '浏览器存储不可用' : dirty ? '草稿已保留' : '所有更改已保存' }}</span></div>
  <div v-if="state.message" class="notification" role="status"><Check :size="17" />{{ state.message }}</div>
</template>
