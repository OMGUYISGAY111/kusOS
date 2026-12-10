<script setup lang="ts">
import { computed } from 'vue'
import type { Region } from './contracts'
import { getFeatures } from './registry'
const props = defineProps<{ region: Region }>()
const items = computed(() => getFeatures(props.region))
</script>
<template><component v-for="item in items" :key="item.id" :is="item.component" /></template>
