import { defineAsyncComponent } from 'vue'
import type { PageDefinition } from '../contracts'

export default {
  id: 'era-workbench',
  title: '年代工作台',
  description: '在 1998 与 2025 之间继续同一份灵感。',
  component: defineAsyncComponent(() => import('./Workbench.vue')),
} satisfies PageDefinition
