import he from 'he'
import type { Story } from '../src/types'
export function rss(stories: Story[], base: string) {
  const esc = he.escape
  const rows = stories
    .filter((s) => s.curated)
    .slice(0, 60)
    .map(
      (s) =>
        '<item><title>' +
        esc(s.title) +
        '</title><link>' +
        esc(base + '/?story=' + s.id) +
        '</link><guid isPermaLink="false">' +
        s.id +
        '</guid><description>' +
        esc(s.summary) +
        '</description><pubDate>' +
        new Date(s.time).toUTCString() +
        '</pubDate></item>',
    )
  return (
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>PulseAI · AI 熱點</title><link>' +
    esc(base) +
    '</link><description>每日 AI 事件與來源</description>' +
    rows.join('') +
    '</channel></rss>'
  )
}
