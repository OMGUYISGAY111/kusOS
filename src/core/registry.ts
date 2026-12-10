import { validateFeatures, validateThemes, type Feature, type Region, type Theme } from './contracts'
import type { Component } from 'vue'
const featureModules = import.meta.glob<{ plugin: Omit<Feature, 'component'>; default: Component }>('../features/**/*.plugin.vue', { eager: true })
const themeModules = import.meta.glob<{ default: Theme }>('../themes/**/*.theme.ts', { eager: true })
export const features = validateFeatures(Object.values(featureModules).map(mod => ({ ...mod.plugin, component: mod.default })))
export const themes = validateThemes(Object.values(themeModules).map(mod => mod.default))
export const getFeatures = (region: Region) => features.filter(feature => feature.region === region)
