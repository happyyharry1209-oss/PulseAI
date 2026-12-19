import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregate, heat } from '../server/rank'
import { parseFeed } from '../server/collect'
import { clock, day, DAY, timeZone, zoneLabel, type Article } from '../src/types'
import { matches, routeUrl } from '../src/state'
import seed from '../data/seed.json'

const now = Date.parse('2026-12-19T15:00:00Z')
const source = { name: '測試', url: 'https://example.net/feed', cn: true }
function article(id: string, title: string, time = now): Article {
  return {
    id,
    title,
    source: id,
    official: false,
    url: 'https://example.net/' + id,
    summary: '文章內容',
    time,
  }
}
test('Beijing date switches at UTC 16:00 and uses a 00:00 midnight', () => {
  assert.equal(timeZone, 'Asia/Shanghai')
  assert.equal(zoneLabel, '北京時間')
  assert.equal(day(now), '2026-12-19')
  assert.equal(clock(now), '23:00')
  assert.equal(clock(now + 3599999), '23:59')
  assert.equal(clock(now + 3600000), '00:00')
  assert.equal(day(now + 3600000), '2026-12-20')
})
test('Parse RSS, clean unsafe links and convert simplified text', () => {
  const results = parseFeed(
    '<rss><channel>' +
      ['https://example.net/story?utm_source=a&amp;id=2', 'javascript:alert(1)', 'file:///tmp/test']
        .map(
          (link) =>
            '<item><title>测试</title><link>' +
            link +
            '</link><pubDate>2026-12-19 20:08</pubDate><description><![CDATA[<img src=x /><p>標題 &amp; source.</p>]]></description></item>',
        )
        .join('') +
      '</channel></rss>',
    source,
    now,
  )
  assert.equal(results.length, 1)
  assert.equal(results[0].title, '測試')
  assert.equal(results[0].url, 'https://example.net/story?id=2')
  assert.equal(results[0].summary, '標題 & source.')
  assert.equal(clock(results[0].time), '20:08')
})
test('Atom prefers alternate URLs, ignores stale articles', () => {
  const xml =
    '<feed><entry><link rel="self" href="https://example.net/feed"/><link rel="alternate" href="https://example.net/story"/><title>Gemini</title><updated>2026-12-19T00:00:00Z</updated></entry></feed>'
  assert.equal(parseFeed(xml, source, now)[0].url, 'https://example.net/story')
  assert.equal(parseFeed(xml, source, now + 61 * DAY).length, 0)
})
test('Heat counts a publisher once, halves per day, excludes old articles', () => {
  const a = article('one', 'Test')
  assert.equal(
    heat(
      [
        a,
        { ...a, time: now - DAY },
        article('two', 'Test', now - DAY),
        article('old', 'Test', now - 3 * DAY),
      ],
      now,
    ),
    150,
  )
  assert.equal(
    heat(
      [
        { ...a, source: 'Google', official: true },
        { ...a, source: 'Google DeepMind', official: true },
      ],
      now,
    ),
    135,
  )
})
test('Editorial event retains full links and chooses an official primary', () => {
  const results = aggregate(seed.items, seed.updated)
  const helium = results.find((s) => s.featured === 1)!
  assert.ok(helium.links.length >= 4)
  assert.equal(helium.source, 'Google')
  assert.match(helium.url, /introducing-gemini-helium/)
  assert.equal(
    results.reduce((n, s) => n + s.links.length, 0),
    seed.items.length,
  )
  assert.equal(new Set(results.map((s) => s.id)).size, results.length)
  assert.ok(matches(helium, 'Google helium'))
  assert.ok(!matches(helium, 'Gemini no-such-keyword'))
})
test('Grouping is conservative across model versions', () => {
  const a = article('g1', 'See what 5 builders are making with Gemini 4 Neon')
  const b = article('g2', 'See what 6 builders are making with Gemini 4 Hydrogen')
  assert.equal(aggregate([a, b], now).length, 2)
  assert.equal(aggregate([a, { ...b, title: a.title }], now).length, 1)
})
test('A demonstration or integration mentioning a model is distinct from a new release', () => {
  const classify = (title: string) => aggregate([article('one', title)], now)[0].category
  assert.equal(classify('GPT-6.3 Astra 學會辨識汽車聲音'), '產品應用')
  assert.equal(classify('工作平台內建模型已接入 Qwen4-Max'), '產品應用')
  assert.equal(classify('OpenAI 推出 GPT-6.3 Astra'), '模型發布')
  assert.equal(classify('Introducing Gemini Helium'), '模型發布')
})
test('Routes encode Chinese keywords without breaking other filters', () => {
  const path = routeUrl({ page: 'search', q: '生成式 AI & Agent', cat: '產品應用' })
  assert.equal(new URL(path, 'http://localhost').searchParams.get('q'), '生成式 AI & Agent')
})
