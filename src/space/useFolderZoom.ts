import { onBeforeUnmount } from 'vue'

function findTile(parent: HTMLElement, child: HTMLElement) {
  return Array.from(parent.querySelectorAll<HTMLElement>('.folder-tile'))
    .find(tile => tile.dataset.nodeId === child.dataset.folderId)
}

export function useFolderZoom() {
  let outgoing: { el: HTMLElement; done: () => void } | undefined
  let stop: (() => void) | undefined

  function reset() {
    stop?.()
    outgoing?.done()
    outgoing = undefined
  }
  onBeforeUnmount(reset)

  function leave(el: HTMLElement, done: () => void) {
    reset()
    el.inert = true
    outgoing = { el, done }
  }

  function enter(el: HTMLElement, done: () => void) {
    const previous = outgoing
    outgoing = undefined
    if (!previous) return done()

    const from = previous.el
    const target = findTile(from, el)
    const tile = target ?? findTile(el, from)
    if (!tile || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      previous.done()
      return done()
    }

    // The parent and child can have different sizes. Measure both after layout.
    const [child, parent] = target ? [el, from] : [from, el]
    const small = tile.getBoundingClientRect()
    const large = child.getBoundingClientRect()
    const x = small.left + small.width / 2 - large.left - large.width / 2
    const y = small.top + small.height / 2 - large.top - large.height / 2
    const start = `translate(${x}px, ${y}px) scale(${small.width / large.width})`
    child.style.zIndex = '1'

    const options: KeyframeAnimationOptions = {
      duration: target ? 540 : 460,
      direction: target ? 'normal' : 'reverse',
      fill: 'both',
    }
    // Give the eight siblings a head start before the new board covers them.
    const expansion = child.animate([
      { transform: start, opacity: 0 },
      { transform: start, opacity: 0, offset: .2, easing: 'cubic-bezier(.4,.06,.2,1)' },
      { opacity: 1, offset: .32 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    ], options)
    const animations = [
      expansion,
      parent.animate([
        { opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0, offset: .95 }, { opacity: 0 },
      ], options),
    ]
    for (const group of parent.querySelectorAll<HTMLElement>('.sudoku-group')) {
      if (group.contains(tile)) continue
      animations.push(group.animate([
        { transform: 'scale(1)', opacity: 1, easing: 'ease-in-out' },
        { opacity: 1, offset: .38 },
        { transform: 'scale(0)', opacity: 0, offset: .64 },
        { transform: 'scale(0)', opacity: 0 },
      ], options))
    }
    const path = child.querySelector('.folder-path')
    if (path) animations.push(path.animate([
      { opacity: 0 }, { opacity: 0, offset: .78 }, { opacity: 1 },
    ], options))

    // A second navigation may arrive before the first animation has finished.
    stop = () => {
      stop = undefined
      expansion.onfinish = null
      for (const animation of animations) animation.cancel()
      child.style.zIndex = ''
      previous.done()
      done()
    }
    expansion.onfinish = stop
  }

  return { enter, leave, enterCancelled: reset }
}
