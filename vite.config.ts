import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])
const FORWARD_HEADERS = ['x-forwarded-for', 'x-forwarded-host', 'cf-connecting-ip']

/** Paths a client coming through the tunnel may load: the public form, its assets, its API. */
function allowedExternally(url: string): boolean {
  const p = url.split('?')[0]
  if (p.startsWith('/public/') || p.startsWith('/assets/') || p.startsWith('/api/v1/public/')) return true
  // Root-level static files (favicon, logo, fonts) — never the API.
  return !p.startsWith('/api/') && /^\/[^/]+\.[a-z0-9]+$/i.test(p)
}

function isExternal(req: IncomingMessage): boolean {
  const host = (req.headers.host || '').replace(/:\d+$/, '').toLowerCase()
  return !LOCAL_HOSTS.has(host) || FORWARD_HEADERS.some((h) => h in req.headers)
}

/**
 * Tunnel guard: anyone reaching this server through a forwarded port / tunnel sees ONLY the
 * client requirement form. Staff keep using http://localhost as normal.
 */
function tunnelPublicOnly(): Plugin {
  const guard = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (isExternal(req) && !allowedExternally(req.url || '/')) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end('Not found')
      return
    }
    next()
  }
  return {
    name: 'taxla-tunnel-public-only',
    configureServer(server) { server.middlewares.use(guard) },
    configurePreviewServer(server) { server.middlewares.use(guard) },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '')
  // Forwarded-port domains allowed to reach the server. Add your tunnel's domain via
  // VITE_TUNNEL_HOSTS (comma-separated, leading dot = all subdomains) if Vite says "Blocked request".
  const tunnelHosts = [
    '.devtunnels.ms',
    '.trycloudflare.com',
    '.ngrok-free.app',
    ...(env.VITE_TUNNEL_HOSTS || '').split(',').map((h) => h.trim()).filter(Boolean),
  ]
  const proxy = {
    '/api': {
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
      // Mark tunnel visitors so the backend also restricts them to the public form API.
      configure: (p: { on: (ev: 'proxyReq', cb: (proxyReq: { setHeader: (k: string, v: string) => void }, req: IncomingMessage) => void) => void }) => {
        p.on('proxyReq', (proxyReq, req) => {
          if (isExternal(req)) proxyReq.setHeader('X-Taxla-Public', '1')
        })
      },
    },
  }

  return {
    plugins: [react(), tunnelPublicOnly()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      proxy,
    },
    // `npm run build && npm run preview` is what you forward to the client (port 4173).
    preview: {
      port: 4173,
      strictPort: true,
      proxy,
      allowedHosts: tunnelHosts,
    },
  }
})
