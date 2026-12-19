import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import { day, clock, zoneLabel, type Story, type Data } from './types'
import { byHeat } from './editions'
import { base, hosted } from './site'

export const pages = {
  home: '今日熱點',
  live: '即時動態',
  hot: '熱點排行',
  daily: 'AI 日報',
  topics: '主題探索',
  saved: '我的收藏',
  search: '搜尋結果',
  following: '我的追蹤',
  sources: '資料來源',
}
export type Page = keyof typeof pages
type Filter = {
  scope?: string
  view?: string
  cat?: string
  date?: string
  q?: string
  tag?: string
  sort?: string
  unread?: string
  official?: string
  period?: string
  source?: string
  lang?: string
}
type Route = Filter & { page: Page; story?: string }
export type Modal = 'settings' | 'calendar' | 'filter' | 'search' | 'share' | 'ranking' | 'more' | null
export { sourceCount, byHeat, zh } from './editions'
export const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s.·_‐‑–—-]+/g, '')
function searchText(s: Story) {
  return [
    s.title,
    s.summary,
    s.category,
    ...s.tags,
    s.why,
    ...(s.facts || []).flat(),
    ...(s.references || []).map((r) => r[0]),
    ...s.links.flatMap((a) => [a.source, a.title, a.summary, a.original?.title, a.original?.summary]),
  ].join('|')
}
export function matches(s: Story, q: string) {
  const hay = normalize(searchText(s))
  return q
    .trim()
    .split(/\s+/)
    .every((v) => hay.includes(normalize(v)))
}
export function relevance(s: Story, q: string) {
  const term = normalize(q)
  return (
    (normalize(s.title).includes(term) ? 40 : 0) +
    (s.tags.some((t) => normalize(t) === term) ? 12 : 0) +
    (s.official ? 5 : 0) +
    (s.links.length > 1 ? 4 : 0)
  )
}
export function local<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem('pulse.' + key) ?? 'null') ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('pulse.' + key, JSON.stringify(v))
    } catch {}
  }, [key, v])
  return [v, set] as const
}
export function routeUrl(route: Route) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(route))
    if (value && !(key === 'page' && value === 'home')) params.set(key, value)
  return params.size ? base + '?' + params : base
}
function currentRoute(): Route {
  const values = Object.fromEntries(new URLSearchParams(location.search))
  if (values.date && !/^\d{4}-\d\d-\d\d$/.test(values.date)) delete values.date
  return { ...values, page: Object.hasOwn(pages, values.page) ? (values.page as Page) : 'home' }
}
function useStore() {
  const [route, setRoute] = useState<Route>(currentRoute)
  const [data, setData] = useState<Data>({ stories: [], sources: [], updated: 0 })
  const [status, setStatus] = useState<'load' | 'ok' | 'refresh' | 'error'>('load')
  const [dark, setDark] = local('dark', false)
  const [compact, setCompact] = local('compact', false)
  const [large, setLarge] = local('large', false)
  const [saved, setSaved] = local<Story[]>('saved', [])
  const [followed, setFollowed] = local<string[]>('following', [])
  const [read, setRead] = local<string[]>('seen', [])
  const [historyList, setHistoryList] = local<string[]>('queries', [])
  const [modal, setModal] = useState<Modal>(null)
  const [share, setShare] = useState<Story>()
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(Date.now())
  const timer = useRef<number>(0)
  const version = useRef(0)
  const newest = useRef(0)
  const [connected, setConnected] = useState(false)
  const stories = data.stories
  const days = [...new Set([day(now), ...stories.map((s) => day(s.time))])]
  const ranked = stories.filter((s) => s.heat > 0).sort(byHeat)
  const tags = new Map<string, number>()
  for (const s of stories) for (const t of s.tags) tags.set(t, (tags.get(t) || 0) + 1)
  const allTags = [...tags.keys()].sort((a, b) => tags.get(b)! - tags.get(a)!)
  const current = route.story
    ? stories.find((s) => s.id === route.story) || saved.find((s) => s.id === route.story)
    : undefined
  const toast = (msg: string) => {
    setMessage(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 2600)
  }
  async function load(refresh = false) {
    try {
      if (refresh) setStatus('refresh')
      const r = await fetch(hosted ? base + 'api/news.json' : '/api/news' + (refresh ? '?refresh=1' : ''), {
        cache: 'no-store',
        signal: AbortSignal.timeout(22000),
      })
      if (!r.ok) throw Error()
      const next: Data = await r.json()
      if (!next.stories?.length) throw Error()
      if (next.updated < version.current) return
      if (version.current && next.updated > version.current && next.stories[0].time > newest.current)
        toast('有新的 AI 動態，已更新')
      version.current = next.updated
      newest.current = next.stories[0].time
      setData(next)
      setStatus('ok')
      setNow(Date.now())
      if (refresh)
        toast(
          next.sources.every((s) => !s.success)
            ? '來源暫時無法連線，顯示上次快取'
            : '已同步至' + zoneLabel + ' ' + clock(next.updated),
        )
    } catch {
      setStatus('error')
      if (refresh) toast('更新失敗，請稍後再試')
    }
  }
  useEffect(() => {
    void load()
    const events = hosted ? null : new EventSource('/api/events')
    if (events) {
      events.onopen = () => setConnected(true)
      events.onerror = () => setConnected(false)
      events.onmessage = (e) => {
        if (version.current && Number(e.data) > version.current) void load()
      }
    } else setConnected(true)
    const resume = () => {
      if (!document.hidden) {
        setNow(Date.now())
        void load()
      }
    }
    document.addEventListener('visibilitychange', resume)
    const poll = window.setInterval(
      () => {
        if (!events || events.readyState !== EventSource.OPEN || Date.now() - version.current > 180000)
          resume()
      },
      hosted ? 120000 : 60000,
    )
    const minute = window.setInterval(() => setNow(Date.now()), 60000)
    const pop = () => {
      setRoute(currentRoute())
      setModal(null)
    }
    window.addEventListener('popstate', pop)
    const key = (e: KeyboardEvent) => {
      if (
        (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')) ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault()
        setModal('search')
      }
    }
    window.addEventListener('keydown', key)
    return () => {
      events?.close()
      document.removeEventListener('visibilitychange', resume)
      clearInterval(poll)
      clearInterval(minute)
      window.removeEventListener('popstate', pop)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  useEffect(() => {
    document.title = (current?.title || route.tag || pages[route.page]) + ' · PulseAI'
    if (current) setRead((r) => [current.id, ...r.filter((id) => id !== current.id)].slice(0, 2000))
  }, [route.page, route.tag, current?.id])
  const go = (page: Page, opts: Filter = {}, keep = false) => {
    const dest = { page, ...opts }
    if (location.pathname + location.search !== routeUrl(dest)) history.pushState({}, '', routeUrl(dest))
    setRoute(dest)
    setModal(null)
    if (!keep) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const filter = (opts: Filter, keep = true) => {
    const { page, story: _, ...prev } = route
    go(page, { ...prev, ...opts }, keep)
  }
  const open = (s: Story) => {
    const dest = { ...route, story: s.id }
    if (route.story) history.replaceState(history.state, '', routeUrl(dest))
    else history.pushState({ detail: true }, '', routeUrl(dest))
    setRoute(dest)
    setModal(null)
  }
  const close = () => {
    if (modal) {
      setModal(null)
      return
    }
    if (route.story) {
      if (history.state?.detail) history.back()
      else {
        const r = { ...route, story: undefined }
        history.replaceState({}, '', routeUrl(r))
        setRoute(r)
      }
    }
  }
  function toggleSave(s: Story) {
    const existed = saved.some((a) => a.id === s.id)
    const next = existed ? saved.filter((a) => a.id !== s.id) : [s, ...saved]
    try {
      localStorage.setItem('pulse.saved', JSON.stringify(next))
      setSaved(next)
      toast(existed ? '已移除收藏' : '已加入我的收藏')
    } catch {
      toast('瀏覽器儲存空間不足，未能儲存')
    }
  }
  function follow(tag: string) {
    const existed = followed.includes(tag)
    setFollowed(existed ? followed.filter((t) => t !== tag) : [tag, ...followed])
    toast(existed ? '已取消追蹤 ' + tag : '已追蹤 ' + tag + '，可在「主題探索」查看')
  }
  function search(text: string) {
    const q = text.trim()
    if (!q) return
    setHistoryList([q, ...historyList.filter((s) => s !== q)].slice(0, 6))
    go('search', { q })
  }
  function shareStory(s: Story) {
    setShare(s)
    setModal('share')
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast('已複製到剪貼簿')
    } catch {
      toast('無法自動複製，請手動選取文字')
    }
  }
  return {
    connected,
    route,
    modal,
    setModal,
    stories,
    days,
    ranked,
    current,
    go,
    filter,
    open,
    close,
    follow,
    toggleSave,
    followed,
    saved,
    read,
    data,
    status,
    load,
    allTags,
    tags,
    toast,
    message,
    now,
    dark,
    setDark,
    large,
    setLarge,
    compact,
    setCompact,
    historyList,
    setHistoryList,
    search,
    share,
    shareStory,
    copy,
    setSaved,
    setFollowed,
  }
}
type Store = ReturnType<typeof useStore>
const Context = createContext<Store>(null!)
export function Provider({ children }: { children: ReactNode }) {
  const store = useStore()
  return (
    <Context.Provider value={store}>
      <div className={store.large ? 'large' : ''}>{children}</div>
    </Context.Provider>
  )
}
export const useApp = () => useContext(Context)
