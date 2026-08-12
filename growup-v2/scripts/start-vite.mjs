import { createServer } from 'vite'
import { createViteOptions } from './vite-options.mjs'

const server = await createServer({
  ...createViteOptions(),
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
})

await server.listen()
server.printUrls()
