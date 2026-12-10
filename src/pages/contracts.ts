import type { Component } from 'vue'

export interface PageDefinition {
  id: string
  title: string
  description: string
  component: Component
}
