import { DAY, day, type Story } from './types'
export const byHeat = (a: Story, b: Story) => b.heat - a.heat || b.time - a.time
export const sourceCount = (s: Story) => new Set(s.links.map((a) => a.source)).size
export const zh = (s: Story) => /[\u3400-\u9fff]/.test(s.title)
const priority = (a: Story, b: Story) =>
  Number(b.curated) - Number(a.curated) ||
  sourceCount(b) - sourceCount(a) ||
  Number(zh(b)) - Number(zh(a)) ||
  b.time - a.time

export function dailyHeadlines(stories: Story[]) {
  const top = new Map<string, Story>()
  for (const story of stories) {
    const date = day(story.time)
    const first = top.get(date)
    if (!first || priority(story, first) < 0) top.set(date, story)
  }
  return top
}

export function digest(stories: Story[], date: string, period = 'day') {
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date))) return []
  const from = day(Date.parse(date) - DAY * 6)
  return stories
    .filter((s) =>
      period === 'week'
        ? day(s.time) >= from && day(s.time) <= date
        : period === 'month'
          ? day(s.time).slice(0, 7) === date.slice(0, 7)
          : day(s.time) === date,
    )
    .sort(priority)
    .slice(0, period === 'month' ? 20 : 10)
}

// Select at read time. A fixed story or image choice cannot keep an older report on the front page.
export function spotlight(stories: Story[], now: number) {
  const score = (s: Story) =>
    s.heat * (s.official ? 1.55 : 1) * (s.category === '模型發布' ? 1.16 : 1) * (zh(s) ? 1.2 : 1)
  const picks = stories
    .filter((s) => s.time <= now && now - s.time < DAY)
    .sort((a, b) => score(b) - score(a) || b.time - a.time)
  return { fresh: !!picks.length, list: (picks.length ? picks : stories).slice(0, 3) }
}
