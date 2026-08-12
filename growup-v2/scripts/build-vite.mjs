import { build } from 'vite'
import { createViteOptions } from './vite-options.mjs'

await build({
  ...createViteOptions(),
  build: {
    outDir: 'dist',
  },
})
