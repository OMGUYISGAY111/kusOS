<script lang="ts">
import type { Feature } from '../core/contracts'
export const plugin = { id: 'save', label: '保存笔记', region: 'actions', order: 10 } satisfies Omit<Feature, 'component'>
</script>
<script setup lang="ts">
import { Save } from 'lucide-vue-next'
import ThemeButton from '../core/ThemeButton.vue'
import { useWorkspace } from '../core/workspace'
const { save } = useWorkspace()
</script>
<template><ThemeButton class="save-button" @click="save(false)"><Save :size="16" /><span>保存笔记</span><kbd>Ctrl S</kbd></ThemeButton></template>
