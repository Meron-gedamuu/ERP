import { defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'

async function handlePrintImageProxy(req: IncomingMessage, res: ServerResponse) {
  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.end('Method not allowed')
    return
  }

  try {
    const requestUrl = new URL(req.url || '', 'http://localhost')
    const target = requestUrl.searchParams.get('url')
    if (!target) {
      res.statusCode = 400
      res.end('Missing url')
      return
    }

    const parsed = new URL(target)
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      res.statusCode = 403
      res.end('Protocol not allowed')
      return
    }

    const upstream = await fetch(parsed.href, {
      method: req.method === 'HEAD' ? 'HEAD' : 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    })
    if (!upstream.ok) {
      res.statusCode = upstream.status
      res.end(`Upstream ${upstream.status}`)
      return
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    res.statusCode = 200
    res.setHeader('Content-Type', contentType)
    res.setHeader('Cache-Control', 'private, max-age=300')
    if (req.method === 'HEAD') {
      res.end()
      return
    }

    res.end(Buffer.from(await upstream.arrayBuffer()))
  } catch {
    res.statusCode = 502
    res.end('Failed to load image')
  }
}

function printImageProxyPlugin(): Plugin {
  const attach = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use((req, res, next) => {
      const path = new URL(req.url || '', 'http://localhost').pathname
      if (path !== '/print-image-proxy') {
        next()
        return
      }
      void handlePrintImageProxy(req, res)
    })
  }

  return {
    name: 'print-image-proxy',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  plugins: [react(), printImageProxyPlugin()],
  server: {
    port: 3001,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return id.toString().split('node_modules/')[1].split('/')[0].toString()
          }
        },
      },
    },
  },
})
