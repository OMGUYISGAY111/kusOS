<script setup lang="ts">
import { computed } from 'vue'
import { getPage } from '../pages/registry'
import type { PageNode } from './model'
const props = defineProps<{ node: PageNode }>()
const definition = computed(() => getPage(props.node.pageType))
</script>

<template>
  <component v-if="definition" :is="definition.component" :node-id="node.id" />
  <div v-else class="space-not-found">
    <h1>这个页面的实现还没有安装</h1>
    <p>页面入口仍然保留，安装对应实现后即可打开。</p>
    <code>{{ node.pageType }}</code>
  </div>
</template>
