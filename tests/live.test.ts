import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregate } from '../server/rank'
import { frequency, mergeReport, normalizeReports, parseFeed } from '../server/collect'
import { day, DAY, type Article } from '../src/types'
import { dailyHeadlines, spotlight, digest } from '../src/editions'
import { matches } from '../src/state'
import seed from '../data/seed.json'

test('A later article takes over the feed and digest after Beijing midnight', () => {
  const midnight = Date.parse('2026-12-20T00:00:00+08:00')
  const yesterday: Article = {
    title: 'Old headline',
    source: 'First',
    time: midnight - 9000,
    id: 'older',
    url: 'https://example.org/1',
    summary: 'previous',
    official: true,
  }
  const xml =
    '<rss><channel><item><title>最新模型發布</title><link>https://example.org/2</link><pubDate>2026-12-20T00:00:03+08:00</pubDate></item></channel></rss>'
  const src = { name: '測試網站', url: 'https://example.org/' }
  assert.equal(parseFeed(xml, src, midnight).length, 0)
  const fresh = parseFeed(xml, src, midnight + 5000)
  const merged = aggregate([yesterday, ...fresh], midnight + 5000)
  assert.equal(merged[0].title, '最新模型發布')
  assert.deepEqual(
    digest(merged, '2026-12-20').map((s) => s.title),
    ['最新模型發布'],
  )
  assert.deepEqual(
    digest(merged, '2026-12-19').map((s) => s.title),
    ['Old headline'],
  )
  assert.equal(digest(merged, '2026-12-20', 'week').length, 2)
  assert.equal(spotlight(merged, midnight + DAY - 3000).list.length, 1)
  assert.equal(spotlight(merged, midnight + DAY + 6000).fresh, false)
})
test('Timely feeds are checked every two minutes', () => {
  assert.equal(frequency({ name: '科技新報', url: '' }), 2)
  assert.equal(frequency({ name: 'OpenAI', url: '', official: true }), 10)
})
test('Archive previews match the top story of each day, including an empty new day', () => {
  const rows = aggregate(seed.items, seed.updated)
  const tops = dailyHeadlines(rows)
  for (const [date, headline] of tops) assert.equal(headline.id, digest(rows, date)[0].id)
  assert.equal(tops.has(day(seed.updated + DAY)), false)
  assert.deepEqual(digest(rows, day(seed.updated + DAY)), [])
})
test('A cross-posted Google feed entry never adds a second publication date', () => {
  const post = seed.items.find((a) => a.title === 'Introducing Gemini Helium' && a.source === 'Google')!
  const alias = {
    ...post,
    id: 'deepmind',
    source: 'Google DeepMind',
    summary: '',
    time: post.time - 10 * DAY,
  }
  const links = normalizeReports([alias, post])
  assert.equal(links.length, 1)
  assert.equal(links[0].source, 'Google')
  assert.equal(day(links[0].time), '2026-12-19')
})
test('Strip shopping cards and RSS footers without deleting legitimate retailer coverage', () => {
  const item = {
    ...seed.items[0],
    summary:
      '電腦已上架京東。 京東 電腦 2999 元 直達連結 採用小機箱。 The post 電腦 appeared first on Example.',
  }
  assert.equal(normalizeReports([item])[0].summary, '電腦已上架京東。 採用小機箱。')
})
test('Localized official announcements merge regardless of response order', () => {
  const tw = seed.items.find((a) => a.original)!
  const en = { ...tw, ...tw.original!, original: undefined }
  assert.deepEqual(mergeReport(tw, en), mergeReport(en, tw))
  assert.ok(mergeReport(en, tw).url.includes('/zh-Hant/'))
  const story = aggregate(seed.items, seed.updated).find((s) => s.featured === 2)!
  assert.ok(matches(story, 'GPT‑Live‑1.2'))
  assert.ok(matches(story, 'GPT Live 1.2'))
  assert.ok(matches(story, 'GPT Live Enterprise'))
  assert.ok(story.links.some((a) => a.original?.url.includes('introducing-gpt-live')))
})
test('Day and week boundaries in UTC+8 do not include tomorrow', () => {
  const rows = aggregate(seed.items, seed.updated)
  const last = day(seed.updated)
  const previous = day(seed.updated - DAY)
  assert.ok(digest(rows, last).length > 0)
  assert.ok(digest(rows, previous, 'week').every((s) => day(s.time) <= previous))
  assert.ok(digest(rows, 'invalid').length === 0)
})
