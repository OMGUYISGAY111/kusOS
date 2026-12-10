import test from 'node:test'
import assert from 'node:assert/strict'
import { addNode, ancestors, canPlace, createSeedSpace, findFreeCell, validateSpace, type FolderNode, type PageNode } from '../src/space/model.ts'
import { nodeHash, resolveHash } from '../src/space/navigation.ts'

test('文件夹占九格，页面占一格，几何检查覆盖边界、碰撞与宫对齐', () => {
  const space = createSeedSpace()
  const root = space.nodes.root as FolderNode
  assert.equal(canPlace(space, root, 'page', 2, 2), false)
  assert.equal(canPlace(space, root, 'page', 4, 0), true)
  assert.equal(canPlace(space, root, 'folder', 3, 0), false)
  assert.equal(canPlace(space, root, 'folder', 4, 6), false)
  assert.equal(canPlace(space, root, 'folder', 6, 6), true)
  assert.equal(canPlace(space, root, 'page', 9, 0), false)
  assert.equal(canPlace(space, root, 'page', -1, 0), false)
  assert.equal(canPlace(space, root, 'page', 0.5, 4), false)
})

test('文件夹可以连续嵌套，后代拥有独立的完整九乘九网格', () => {
  let space = createSeedSpace()
  space = addNode(space, 'laboratory', { id: 'deep', kind: 'folder', title: '子文件夹', children: [] }, 6, 6)
  space = addNode(space, 'deep', { id: 'deeper', kind: 'folder', title: '下一层', children: [] }, 6, 6)
  space = addNode(space, 'deeper', { id: 'page', kind: 'page', title: '内部页面', pageType: 'era-workbench' }, 8, 8)
  assert.deepEqual(ancestors(space, 'page').map(n => n.id), ['root', 'laboratory', 'deep', 'deeper', 'page'])
  assert.equal(resolveHash(space, nodeHash(space, 'page')), 'page')
})

test('添加操作不会修改旧空间，自动定位避开已有项目', () => {
  const space = createSeedSpace()
  const folder = space.nodes.laboratory as FolderNode
  const page: PageNode = { id: 'new-page', kind: 'page', title: '新页面', pageType: 'era-workbench' }
  const next = addNode(space, folder.id, page, 0, 0)
  assert.equal(folder.children.length, 0)
  assert.deepEqual(findFreeCell(next, next.nodes.laboratory as FolderNode, 'page'), { x: 1, y: 0 })
  assert.deepEqual(findFreeCell(next, next.nodes.laboratory as FolderNode, 'folder'), { x: 3, y: 0 })
  assert.throws(() => addNode(next, folder.id, page, 1, 0), /已存在/)
  assert.throws(() => addNode(next, folder.id, { ...page, id: 'another' }, 0, 0), /无法容纳/)
})

test('满网格不会继续放入页面或文件夹', () => {
  const space = createSeedSpace()
  let next = space
  for (let y = 0; y < 9; y += 3) for (let x = 0; x < 9; x += 3) {
    next = addNode(next, 'laboratory', { id: `${x}-${y}`, kind: 'folder', title: '文件夹', children: [] }, x, y)
  }
  const folder = next.nodes.laboratory as FolderNode
  assert.equal(findFreeCell(next, folder, 'page'), null)
  assert.equal(findFreeCell(next, folder, 'folder'), null)
})

test('缓存校验拒绝缺失引用、重复父节点、重叠与环路', () => {
  const missing = createSeedSpace()
  delete missing.nodes.workbench
  assert.throws(() => validateSpace(missing), /找不到/)
  const duplicate = createSeedSpace()
  ;(duplicate.nodes.laboratory as FolderNode).children.push({ nodeId: 'workbench', x: 0, y: 0 })
  assert.throws(() => validateSpace(duplicate), /一个父文件夹/)
  const overlap = createSeedSpace()
  ;(overlap.nodes.root as FolderNode).children.find(p => p.nodeId === 'workbench')!.x = 0
  assert.throws(() => validateSpace(overlap), /重叠/)
  const cycle = createSeedSpace()
  ;(cycle.nodes.fragments as FolderNode).children.push({ nodeId: 'root', x: 3, y: 3 })
  assert.throws(() => validateSpace(cycle), /一个父文件夹/)
  assert.throws(() => validateSpace({ rootId: 'a', nodes: { a: { id: 'a', kind: 'page', title: 'a', pageType: 'x' } } }), /根节点/)
})

test('地址支持刷新直达，并拒绝未知节点、错误类型与损坏编码', () => {
  const space = createSeedSpace()
  assert.equal(resolveHash(space, ''), 'root')
  assert.equal(resolveHash(space, '#/folder/fragments'), 'fragments')
  assert.equal(resolveHash(space, '#/page/workbench'), 'workbench')
  assert.equal(resolveHash(space, '#/folder/workbench'), null)
  assert.equal(resolveHash(space, '#/folder/missing'), null)
  assert.equal(resolveHash(space, '#/page/%xx'), null)
  assert.equal(resolveHash(space, '#/page/toString'), null)
})
