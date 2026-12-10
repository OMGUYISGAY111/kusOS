import type { Space } from './model'

export function nodeHash(space: Space, id: string): string {
  const node = space.nodes[id]
  if (!node) throw new Error('找不到空间节点')
  return `#/${node.kind}/${encodeURIComponent(node.id)}`
}

export function resolveHash(space: Space, hash: string): string | null {
  if (!hash || hash === '#/' || hash === '#') return space.rootId
  const match = /^#\/(folder|page)\/([^/]+)$/.exec(hash)
  if (!match) return null
  try {
    const id = decodeURIComponent(match[2]!)
    const node = Object.hasOwn(space.nodes, id) ? space.nodes[id] : undefined
    return node?.kind === match[1] ? id : null
  } catch { return null }
}
