import { ref, watch } from 'vue'
import { addNode, createSeedSpace, validateSpace, type Space, type SpaceNode } from './model'
const key = 'kusos-space-v1'

export function createSpaceStore() {
  let initial = createSeedSpace()
  const notice = ref('')
  try {
    const raw = localStorage.getItem(key)
    if (raw) initial = validateSpace(JSON.parse(raw))
  } catch { notice.value = '空间缓存不可用，已载入默认空间。' }
  const space = ref<Space>(initial)
  watch(space, value => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      notice.value = ''
    } catch { notice.value = '浏览器存储不可用，本次布局仅保留在当前页面。' }
  }, { flush: 'sync' })
  function insert(folderId: string, node: SpaceNode, x: number, y: number) {
    space.value = addNode(space.value, folderId, node, x, y)
  }
  return { space, notice, insert }
}
