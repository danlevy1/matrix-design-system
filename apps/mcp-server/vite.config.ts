import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type InlineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export const WIDGETS = ['invoices', 'dashboard', 'project'] as const
export type WidgetName = (typeof WIDGETS)[number]

const widgetsRoot = resolve(import.meta.dirname, 'widgets')

/**
 * Production build for one widget: a single self-contained HTML file
 * (JS and CSS inlined), which the Worker serves as a `ui://` resource.
 */
export function widgetBuildConfig(name: WidgetName): InlineConfig {
  return {
    configFile: false,
    root: resolve(widgetsRoot, name),
    plugins: [react(), viteSingleFile()],
    css: { postcss: import.meta.dirname },
    logLevel: 'warn',
    build: {
      outDir: resolve(import.meta.dirname, 'dist', 'widgets', name),
      emptyOutDir: true,
    },
  }
}

/** Dev server: every widget at /<name>/, rendered with sample data. */
export default defineConfig({
  root: widgetsRoot,
  plugins: [react()],
  server: { port: 5180, strictPort: true },
})
