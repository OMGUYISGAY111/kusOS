import type { PageDefinition } from './contracts'

const modules = import.meta.glob<{ default: PageDefinition }>('./**/*.page.ts', { eager: true })
export const pages = Object.values(modules).map(mod => mod.default)
if (new Set(pages.map(page => page.id)).size !== pages.length) {
  throw new Error('页面实现的 ID 不能重复')
}
export const getPage = (id: string) => pages.find(page => page.id === id)
