<script setup lang="ts">
import { useTheme } from './theme-context'
const theme = useTheme()
</script>
<template><component :is="theme.button"><slot /></component></template>
