import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  X,
  ArrowUpRight,
  ArrowRight,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lightbulb,
  Link2,
  Download,
  Upload,
  ArrowDownUp,
} from 'lucide-react'
import { useApp, sourceCount, matches, relevance, routeUrl, zh } from './state'
import { day, clock, DAY, zoneLabel } from './types'
import { base } from './site'
import { Actions, Badge } from './Feed'
import { Brand } from './brand'

function Dialog({ children, title, kind = '' }: { children: ReactNode; title: string; kind?: string }) {
  const { close } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    d.querySelector<HTMLInputElement>('input[type=search]')?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={kind}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-wrap">
        <div className="dialog-top">
          <h2>{title}</h2>
          <button className="icon" aria-label="關閉" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function SearchPanel() {
  const { stories, allTags, search, open, route, historyList, setHistoryList } = useApp()
  const [q, setQ] = useState(route.q || '')
  const rows = q.trim()
    ? stories
        .filter((s) => matches(s, q))
        .sort((a, b) => relevance(b, q) - relevance(a, q) || b.time - a.time)
    : []
  return (
    <Dialog title="搜尋動態" kind="search-panel">
      <form
        className="searchbox"
        onSubmit={(e) => {
          e.preventDefault()
          search(q)
        }}
      >
        <Search size={20} />
        <input
          autoFocus
          type="search"
          maxLength={100}
          value={q}
          placeholder="搜尋標題、摘要、主題或來源"
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit" className="primary" disabled={!q.trim()}>
          搜尋
        </button>
      </form>
      {q.trim() ? (
        <>
          <div className="row">
            <small>
              {rows.length} 個事件 · {rows.reduce((n, s) => n + s.links.length, 0)} 篇報導
            </small>
            {rows.length > 0 && (
              <button className="text-btn" onClick={() => search(q)}>
                全部結果 <ArrowRight size={14} />
              </button>
            )}
          </div>
          {rows.slice(0, 6).map((s) => (
            <button key={s.id} className="result" onClick={() => open(s)}>
              <Brand tag={s.tags[0]} />
              <span>
                {s.title}
                <small>
                  {s.source} · {day(s.time)}
                </small>
              </span>
            </button>
          ))}
          {!rows.length && <p>換個關鍵字試試，或搜尋下方的熱門主題。</p>}
        </>
      ) : (
        historyList.length > 0 && (
          <>
            <div className="row">
              <h4>最近搜尋</h4>
              <button className="subtle" onClick={() => setHistoryList([])}>
                清除記錄
              </button>
            </div>
            <div className="chips">
              {historyList.map((t) => (
                <button key={t} onClick={() => search(t)}>
                  <Clock size={14} />
                  {t}
                </button>
              ))}
            </div>
          </>
        )
      )}
      {rows.length === 0 && (
        <>
          <h4>熱門主題</h4>
          <div className="chips">
            {allTags.slice(0, 8).map((t) => (
              <button key={t} onClick={() => search(t)}>
                <Brand tag={t} size={16} />
                {t}
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  )
}
function Calendar() {
  const { route, days, filter } = useApp()
  const active = route.date || days[0]
  const [m, setM] = useState(active.slice(0, 7))
  const first = new Date(m + '-01T00:00:00Z')
  const prev = day(+first - DAY).slice(0, 7)
  const next = day(+first + 32 * DAY).slice(0, 7)
  const cells = Array.from({ length: 42 }, (_, i) => day(+first + DAY * (i - first.getUTCDay()))).filter(
    (d, i) => i < 35 || d.slice(0, 7) === m,
  )
  return (
    <Dialog title="選擇日期" kind="small">
      <div className="month">
        <button
          aria-label="上個月"
          disabled={prev < days.at(-1)!.slice(0, 7)}
          className="icon"
          onClick={() => setM(prev)}
        >
          <ChevronLeft />
        </button>
        <strong>
          {m.slice(0, 4)} 年 {Number(m.slice(5))} 月
        </strong>
        <button
          className="icon"
          disabled={next > days[0].slice(0, 7)}
          aria-label="下個月"
          onClick={() => setM(next)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="calendar">
        {[...'日一二三四五六'].map((v) => (
          <small key={v}>{v}</small>
        ))}
        {cells.map((d) =>
          d.slice(0, 7) === m ? (
            <button
              key={d}
              aria-label={d}
              disabled={!days.includes(d)}
              className={active === d ? 'active' : ''}
              onClick={() => filter({ date: d })}
            >
              {Number(d.slice(8))}
            </button>
          ) : (
            <span key={d} />
          ),
        )}
      </div>
      <div className="row">
        <button className="text-btn" onClick={() => filter({ date: undefined })}>
          {route.page === 'daily' ? '最新一期' : '全部日期'}
        </button>
        <small>{zoneLabel} UTC+8</small>
      </div>
    </Dialog>
  )
}
function Switch({
  value,
  set,
  children,
}: {
  value: boolean
  set: (v: boolean) => void
  children: ReactNode
}) {
  return (
    <button role="switch" aria-checked={value} className="switch" onClick={() => set(!value)}>
      {children}
      <span />
    </button>
  )
}
function Filter() {
  const { route, filter, data } = useApp()
  const [hot, setHot] = useState(!!route.sort),
    [unread, setUnread] = useState(!!route.unread),
    [official, setOfficial] = useState(!!route.official),
    [lang, setLang] = useState(!!route.lang)
  const [source, setSource] = useState(route.source || '')
  const apply = (reset = false) =>
    filter({
      sort: !reset && hot ? 'hot' : undefined,
      unread: !reset && unread ? '1' : undefined,
      official: !reset && official ? '1' : undefined,
      lang: !reset && lang ? 'zh' : undefined,
      source: !reset && source ? source : undefined,
    })
  return (
    <Dialog title="篩選動態" kind="small">
      <h4>排序</h4>
      <div className="seg">
        <button className={hot ? '' : 'active'} onClick={() => setHot(false)}>
          {route.page === 'saved' ? '最近收藏' : '最新優先'}
        </button>
        <button className={hot ? 'active' : ''} onClick={() => setHot(true)}>
          熱度優先
        </button>
      </div>
      <Switch value={unread} set={setUnread}>
        只看未讀
      </Switch>
      <Switch value={official} set={setOfficial}>
        只看官方來源
      </Switch>
      <Switch value={lang} set={setLang}>
        只看中文標題
      </Switch>
      <label className="row">
        指定來源
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">全部來源</option>
          {[...new Set(data.sources.filter((s) => !official || s.official).map((s) => s.name))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <div className="row bottom">
        <button className="subtle" onClick={() => apply(true)}>
          重設篩選
        </button>
        <button className="primary" onClick={() => apply()}>
          套用篩選
        </button>
      </div>
    </Dialog>
  )
}
function Settings() {
  const {
    dark,
    setDark,
    large,
    setLarge,
    compact,
    setCompact,
    go,
    copy,
    saved,
    followed,
    setSaved,
    setFollowed,
    stories,
    toast,
  } = useApp()
  const file = useRef<HTMLInputElement>(null)
  function backup() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ saved: saved.map((s) => s.id), followed })], { type: 'application/json' }),
    )
    a.download = 'pulse-' + day(Date.now()) + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function restore(f: File) {
    try {
      if (f.size > 150000) throw Error()
      const b = JSON.parse(await f.text())
      if (!Array.isArray(b.followed) || !Array.isArray(b.saved)) throw Error()
      const restored = stories.filter((s) => b.saved.includes(s.id) && !saved.some((v) => v.id === s.id))
      const topics = b.followed.filter(
        (s: unknown) => typeof s === 'string' && stories.some((a) => a.tags.includes(s)),
      )
      setSaved([...saved, ...restored])
      setFollowed([...new Set<string>([...followed, ...topics])])
      toast('已合併追蹤，新增 ' + restored.length + ' 則可用的收藏')
    } catch {
      toast('無法辨識備份檔案')
    }
  }
  return (
    <Dialog title="閱讀設定" kind="small">
      <Switch value={dark} set={setDark}>
        深色模式
      </Switch>
      <Switch value={large} set={setLarge}>
        加大文章字體
      </Switch>
      <Switch value={compact} set={setCompact}>
        精簡列表，只顯示標題
      </Switch>
      <h4>收藏與追蹤</h4>
      <p>資料保存在這個瀏覽器。備份記錄文章編號，可從現有新聞庫還原。</p>
      <div className="row">
        <button className="text-btn" onClick={backup}>
          <Download size={15} />
          匯出備份
        </button>
        <button className="text-btn" onClick={() => file.current?.click()}>
          <Upload size={15} />
          合併備份
        </button>
        <input
          ref={file}
          type="file"
          accept=".json"
          hidden
          onChange={(e) => {
            if (e.target.files?.[0]) void restore(e.target.files[0])
            e.target.value = ''
          }}
        />
      </div>
      <div className="row bottom">
        <button className="subtle" onClick={() => go('sources')}>
          資料來源與更新狀態
        </button>
        <button className="text-btn" onClick={() => copy(location.origin + base + 'rss.xml')}>
          複製 RSS 連結
        </button>
      </div>
    </Dialog>
  )
}
function Detail() {
  const { current: s, go, open, stories } = useApp()
  const [reverse, setReverse] = useState(false)
  const [original, showOriginal] = useState(false)
  const [only, showOnly] = useState(false)
  if (!s)
    return (
      <Dialog title="找不到這則動態">
        <p>這則新聞可能已超出資料保存期限。</p>
        <button className="primary" onClick={() => go('home')}>
          回到今日熱點
        </button>
      </Dialog>
    )
  const primary = s.links.find((a) => a.url === s.url)!
  const originalText = primary.original || primary
  const links = only ? s.links.filter((a) => a.official) : s.links
  const related = stories
    .filter((a) => a.id !== s.id && a.tags.some((t) => s.tags.includes(t)) && zh(a))
    .slice(0, 3)
  return (
    <Dialog title="事件詳情" kind="detail">
      <div className="meta">
        <Brand tag={s.tags[0]} />
        <b>{s.source}</b>
        <Badge story={s} />
        <Actions story={s} />
      </div>
      {(s.title !== originalText.title || s.summary !== originalText.summary) && (
        <div className="seg bilingual">
          <button className={!original ? 'active' : ''} onClick={() => showOriginal(false)}>
            重點整理
          </button>
          <button className={original ? 'active' : ''} onClick={() => showOriginal(true)}>
            {/[\u3400-\u9fff]/.test(originalText.title) ? '來源摘錄' : '英文原摘'}
          </button>
        </div>
      )}
      <h1>{original ? originalText.title : s.title}</h1>
      <div className="facts">
        {day(s.time)} {!s.links[0].dateOnly && clock(s.time)} 最新報導 · {sourceCount(s)} 個來源
        {s.heat > 0 ? ' · 熱度 ' + s.heat : ''}
      </div>
      {original ? (
        <p className="lead">{originalText.summary || '來源只提供標題，請開啟原文閱讀。'}</p>
      ) : (
        s.summary && <p className="lead">{s.summary}</p>
      )}
      {!original && s.facts && (
        <div className="fact-box">
          <h4>重點速查</h4>
          {s.facts.map(([key, value]) => (
            <div key={key}>
              <b>{key}</b>
              <span>{value}</span>
            </div>
          ))}
          <div className="refs">
            {s.references?.map(([label, url]) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                {label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      )}
      {!original && s.why && (
        <div className="why">
          <h4>
            <Lightbulb size={17} />
            值得關注
          </h4>
          <p>{s.why}</p>
        </div>
      )}
      <div className="chips">
        {s.tags.map((t) => (
          <button key={t} onClick={() => go('topics', { tag: t })}>
            # {t}
          </button>
        ))}
      </div>
      <a
        className="primary full"
        href={original ? originalText.url : s.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        閱讀{original && primary.original ? '英文' : s.official ? '官方' : ''}原文 <ArrowUpRight size={17} />
      </a>
      <div className="row">
        <h4>報導時間軸 · {links.length}</h4>
        {s.links.length > 1 && (
          <button className="subtle" onClick={() => setReverse(!reverse)}>
            <ArrowDownUp size={14} />
            {reverse ? '最早優先' : '最新優先'}
          </button>
        )}
      </div>
      {s.official && s.links.length > 1 && (
        <div className="seg bilingual">
          <button className={!only ? 'active' : ''} onClick={() => showOnly(false)}>
            全部報導
          </button>
          <button className={only ? 'active' : ''} onClick={() => showOnly(true)}>
            一手來源
          </button>
        </div>
      )}
      <div className="timeline">
        {(reverse ? [...links].reverse() : links).map((a) => (
          <a target="_blank" rel="noopener noreferrer" key={a.id} href={a.url}>
            <small>
              {a.source} {a.official ? ' · 官方' : ''} · {day(a.time)} {!a.dateOnly && clock(a.time)}
            </small>
            {a.title} <ArrowUpRight size={14} />
          </a>
        ))}
      </div>
      {related.length > 0 && (
        <>
          <h4>延伸閱讀</h4>
          {related.map((a) => (
            <button className="result" key={a.id} onClick={() => open(a)}>
              {a.title}
              <ChevronRight size={15} />
            </button>
          ))}
        </>
      )}
    </Dialog>
  )
}
export function Overlays() {
  const { modal, route, share, copy, go } = useApp()
  if (modal === 'search') return <SearchPanel />
  if (modal === 'filter') return <Filter />
  if (modal === 'calendar') return <Calendar />
  if (modal === 'settings') return <Settings />
  if (modal === 'ranking')
    return (
      <Dialog title="熱度怎麼算？" kind="small">
        <p>
          過去 48 小時內，每家媒體的最新報導計 100 分，官方來源為 135 分。每經過 24
          小時權重減半，總和四捨五入。Google 旗下官方部落格合計一次。
        </p>
        <p>
          近 7 天榜則依事件的不同來源數排序，同分時較新的優先。熱度只反映報導情況，不代表正確性或閱讀人數。
        </p>
        <button className="text-btn" onClick={() => go('sources')}>
          查看資料來源 <ArrowRight size={15} />
        </button>
      </Dialog>
    )
  if (modal === 'share' && share) {
    const link = location.origin + routeUrl({ page: 'home', story: share.id })
    return (
      <Dialog title="分享這則動態" kind="small">
        <h3>{share.title}</h3>
        <input className="share-link" value={link} readOnly onClick={(e) => e.currentTarget.select()} />
        <button className="primary full" onClick={() => copy(link)}>
          <Link2 size={16} />
          複製事件連結
        </button>
        <div className="row">
          <button className="text-btn" onClick={() => copy(share.url)}>
            複製原文網址
          </button>
          <button
            className="text-btn"
            onClick={() => copy([share.title, share.summary, share.url].join('\n'))}
          >
            複製摘要與原文
          </button>
        </div>
      </Dialog>
    )
  }
  if (route.story) return <Detail key={route.story} />
  return null
}
