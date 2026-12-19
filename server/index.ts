import express from 'express'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { aggregate } from './rank'
import { readDatabase, collect } from './collect'
import { rss } from './rss'
import { digest } from '../src/editions'

const app = express()
const dev = process.argv.includes('--dev')
const port = Number(process.env.PORT || 4173)
const base = process.env.PUBLIC_URL || 'http://localhost:' + port
app.disable('x-powered-by')
let db = readDatabase()
let stories = aggregate(db.items, Date.now())
const clients = new Set<express.Response>()
let lastAttempt = 0
let bundle: Buffer
function updateBundle() {
  bundle = gzipSync(JSON.stringify({ updated: db.updated, sources: db.sources, stories }))
}
updateBundle()
let pending: Promise<void> | undefined
function sync(force = false) {
  if (!pending) {
    lastAttempt = Date.now()
    pending = collect(db, force)
      .then((next) => {
        const all = aggregate(next.items, Date.now())
        db = next
        stories = all
        updateBundle()
        for (const res of clients) res.write('data: ' + db.updated + '\n\n')
      })
      .catch(console.error)
      .finally(() => {
        pending = undefined
      })
  }
  return pending
}
void sync(true)
setInterval(() => void sync(), 120_000).unref()
setInterval(() => {
  for (const res of clients) res.write(': pulse\n\n')
}, 20000).unref()
app.get('/api/events', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' })
  res.flushHeaders()
  clients.add(res)
  res.write('data: ' + db.updated + '\n\n')
  req.on('close', () => clients.delete(res))
})
app.get('/api/news', async (req, res) => {
  if ((req.query.refresh === '1' && Date.now() - lastAttempt > 60000) || !stories.length) await sync(true)
  res.set('Cache-Control', 'no-store').type('json')
  res.vary('Accept-Encoding')
  if (req.acceptsEncodings('gzip')) res.set('Content-Encoding', 'gzip').send(bundle)
  else res.send({ updated: db.updated, sources: db.sources, stories })
})
app.get('/rss.xml', (_req, res) => {
  res.type('application/rss+xml').send(rss(stories, base))
})
app.get('/api/daily/:date', (req, res) => {
  res.json(digest(stories, req.params.date))
})
if (dev) {
  const vite = await (
    await import('vite')
  ).createServer({ server: { middlewareMode: true }, appType: 'custom' })
  app.use(vite.middlewares)
  app.get('/', async (req, res) =>
    res.send(await vite.transformIndexHtml(req.url, readFileSync('index.html', 'utf-8'))),
  )
} else {
  app.use(express.static('dist'))
}
app.listen(port, process.env.HOST || '127.0.0.1', () => console.log('PulseAI ' + base))
