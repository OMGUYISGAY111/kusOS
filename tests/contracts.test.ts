import test from 'node:test'
import assert from 'node:assert/strict'
import { matches, decodeSnapshot, seedNotes } from '../src/core/model.ts'
import { regions, validateFeatures, validateThemes, type Feature, type Theme } from '../src/core/contracts.ts'
const component = {}
test('搜索覆盖正文，忽略大小写与两侧空格', () => {
  assert.equal(matches({ title: '日记', body: 'Hello KusOS' }, '  kusos '), true)
  assert.equal(matches({ title: '日记', body: '记录今天' }, '明天'), false)
})
test('恢复未保存草稿，拒绝损坏的缓存和悬空选择', () => {
  const snapshot = { notes: seedNotes, selectedId: 'welcome', draftTitle: '未保存的新标题', draftBody: '切换后还在的草稿' }
  assert.deepEqual(decodeSnapshot(JSON.stringify(snapshot)), snapshot)
  assert.equal(decodeSnapshot('{broken'), null)
  assert.equal(decodeSnapshot(JSON.stringify({ ...snapshot, selectedId: 'missing' })), null)
  assert.equal(decodeSnapshot(JSON.stringify({ ...snapshot, notes: [{ id: 'welcome' }] })), null)
})
test('插件有稳定排序，禁止重复 ID 与未知区域', () => {
  const first: Feature = { id: 'b', label: 'B', region: 'actions', component, order: 5 }
  const second: Feature = { id: 'a', label: 'A', region: 'actions', component, order: 5 }
  assert.deepEqual(validateFeatures([first, second]).map(p => p.id), ['a', 'b'])
  assert.throws(() => validateFeatures([first, first]), /重复/)
  assert.throws(() => validateFeatures([{ ...first, region: 'missing' } as unknown as Feature]), /未知/)
})
test('主题必须覆盖所有语义出口，禁止 ID 冲突', () => {
  const theme: Theme = { id: 'demo', label: '演示', year: '2000', description: '', shell: component, button: component, regions }
  assert.equal(validateThemes([theme]).length, 1)
  assert.throws(() => validateThemes([{ ...theme, regions: ['content'] }]), /缺少出口/)
  assert.throws(() => validateThemes([theme, theme]), /重复/)
})
