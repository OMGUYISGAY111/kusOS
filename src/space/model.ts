export interface Placement { nodeId: string; x: number; y: number }
interface BaseNode { id: string; title: string }
export interface FolderNode extends BaseNode {
  kind: 'folder'
  children: Placement[]
}
export interface PageNode extends BaseNode {
  kind: 'page'
  pageType: string
}
export type SpaceNode = FolderNode | PageNode
export interface Space { rootId: string; nodes: Record<string, SpaceNode> }
export const GRID_SIZE = 9
export const sizeOf = (node: SpaceNode) => node.kind === 'folder' ? 3 : 1

export function canPlace(space: Space, folder: FolderNode, kind: SpaceNode['kind'], x: number, y: number): boolean {
  const size = kind === 'folder' ? 3 : 1
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x + size > GRID_SIZE || y + size > GRID_SIZE) return false
  if (kind === 'folder' && (x % 3 !== 0 || y % 3 !== 0)) return false
  return folder.children.every(item => {
    const node = space.nodes[item.nodeId]
    if (!node) return false
    const occupiedSize = sizeOf(node)
    return x + size <= item.x || item.x + occupiedSize <= x || y + size <= item.y || item.y + occupiedSize <= y
  })
}

export function findFreeCell(space: Space, folder: FolderNode, kind: SpaceNode['kind']): { x: number; y: number } | null {
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (canPlace(space, folder, kind, x, y)) return { x, y }
    }
  }
  return null
}

export function ancestors(space: Space, id: string): SpaceNode[] {
  const parents = new Map<string, string>()
  for (const node of Object.values(space.nodes)) {
    if (node.kind === 'folder') for (const child of node.children) parents.set(child.nodeId, node.id)
  }
  const path: SpaceNode[] = []
  const seen = new Set<string>()
  let current: string | undefined = id
  while (current && space.nodes[current] && !seen.has(current)) {
    seen.add(current)
    path.unshift(space.nodes[current]!)
    current = parents.get(current)
  }
  return path
}

// 从浏览器缓存恢复时，同时校验几何与树结构。
export function validateSpace(value: unknown): Space {
  if (!value || typeof value !== 'object') throw new Error('空间数据无效')
  const space = value as Space
  if (typeof space.rootId !== 'string' || !space.nodes || typeof space.nodes !== 'object' || Array.isArray(space.nodes)) throw new Error('空间数据无效')
  const entries = Object.entries(space.nodes)
  if (!entries.length || space.nodes[space.rootId]?.kind !== 'folder') throw new Error('根节点必须是文件夹')
  for (const [id, node] of entries) {
    if (!node || node.id !== id || typeof node.title !== 'string' || !node.title.trim()) throw new Error('节点信息无效')
    if (node.kind === 'page') {
      if (typeof node.pageType !== 'string' || !node.pageType) throw new Error('页面实现标识无效')
    } else if (node.kind === 'folder') {
      if (!Array.isArray(node.children)) throw new Error('文件夹内容无效')
    } else throw new Error('未知节点类型')
  }
  const parents = new Map<string, string>()
  for (const [, node] of entries) {
    if (node.kind !== 'folder') continue
    const placed: FolderNode = { ...node, children: [] }
    for (const item of node.children) {
      if (!item || typeof item.nodeId !== 'string' || !Object.hasOwn(space.nodes, item.nodeId)) throw new Error('找不到子节点')
      if (item.nodeId === space.rootId || parents.has(item.nodeId)) throw new Error('节点只能有一个父文件夹')
      if (!canPlace(space, placed, space.nodes[item.nodeId]!.kind, item.x, item.y)) throw new Error('节点重叠、越界或未按宫对齐')
      parents.set(item.nodeId, node.id)
      placed.children.push(item)
    }
  }
  const reached = new Set<string>()
  const pending = [space.rootId]
  while (pending.length) {
    const id = pending.pop()!
    if (reached.has(id)) throw new Error('文件夹不能形成循环')
    reached.add(id)
    const node = space.nodes[id]!
    if (node.kind === 'folder') pending.push(...node.children.map(child => child.nodeId))
  }
  if (reached.size !== entries.length) throw new Error('存在孤立或循环节点')
  return space
}

export function createSeedSpace(): Space {
  return validateSpace({
    rootId: 'root',
    nodes: {
      root: { id: 'root', kind: 'folder', title: '我的空间', children: [
        { nodeId: 'inspiration', x: 0, y: 0 },
        { nodeId: 'workbench', x: 3, y: 0 },
        { nodeId: 'collection', x: 6, y: 0 },
        { nodeId: 'laboratory', x: 3, y: 3 },
        { nodeId: 'journal', x: 0, y: 6 },
      ] },
      inspiration: { id: 'inspiration', kind: 'folder', title: '灵感档案', children: [
        { nodeId: 'fragments', x: 0, y: 0 }, { nodeId: 'ideas-page', x: 4, y: 1 },
      ] },
      fragments: { id: 'fragments', kind: 'folder', title: '生活切片', children: [
        { nodeId: 'fragment-page', x: 1, y: 1 },
      ] },
      collection: { id: 'collection', kind: 'folder', title: '私人收藏', children: [
        { nodeId: 'collection-page', x: 0, y: 0 },
      ] },
      laboratory: { id: 'laboratory', kind: 'folder', title: '实验室', children: [] },
      workbench: { id: 'workbench', kind: 'page', title: '年代工作台', pageType: 'era-workbench' },
      journal: { id: 'journal', kind: 'page', title: '日常手记', pageType: 'era-workbench' },
      'ideas-page': { id: 'ideas-page', kind: 'page', title: '灵感便笺', pageType: 'era-workbench' },
      'fragment-page': { id: 'fragment-page', kind: 'page', title: '一日一记', pageType: 'era-workbench' },
      'collection-page': { id: 'collection-page', kind: 'page', title: '收藏笔记', pageType: 'era-workbench' },
    },
  })
}

export function addNode(space: Space, folderId: string, node: SpaceNode, x: number, y: number): Space {
  const folder = space.nodes[folderId]
  if (!folder || folder.kind !== 'folder') throw new Error('目标不是文件夹')
  if (!node.id || Object.hasOwn(space.nodes, node.id)) throw new Error('节点 ID 已存在')
  if (!canPlace(space, folder, node.kind, x, y)) throw new Error('这个位置无法容纳新项目')
  return validateSpace({
    ...space,
    nodes: {
      ...space.nodes,
      [node.id]: node,
      [folderId]: { ...folder, children: [...folder.children, { nodeId: node.id, x, y }] },
    },
  })
}
