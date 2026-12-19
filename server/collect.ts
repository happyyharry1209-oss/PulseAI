import { XMLParser } from 'fast-xml-parser'
import he from 'he'
import { Converter } from 'opencc-js'
import { createHash } from 'node:crypto'
import { readFileSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { sources, type Source } from './sources'
import { DAY, type Article, type Database, type FeedStatus } from '../src/types'

const toTw = Converter({ from: 'cn', to: 'twp' })
const parser = new XMLParser({ ignoreAttributes: false, parseTagValue: false, processEntities: false })
const topic =
  /(?:\bAI\b|(?<![a-z])AI(?![a-z])|copilot|agentic|(?<![a-z])agent(?![a-z])|gpt|gemini|深度學習|智能體|人工智[慧能]|大模型|大語言|語言模型|Anthropic|Claude|OpenAI|DeepSeek|Mistral|Llama|Grok|MiniMax|Codex|Qwen|機器人|Sora|TPU|Kimi|Muse Glimmer|豆包|Seedance|NotebookLM|Midjourney|Hugging Face)/i
const text = (raw: any): string => {
  const value = typeof raw === 'string' ? raw : (raw?.['#text'] ?? '')
  return he
    .decode(
      he
        .decode(String(value))
        .replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)>/gi, ' ')
        .replace(/<[^>]+>/g, ' '),
    )
    .replace(/\s+/g, ' ')
    .replace(
      /(?:這篇文章|The post |Read more|Continue reading |本文來自|[（(]本文|這篇 |The article |原文連結|投稿請|文章來源|全文見|The story |文[／/].{1,15}編輯).{0,350}$/,
      '',
    )
    .replace(/\s+/g, ' ')
    .replace(/^[ |]+|[ |]+$/g, '')
    .trim()
}
const hash = (str: string) => createHash('sha256').update(str).digest('hex').slice(0, 14)

// Keep editorial mentions of retailers. Only strip clearly delimited storefront cards and footer text.
function trimPromotion(summary: string) {
  return summary
    .replace(
      /(?:^|\s)(?:京東|天貓|淘寶|拼多多|蘇寧)\s+[^。！？]{1,400}?(?:直達連結|直達鏈接|去購買|點此購買)/g,
      ' ',
    )
    .replace(/\s+(?:\[…\]\s*)?The post .+$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// DeepMind republishes some Google posts via redirects with earlier feed timestamps.
// Prefer the actual blog post when both feeds carry the same title.
export function normalizeReports(items: Article[]) {
  const originals = new Set(items.filter((a) => a.source === 'Google').map((a) => a.title))
  return items
    .filter((a) => !(a.source === 'Google DeepMind' && !a.summary && originals.has(a.title)))
    .map((a) => ({ ...a, summary: trimPromotion(a.summary) }))
}
function anthropic(html: string) {
  const entries = []
  for (const part of html.split('<time>').slice(1)) {
    const date = part.split('</time>')[0]
    const m = part.match(/href="(\/[^"]+)"><h[23][^>]*>([^<]+)<\/h[23]>(?:<\/a>)?(?:<p[^>]*>([^<]+))?/)
    if (m)
      entries.push({
        link: 'https://www.anthropic.com' + m[1],
        pubDate: date + ' 00:00:00 +0800',
        title: m[2],
        description: m[3],
      })
  }
  if (!entries.length) throw Error('Missing news list')
  return entries
}
export function parseFeed(xml: string, source: Source, now: number) {
  const isHtml = source.name === 'Anthropic'
  const doc = isHtml ? {} : parser.parse(xml)
  const entries = isHtml ? anthropic(xml) : doc.rss?.channel?.item || doc.feed?.entry
  if (!entries) throw Error('Empty feed')
  const rows: Article[] = []
  for (const entry of [entries].flat().slice(0, 100)) {
    const link = Array.isArray(entry.link)
      ? entry.link.find((v: any) => v['@_rel'] === 'alternate')
      : entry.link
    const address = he.decode(link?.['@_href'] || text(link))
    if (!/^https?:\/\//i.test(address) || !URL.canParse(address)) continue
    const url = new URL(address)
    for (const k of [...url.searchParams.keys()])
      if (/^utm_|^ref$|^fbclid$/.test(k)) url.searchParams.delete(k)
    url.hash = ''
    const stamp = text(entry.pubDate || entry.published || entry.updated).replace(
      /^(\d{4}-\d\d-\d\d)\s+([\d:]+)$/,
      '$1T$2+08:00',
    )
    const time = Date.parse(stamp)
    if (!time || time > now || time < now - 60 * DAY) continue
    let title = text(entry.title).slice(0, 230)
    if (source.release) {
      if (/alpha|beta|nightly|rc\d|pre.release|canary/i.test(title)) continue
      title =
        source.name +
        ' 釋出 ' +
        title
          .replace(/^rust-v/, 'v')
          .replace('Patch release ', '')
          .slice(0, 85)
    }
    let summary = text(entry.description || entry.summary || entry.content || entry['content:encoded']).slice(
      0,
      380,
    )
    if (source.cn) {
      title = toTw(title)
      summary = toTw(summary)
    }
    if (
      !title ||
      (source.filter && !topic.test(title)) ||
      /早報|早新聞|早知道|早安|早讀|早資訊|9點1氪|限時免費|求購|資情留言|同城寄送|年末 .*元|開賣優惠|媒體邀約/.test(
        title,
      )
    )
      continue
    summary = trimPromotion(summary.replace(/#歡迎關注.*$/, ''))
    if (summary.startsWith(title)) summary = summary.slice(title.length).trim()
    summary = summary.replace(/\s*(?:\[…\]|…?\.{3}|…|繼續閱讀.*|更多精彩內容.*|閱讀全文.*)$/, '').trim()
    if (summary.length > 220)
      summary = summary
        .slice(0, 220)
        .replace(/([。！？!?]|\.\s)[^。！？!?]{0,135}$/, '$1')
        .trim()
    if (source.name === 'Google Research' && summary.length < 35) summary = ''
    if (summary && !/[。！？.!?」]$/.test(summary)) summary += '…'
    if (summary === '…') summary = ''
    const canonical = source.name === 'OpenAI' ? url.href.replace('/zh-Hant/', '/') : url.href
    rows.push({
      id: hash(canonical),
      title,
      summary,
      time,
      source: source.name,
      official: !!source.official,
      url: url.href,
      dateOnly: isHtml || undefined,
    })
  }
  return rows
}
export function readDatabase(): Database {
  for (const file of ['.cache/news.json', 'data/seed.json']) {
    try {
      const db: Database = JSON.parse(readFileSync(file, 'utf8'))
      return { ...db, items: normalizeReports(db.items) }
    } catch {}
  }
  return { items: [], updated: 0, sources: [] }
}
export function mergeReport(old: Article | undefined, article: Article): Article {
  if (!old) return article
  if (article.source === 'OpenAI') {
    const localized = article.url.includes('/zh-Hant/')
    const other = old.url.includes('/zh-Hant/')
    if (localized !== other) {
      const cn = localized ? article : old
      const { title, summary, url } = localized ? old : article
      return { ...cn, original: { title, summary, url } }
    }
    if (localized && old.original) return { ...article, original: old.original }
  }
  return !article.summary && old.summary ? old : article
}
export function frequency(src: Source) {
  if (src.release) return 15
  if (src.official) return 10
  return /IT之家|cnBeta|unwire|科技新報|iThome|流動日報|The Decoder|The Verge|科技報橘|INSIDE|愛范兒|電腦王阿達/.test(
    src.name,
  )
    ? 2
    : 5
}
const validators = new Map<string, Record<string, string>>()
export async function collect(old: Database, force = true): Promise<Database> {
  const now = Date.now()
  const items = new Map(old.items.filter((a) => now - a.time < 60 * DAY).map((a) => [a.id, a]))
  let successful = 0
  const status = await Promise.all(
    sources.map(async (src): Promise<FeedStatus> => {
      const { name, url, official } = src
      const interval = frequency(src)
      const previous = old.sources.find((s) => s.url === url)
      if (!force && previous?.time && now - previous.time < interval * 60000 - 1000) return previous
      const checked = { name, url, official, interval }
      try {
        const r = await fetch(url, {
          signal: AbortSignal.timeout(13000),
          headers: {
            ...validators.get(url),
            'User-Agent': 'PulseAI/1.0 RSS Reader',
            accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
          },
        })
        if (r.status === 304 && previous) {
          successful++
          return { ...previous, ...checked, time: now, success: true }
        }
        if (!r.ok || !r.body) throw Error('HTTP ' + r.status)
        let xml = ''
        const decoder = new TextDecoder()
        for await (const chunk of r.body) {
          xml += decoder.decode(chunk, { stream: true })
          if (xml.length > 4_000_000) throw Error('Feed too large')
        }
        const rows = parseFeed(xml + decoder.decode(), src, now)
        const cond: Record<string, string> = {}
        if (r.headers.has('etag')) cond['If-None-Match'] = r.headers.get('etag')!
        if (r.headers.has('last-modified')) cond['If-Modified-Since'] = r.headers.get('last-modified')!
        validators.set(url, cond)
        for (const row of rows) items.set(row.id, mergeReport(items.get(row.id), row))
        successful++
        return { ...checked, count: rows.length, success: true, time: now }
      } catch (e) {
        console.warn(name, String(e))
        return { ...checked, count: 0, success: false, time: previous?.time }
      }
    }),
  )
  const fresh = successful > 0 && items.size > 0
  const data = {
    items: fresh
      ? normalizeReports([...items.values()])
          .sort((a, b) => b.time - a.time || a.id.localeCompare(b.id))
          .slice(0, 5000)
      : old.items,
    updated: fresh ? Date.now() : old.updated,
    sources: status,
  }
  mkdirSync('.cache', { recursive: true })
  const file = '.cache/news-' + process.pid + '.tmp'
  writeFileSync(file, JSON.stringify(data))
  renameSync(file, '.cache/news.json')
  return data
}
