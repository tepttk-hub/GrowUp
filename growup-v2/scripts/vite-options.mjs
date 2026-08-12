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
      include: [],
    },
    resolve: {
      alias: {
        '@': path.resolve(projectRoot, 'src'),
      },
    },
  }
}
