export type Article = {
  id: string
  source: string
  official: boolean
  title: string
  summary: string
  url: string
  time: number
  original?: { title: string; summary: string; url: string }
  dateOnly?: boolean
}
export type Edition = {
  title: string
  summary: string
  why?: string
  short?: string
  tag?: string
  featured?: number
  category?: string
  facts?: [string, string][]
  references?: [string, string][]
}
export type Story = Article &
  Edition & {
    links: Article[]
    tags: string[]
    category: string
    heat: number
    curated: boolean
  }
export type FeedStatus = {
  name: string
  url: string
  count: number
  success: boolean
  time?: number
  interval?: number
  official?: boolean
}
export type Database = { items: Article[]; sources: FeedStatus[]; updated: number }
export type Data = Omit<Database, 'items'> & { stories: Story[] }
export const categories = ['模型發布', '產品應用', '開源專案', '研究論文', '產業動態', '實用教學']
export const timeZone = 'Asia/Shanghai'
export const zoneLabel = '北京時間'
const localDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const localTime = new Intl.DateTimeFormat('zh-Hant', {
  timeZone,
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})
export const day = (t: number) => localDate.format(t)
export const clock = (t: number) => localTime.format(t)
export const dateLabel = (d: string) => Number(d.slice(5, 7)) + ' 月 ' + Number(d.slice(8)) + ' 日'
export const weekday = (d: string) => '星期' + '日一二三四五六'[new Date(d + 'T00:00:00Z').getUTCDay()]
export const DAY = 86400_000
