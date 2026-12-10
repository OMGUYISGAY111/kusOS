import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { Theme } from './contracts'
export const themeKey: InjectionKey<ComputedRef<Theme>> = Symbol('theme')
export function useTheme() {
  const theme = inject(themeKey)
  if (!theme) throw new Error('需要由应用宿主提供主题')
  return theme
}
