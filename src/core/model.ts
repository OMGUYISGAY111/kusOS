export interface Note { id: string; title: string; body: string; updated: string; starred: boolean }
export interface Snapshot { notes: Note[]; selectedId: string; draftTitle: string; draftBody: string }
export const seedNotes: Note[] = [
  { id: 'welcome', title: '把灵感留给未来', body: '有些想法，值得穿越时间。\n\n这是我的第一本数字笔记。记录日常、收集灵感，也给未来的自己留一封信。\n\n试着改写这段文字，再切换右上角的年代。界面会改变，你写下的内容会一直在。\n\n今天的小计划\n□ 整理最近收藏的网站\n□ 记下一个新的想法\n□ 给自己留一点发呆的时间', updated: '2026-12-10T09:30:00+08:00', starred: true },
  { id: 'design', title: '关于旧互联网的记忆', body: '拨号声、个人主页、友情链接。\n\n那时的网站像每个人的小房间，笨拙但很有性格。\n\n想把这种自由感带回今天。', updated: '2026-12-09T16:20:00+08:00', starred: true },
  { id: 'weekend', title: '周末的漫游清单', body: '去一家没有去过的书店。\n散步时不看地图。\n拍下三种不同颜色的天空。', updated: '2026-12-08T11:00:00+08:00', starred: false },
  { id: 'ideas', title: '一些还没长大的想法', body: '做一个可以切换年代的网站。\n让同一份内容，在不同的时间里重新出现。', updated: '2026-12-07T10:00:00+08:00', starred: false },
]
export function decodeSnapshot(raw: string | null): Snapshot | null {
  try {
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return null
    const v = value as Partial<Snapshot>
    if (!Array.isArray(v.notes) || !v.notes.length || !v.notes.every(n => n && typeof n.id === 'string' && typeof n.title === 'string' && typeof n.body === 'string' && typeof n.updated === 'string' && Number.isFinite(Date.parse(n.updated)) && typeof n.starred === 'boolean')) return null
    if (new Set(v.notes.map(n => n.id)).size !== v.notes.length || !v.notes.some(n => n.id === v.selectedId)) return null
    if (typeof v.draftTitle !== 'string' || typeof v.draftBody !== 'string') return null
    return v as Snapshot
  } catch { return null }
}
export function matches(note: Pick<Note, 'title' | 'body'>, query: string): boolean {
  const text = query.trim().toLocaleLowerCase()
  return !text || `${note.title}\n${note.body}`.toLocaleLowerCase().includes(text)
}
