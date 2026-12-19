import { mkdirSync, writeFileSync } from 'node:fs'
import { readDatabase } from './collect'
import { aggregate } from './rank'
import { rss } from './rss'

const base = process.env.PUBLIC_URL?.replace(/\/$/, '')
if (!base) throw new Error('Missing PUBLIC_URL')
const { updated, items, sources } = readDatabase()
if (!items.length || !sources.some((s) => s.success)) throw new Error('No usable feed data')
const stories = aggregate(items, Date.now())
mkdirSync('pages-dist/api', { recursive: true })
writeFileSync('pages-dist/api/news.json', JSON.stringify({ updated, stories, sources }))
writeFileSync('pages-dist/rss.xml', rss(stories, base))
console.log(stories.length, 'events', new Date(updated))
