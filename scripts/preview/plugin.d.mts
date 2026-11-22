import type { Plugin } from 'vite'
export const demoToken: string
export function demoStartHtml(project?: string | null): string
export function previewPlugin(enabled: boolean, isolated?: boolean): Plugin
