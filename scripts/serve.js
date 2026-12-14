import { createReadStream } from 'node:fs'
import fs from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import process from 'node:process'
import { pipeline } from 'node:stream/promises'

const PUBLIC = path.resolve(import.meta.dirname, '..', 'public')
const PORT = Number(process.env.PORT ?? 3000)

const CONTENT_TYPES = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.webp', 'image/webp'],
])

// Resolve a request pathname to a file in the public directory, supporting clean URLs (`/work` for `work.html`).
async function resolveFile(pathname) {
  const target = path.join(PUBLIC, pathname)
  if (target !== PUBLIC && !target.startsWith(PUBLIC + path.sep)) {
    return undefined
  }

  for (const candidate of [target, `${target}.html`, path.join(target, 'index.html')]) {
    // eslint-disable-next-line no-await-in-loop
    const stats = await fs.stat(candidate).catch(() => undefined)
    if (stats?.isFile()) {
      return { file: candidate, stats }
    }
  }

  return undefined
}

async function respond(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost')

  let decoded
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    response.writeHead(400).end()
    return
  }

  // Redirect to the clean URL.
  const cleaned = decoded.replace(/(?:\/index)?\.html$/v, '')
  if (cleaned !== decoded) {
    response.writeHead(301, { location: cleaned === '' ? '/' : encodeURI(cleaned) }).end()
    return
  }

  let status = 200
  let resolved = await resolveFile(decoded)
  if (!resolved) {
    status = 404
    resolved = await resolveFile('/404.html')
  }

  if (!resolved) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found')
    return
  }

  response.writeHead(status, {
    'content-length': resolved.stats.size,
    'content-type': CONTENT_TYPES.get(path.extname(resolved.file)) ?? 'application/octet-stream',
  })

  if (request.method === 'HEAD') {
    response.end()
    return
  }

  await pipeline(createReadStream(resolved.file), response)
}

http
  .createServer((request, response) => {
    respond(request, response).catch((error) => {
      console.error(error)
      if (response.headersSent) {
        response.destroy()
      } else {
        response.writeHead(500).end()
      }
    })
  })
  .listen(PORT, () => {
    console.log(`Serving ${PUBLIC} at http://localhost:${PORT}`)
  })
