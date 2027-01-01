import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const root = resolve(import.meta.dirname, 'game')
const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.mp3', 'audio/mpeg'], ['.wav', 'audio/wav'], ['.css', 'text/css']
])
const port = Number(process.env.PORT ?? 8080)
createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname)
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname))
    if (!file.startsWith(root + sep) || !mime.has(extname(file))) throw Error('Invalid file')
    const body = await readFile(file)
    response.writeHead(200, {'Content-Type':mime.get(extname(file)), 'Content-Length':body.length, 'Cache-Control':'no-cache'})
    response.end(body)
  } catch {
    response.writeHead(404)
    response.end()
  }
}).listen(port, '127.0.0.1', () => console.log('Frostline Curling · http://localhost:' + port))
