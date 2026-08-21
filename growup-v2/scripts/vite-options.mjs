import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export function createViteOptions() {
  return {
    configFile: false,
    root: projectRoot,
    base: './',
    plugins: [react()],
    // Avoid Vite's eager dependency crawl, which can touch protected parent
    // folders on locked-down Windows installations. Dependencies are loaded
    // on demand instead.
    optimizeDeps: {
      noDiscovery: true,
      // These packages include CommonJS entry points and must be normalized
      // for the development server. Without this explicit list the app opens
      // as a blank page even though the production bundle works.
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'i18next',
        'react-i18next',
        'zustand',
        'use-sync-external-store/shim/with-selector',
        'html-parse-stringify',
        'void-elements',
      ],
    },
    resolve: {
      alias: {
        '@': path.resolve(projectRoot, 'src'),
      },
    },
  }
}
