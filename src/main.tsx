import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Moon,
  Sun,
  Settings,
  Search,
  Bookmark,
  Radio,
  House,
  Newspaper,
  Compass,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  RefreshCw,
  Check,
  ArrowUpRight,
} from 'lucide-react'
import '@fontsource-variable/noto-sans-tc/index.css'
import './style.css'
import './reader.css'
import './mobile.css'
import './live.css'
import './compact.css'
import { useApp, Provider, pages } from './state'
import { clock, day, zoneLabel } from './types'
import { base, hosted } from './site'
import { Headlines, Ranking, Side, Follow } from './Discover'
import { Feed } from './Feed'
import { Brand } from './brand'
import { Overlays } from './Overlays'

function Header() {
  const { route, go, setModal, dark, setDark, saved } = useApp()
  const nav = [
    ['home', House],
    ['live', Radio],
    ['daily', Newspaper],
    ['topics', Compass],
    ['saved', Bookmark],
  ] as const
  return (
    <header>
      <div className="container bar">
        <button className="wordmark" aria-label="PulseAI 首頁" onClick={() => go('home')}>
          <img src={base + 'mark.svg'} alt="" />
          Pulse<b>AI</b>
        </button>
        <nav>
          {nav.map(([key, Icon]) => (
            <button
              key={key}
              className={
                key === route.page ||
                (key === 'topics' && route.page === 'following') ||
                (key === 'home' && route.page === 'hot')
                  ? 'active'
                  : ''
              }
              onClick={() => go(key)}
            >
              <Icon />
              <span>{pages[key]}</span>
              {key === 'saved' && !!saved.length && <i />}
            </button>
          ))}
        </nav>
        <div className="utilities">
          <button className="search" aria-label="搜尋" onClick={() => setModal('search')}>
            <Search size={18} />
            <span>搜尋 AI 動態</span>
            <kbd>/</kbd>
          </button>
          <span className="vline" />
          <button
            className="icon"
            title={dark ? '切換淺色模式' : '切換深色模式'}
            aria-label={dark ? '切換淺色模式' : '切換深色模式'}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="icon"
            title="閱讀設定"
            aria-label="閱讀設定"
            onClick={() => setModal('settings')}
          >
            <Settings />
          </button>
        </div>
      </div>
    </header>
  )
}
function Topics() {
  const { allTags, followed, tags, go, stories } = useApp()
  return (
    <section className="directory">
      <div className="row">
        <h1>主題探索</h1>
        <button className="text-btn" onClick={() => go('following')}>
          我的追蹤 ({followed.length})<ArrowRight size={16} />
        </button>
      </div>
      <div className="topic-grid">
        {allTags.map((tag) => (
          <div key={tag} className="panel">
            <div className="row">
              <button onClick={() => go('topics', { tag })}>
                <Brand tag={tag} size={26} />
                <b>{tag}</b>
              </button>
              <Follow tag={tag} />
            </div>
            <button className="topic-story" onClick={() => go('topics', { tag })}>
              {stories.find((s) => s.tags.includes(tag))?.title}
            </button>
            <button className="text-btn" onClick={() => go('topics', { tag })}>
              {tags.get(tag)} 則動態
              <ChevronRight size={15} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
function Sources() {
  const { data, go, load, status } = useApp()
  return (
    <section className="directory">
      <div className="row">
        <h1>資料來源</h1>
        <button className="text-btn" disabled={status === 'refresh'} onClick={() => load(true)}>
          <RefreshCw size={15} />
          檢查更新
        </button>
      </div>
      <div className="panel about">
        <h3>
          {data.sources.filter((s) => s.success).length} / {data.sources.length} 條來源連線成功
        </h3>
        <p>
          上次同步於 {day(data.updated)} {clock(data.updated)}（{zoneLabel}
          ）。
          {hosted
            ? 'GitHub Actions 每 10 分鐘排程抓取，排隊或發布可能延遲。頁面每 2 分鐘檢查新版。'
            : '快訊每 2 分鐘、一般媒體約 5 至 6 分鐘、官方部落格 10 分鐘、軟體發版約 15 至 16 分鐘檢查一次。新資料會推送到開啟中的頁面。'}
          保留最近 60 天、最多 5,000 篇報導。連線失敗會沿用已收錄的資料。
        </p>
        <p>
          最新動態依報導時間排序。開啟「只看精選」後收錄編輯整理、官方發布、有多家報導的事件，以及特定媒體中帶有主題與摘要的資訊。即時動態則包含所有收錄內容。中文內容以繁中顯示，部分外文保留原標題。摘要來自編輯整理或來源節錄，詳情請參閱原文。
        </p>
        <p>
          事件按標題相似度與編輯對照表合併，列表時間採最新一篇報導。部分來源只提供日期。日報優先收錄精選、來源較多的事件。
        </p>
        <a className="text-btn" href={base + 'rss.xml'} target="_blank">
          RSS 訂閱 <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="panel sources-table">
        {data.sources.map((s) => (
          <div className="row" key={s.url}>
            <button onClick={() => go('live', { source: s.name })}>
              {s.name} <ChevronRight size={14} />
            </button>
            <small title={s.url}>
              {s.time ? clock(s.time) + ' · ' : ''}
              {s.success ? '已連線 · ' + s.count + ' 篇' : '同步失敗'}
            </small>
            <a className="subtle" target="_blank" rel="noopener noreferrer" href={s.url}>
              來源 <ArrowUpRight size={15} />
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}
function App() {
  const { route, stories, status, message, load, now, data, go } = useApp()
  const [up, setUp] = useState(false)
  useEffect(() => {
    const onScroll = () => setUp(window.scrollY > 550)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    const toast = document.querySelector<HTMLElement>('.toast')
    if (message && toast && !toast.matches(':popover-open')) toast.showPopover?.()
    if (!message) toast?.hidePopover?.()
  }, [message])
  const noData = stories.length === 0
  return (
    <>
      <Header />
      <main className="container">
        {noData ? (
          status === 'error' ? (
            <div className="empty panel">
              連線失敗，請檢查本機服務。
              <button className="primary" onClick={() => load(true)}>
                重試
              </button>
            </div>
          ) : (
            <div className="loading" role="status">
              <RefreshCw className="spin" />
              整理動態中…
            </div>
          )
        ) : (
          <>
            {(status === 'error' || now - data.updated > 5 * 60000) && (
              <button className="notice" onClick={() => go('sources')}>
                目前顯示 {day(data.updated)} {clock(data.updated)} 的快取 · 查看來源狀態
              </button>
            )}
            {route.page === 'home' && (
              <div className="layout top">
                <Headlines />
                <Ranking />
              </div>
            )}
            <div className="layout main-layout">
              {route.page === 'topics' && !route.tag ? (
                <Topics />
              ) : route.page === 'sources' ? (
                <Sources />
              ) : (
                <Feed />
              )}
              <Side />
            </div>
            <Overlays />
          </>
        )}
      </main>
      {up && (
        <button
          className="to-top icon"
          aria-label="回到頂端"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp />
        </button>
      )}
      <div className="toast" role="status" popover="manual">
        <Check size={17} />
        {message}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <Provider>
    <App />
  </Provider>,
)
