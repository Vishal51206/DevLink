import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { api } from './src/api.mjs'

const files = new Map([
  ['/', 'text/html; charset=utf-8'],
  ['/app.js', 'text/javascript; charset=utf-8'],
  ['/app.css', 'text/css; charset=utf-8'],
  ['/people.webp', 'image/webp'],
  ['/profiles.webp', 'image/webp'],
  ['/discover.webp', 'image/webp'],
  ['/favicon.svg', 'image/svg+xml'],
  ['/inter.woff2', 'font/woff2'],
])

export function server() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      if (!url.pathname.startsWith('/api/')) {
        if (!files.has(url.pathname) || !['GET', 'HEAD'].includes(req.method))
          return res.writeHead(404).end()
        const file = url.pathname === '/' ? '/index.html' : url.pathname
        const data = await readFile(new URL('./public' + file, import.meta.url))
        return res.writeHead(200, { 'Content-Type': files.get(url.pathname) }).end(data)
      }
      let length = 0
      const chunks = []
      for await (const chunk of req) {
        length += chunk.length
        if (length > 131072)
          return res
            .writeHead(413, { 'Content-Type': 'application/json' })
            .end('{"error":"Payload too large"}')
        chunks.push(chunk)
      }
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        body: length ? Buffer.concat(chunks) : undefined,
      })
      const report =
        url.pathname === '/api/benchmarks'
          ? JSON.parse(await readFile(new URL('./benchmark/results.json', import.meta.url), 'utf8'))
          : null
      const response = await api(request, report)
      res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text())
    } catch {
      res.writeHead(500).end('Server error')
    }
  })
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000)
  server().listen(port, process.env.HOST || '127.0.0.1', () =>
    console.log('DevLink is running at http://localhost:' + port),
  )
}
