import type { Component } from 'vue'
export const regions = ['navigation', 'search', 'collection', 'content', 'actions', 'status'] as const
export type Region = typeof regions[number]
export interface Feature {
  id: string
  label: string
  region: Region
  order?: number
  component: Component
}
export interface Theme {
  id: string
  label: string
  year: string
  description: string
  shell: Component
  button: Component
  regions: readonly Region[]
}
export function validateFeatures(features: Feature[]): Feature[] {
  const ids = new Set<string>()
  for (const feature of features) {
    if (ids.has(feature.id)) throw new Error(`插件 ID 重复：${feature.id}`)
    if (!regions.includes(feature.region)) throw new Error(`未知插件区域：${feature.region}`)
    ids.add(feature.id)
  }
  return [...features].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id))
}
export function validateThemes(themes: Theme[]): Theme[] {
  const ids = new Set<string>()
  for (const theme of themes) {
    if (ids.has(theme.id)) throw new Error(`主题 ID 重复：${theme.id}`)
    ids.add(theme.id)
    for (const region of regions) {
      if (!theme.regions.includes(region)) throw new Error(`主题 ${theme.id} 缺少出口 ${region}`)
    }
  }
  if (!themes.length) throw new Error('至少需要一个主题')
  return [...themes].sort((a, b) => a.year.localeCompare(b.year))
}
