import { useEffect, useState } from 'react'
import {
  Bookmark,
  Share2,
  ArrowUpRight,
  CalendarDays,
  SlidersHorizontal,
  RefreshCw,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  ArrowRight,
  X,
  Newspaper,
  Zap,
  Inbox,
  Search,
  Copy,
} from 'lucide-react'
import { categories, day, dateLabel, weekday, clock, zoneLabel, DAY, type Story } from './types'
import { useApp, sourceCount, pages, byHeat, zh, matches, relevance } from './state'
import { Brand } from './brand'
import { dailyHeadlines, digest } from './editions'
import { hosted } from './site'
import { Fire, Follow } from './Discover'

export function Actions({ story: s }: { story: Story }) {
  const { saved, toggleSave, shareStory } = useApp()
  const on = saved.some((a) => a.id === s.id)
  return (
    <div className="actions">
      <button
        className={'icon ' + (on ? 'selected' : '')}
        title={on ? '取消收藏' : '收藏'}
        aria-label={on ? '取消收藏' : '收藏'}
        aria-pressed={on}
        onClick={() => toggleSave(s)}
      >
        <Bookmark fill={on ? 'currentColor' : 'none'} />
      </button>
      <button className="icon" title="分享" aria-label="分享" onClick={() => shareStory(s)}>
        <Share2 />
      </button>
    </div>
  )
}
export function Badge({ story: s }: { story: Story }) {
  return <span className={'badge cat' + categories.indexOf(s.category)}>{s.category}</span>
}
function Card({ story: s, rank }: { story: Story; rank?: number }) {
  const { now, open, go, read, compact, route } = useApp()
  const seen = read.includes(s.id)
  const dense = route.page === 'live' || compact
  const tag = s.tags[0]
  const minutes = Math.floor((now - s.time) / 60000)
  const dateOnly = s.links[0].dateOnly
  const today = day(now) === day(s.time)
  const stamp = (dateOnly || !today ? dateLabel(day(s.time)) : '') + (dateOnly ? '' : ' ' + clock(s.time))
  const ago = today && !dateOnly && minutes < 60 ? (minutes < 1 ? '剛剛' : minutes + ' 分鐘前') : ''
  return (
    <article className={'story ' + (seen ? 'seen' : '') + (dense ? ' compact' : '')}>
      <div className="meta">
        {rank ? <em className={'position n' + (rank - 1)}>{rank}</em> : null}
        <Brand tag={tag} size={22} />
        <span className="org" title={s.links[0].source}>
          {s.links[0].source}
        </span>
        {s.links[0].official && <span className="official">官方</span>}
        <span className="separator" />
        <time
          dateTime={new Date(s.time).toISOString()}
          title={'最新報導 ' + day(s.time) + (dateOnly ? '' : ' ' + clock(s.time) + '（' + zoneLabel + '）')}
        >
          <span className="full-stamp">
            {stamp.trim()}
            {ago && ' · ' + ago}
          </span>
          <span className="short-stamp">
            {dateOnly || !today ? day(s.time).slice(5).replace('-', '/') : clock(s.time)}
          </span>
        </time>
        <Badge story={s} />
        {!zh(s) && <small>EN</small>}
        {seen && <span className="seen-note">已讀</span>}
        <Actions story={s} />
      </div>
      <button className="story-main" onClick={() => open(s)}>
        <h3>{s.title}</h3>
        {!dense && s.summary && <p>{s.summary}</p>}
      </button>
      {!dense && (
        <div className="story-bottom">
          <div className="tag-links">
            {s.tags.slice(0, 2).map((t) => (
              <button key={t} onClick={() => go('topics', { tag: t })}>
                # {t}
              </button>
            ))}
          </div>
          {s.heat > 0 && (
            <span className="tiny-heat" title="過去 48 小時的熱度">
              <Fire />
              {s.heat}
            </span>
          )}
          {s.links.length > 1 && (
            <button className="sources-link" onClick={() => open(s)}>
              {sourceCount(s)} 個來源
              <ChevronRight size={14} />
            </button>
          )}
          <a target="_blank" rel="noopener noreferrer" href={s.url} title={s.source + ' 原文'}>
            {s.official ? '官方原文' : '原文'} <ArrowUpRight size={14} />
          </a>
        </div>
      )}
    </article>
  )
}
function DailyHeader({ rows, date }: { rows: Story[]; date: string }) {
  const { days, filter, setModal, copy, route, open, data, stories } = useApp()
  const headlines = dailyHeadlines(stories)
  const i = days.indexOf(date)
  const period = route.period || 'day'
  const label = period === 'day' ? '日' : period === 'week' ? '週' : '月'
  const firstDay =
    period === 'week' ? day(Date.parse(date) - 6 * DAY) : period === 'month' ? date.slice(0, 7) + '-01' : date
  const lastDay = period === 'month' ? day(Date.parse(firstDay) + 32 * DAY).slice(0, 7) + '-01' : date
  const end = period === 'month' ? day(Date.parse(lastDay) - DAY) : lastDay
  const latest = day(data.updated)
  const through = end >= latest ? latest + ' ' + clock(data.updated) : end + ' 23:59'
  const coverage =
    firstDay > latest
      ? '等待首次同步 · 最近更新 ' + latest + ' ' + clock(data.updated) + '（' + zoneLabel + '）'
      : (firstDay === through.slice(0, 10)
          ? firstDay + ' 00:00 至 ' + through.slice(11)
          : firstDay + ' 至 ' + through) +
        ' · ' +
        zoneLabel
  const title = 'PulseAI ' + date + ' ' + label + '報\n' + coverage
  return (
    <section className="digest panel">
      <div className="row">
        <div className="seg">
          {['day', 'week', 'month'].map((p, i) => (
            <button
              key={p}
              className={p === period ? 'active' : ''}
              onClick={() => filter({ period: p, date: undefined })}
            >
              {['日報', '週報', '月報'][i]}
            </button>
          ))}
        </div>
        <button
          className="text-btn"
          onClick={() =>
            copy(
              [title, ...rows.map((s, i) => [i + 1 + '. ' + s.title, s.summary, s.url].join('\n'))].join(
                '\n\n',
              ),
            )
          }
        >
          <Copy size={15} />
          複製{label}報
        </button>
      </div>
      <div className="digest-heading">
        <Newspaper size={26} /> AI {label}報
      </div>
      <div className="row">
        <div className="date-nav">
          <button
            disabled={i < 0 || i + 1 >= days.length}
            onClick={() => filter({ date: days[i + 1] })}
            aria-label="較早日期"
          >
            <ChevronLeft size={17} />
          </button>
          <button onClick={() => setModal('calendar')}>
            {period === 'day'
              ? dateLabel(date) + ' ' + weekday(date)
              : period === 'week'
                ? '截至 ' + dateLabel(date) + ' 的七天'
                : date.slice(0, 7)}
            <ChevronDown size={16} />
          </button>
          <button disabled={i <= 0} onClick={() => filter({ date: days[i - 1] })} aria-label="較晚日期">
            <ChevronRight size={17} />
          </button>
        </div>
        <small>{rows.length} 則重點</small>
      </div>
      <div className="period-label">{coverage}</div>
      <details className="archive">
        <summary>往期日報</summary>
        <div>
          {days.map((d) => (
            <button
              key={d}
              aria-pressed={d === date && period === 'day'}
              onClick={(e) => {
                e.currentTarget.closest('details')?.removeAttribute('open')
                filter({ date: d, period: undefined }, false)
              }}
            >
              <span>
                {dateLabel(d)} {weekday(d)}
              </span>
              <strong>{headlines.get(d)?.title || '等待今日第一則消息'}</strong>
            </button>
          ))}
        </div>
      </details>
      {rows.length > 0 && (
        <div className="digest-summary">
          <h4>{period === 'day' ? '當日' : '本期'}三分鐘速讀</h4>
          {rows.slice(0, 3).map((s) => (
            <button key={s.id} onClick={() => open(s)}>
              <Badge story={s} />
              <span>
                {s.summary.split('。')[0].length < 96 && s.summary.includes('。')
                  ? s.summary.split('。')[0] + '。'
                  : s.title}
              </span>
            </button>
          ))}
        </div>
      )}
      <ol>
        {rows.map((s) => (
          <li key={s.id}>
            <IndexLine story={s} />
          </li>
        ))}
      </ol>
    </section>
  )
}
function IndexLine({ story }: { story: Story }) {
  const { open } = useApp()
  return <button onClick={() => open(story)}>{story.title}</button>
}
export function Feed() {
  const {
    stories,
    route,
    filter,
    go,
    open,
    days,
    data,
    saved,
    read,
    ranked,
    followed,
    setModal,
    load,
    status,
    now,
    connected,
  } = useApp()
  const { page, cat, date, q, tag, sort, unread, official, source, lang, view } = route
  const home = page === 'home',
    daily = page === 'daily',
    hot = page === 'hot'
  const [limit, setLimit] = useState(15)
  const [closed, setClosed] = useState<string[]>([])
  const key = JSON.stringify({ ...route, story: undefined })
  useEffect(() => {
    setLimit(15)
    setClosed([])
  }, [key])
  const activeDate = date && days.includes(date) ? date : days[0]
  let rows =
    page === 'saved'
      ? saved.map((s) => stories.find((v) => v.id === s.id) || s)
      : hot
        ? route.period === 'week'
          ? stories
              .filter((s) => data.updated - s.time < 7 * DAY)
              .sort((a, b) => sourceCount(b) - sourceCount(a) || b.time - a.time)
          : ranked
        : stories
  if (home && route.scope === 'curated') rows = rows.filter((s) => s.curated)
  if (page === 'following') rows = rows.filter((s) => s.tags.some((t) => followed.includes(t)))
  if (tag) rows = rows.filter((s) => s.tags.includes(tag))
  if (source) rows = rows.filter((s) => s.links.some((a) => a.source === source))
  if (q)
    rows = rows
      .filter((s) => matches(s, q))
      .sort((a, b) => relevance(b, q) - relevance(a, q) || b.time - a.time)
  if (daily) {
    rows = digest(rows, activeDate, route.period)
  } else if (date) rows = rows.filter((s) => day(s.time) === date)
  if (unread) rows = rows.filter((s) => !read.includes(s.id))
  if (official) rows = rows.filter((s) => s.official)
  if (lang) rows = rows.filter(zh)
  if (sort === 'hot') rows = [...rows].sort(byHeat)
  if (cat) rows = rows.filter((s) => s.category === cat)
  const total = rows.length
  const showTimes = !sort && !hot && !daily && !q && page !== 'saved'
  const reports = rows.flatMap((s) =>
    s.links
      .filter((a) => (!official || a.official) && (!source || a.source === source))
      .map((a) => ({ s, a })),
  )
  const online = connected && now - data.updated < (hosted ? 25 : 5) * 60000 && status !== 'error'
  const live = home || page === 'live'
  const todayCount = rows.filter((s) => day(s.time) === day(now)).length
  const filters = Boolean(sort || unread || official || source || lang)
  const waiting = daily && activeDate === day(now) && !rows.length && !filters && !cat
  const showCats = !hot && !daily && !(page === 'saved' && !saved.length)
  const empty =
    page === 'saved' && !saved.length
      ? '還沒有收藏的文章'
      : page === 'following' && !followed.length
        ? '還沒有追蹤主題'
        : q
          ? '找不到「' + q + '」的相關內容'
          : '沒有符合條件的動態'
  const clear = () => go(page, { q, tag, period: route.period }, true)
  return (
    <section className={'feed ' + (page === 'live' ? 'live-feed' : '')}>
      {daily ? (
        <DailyHeader rows={rows} date={activeDate} />
      ) : (
        <>
          <div className="feed-head">
            <h1>
              {home ? (
                <>
                  <Zap fill="var(--blue)" color="var(--blue)" size={23} strokeWidth={2} />
                  {route.scope === 'curated' ? '精選動態' : '最新動態'}
                </>
              ) : hot ? (
                <>
                  <Fire />
                  熱點排行
                </>
              ) : tag ? (
                <>
                  <Brand tag={tag} size={26} />
                  {tag}
                </>
              ) : q ? (
                <>
                  <Search size={21} />
                  {'「' + q + '」'}
                </>
              ) : (
                pages[page]
              )}
            </h1>
            {tag && <Follow tag={tag} />}
            {home || page === 'live' ? (
              <button
                className={'fresh ' + (online ? '' : 'offline')}
                aria-label="重新整理"
                title={
                  (hosted ? '每 10 分鐘排程抓取，最後同步於' : '動態來源每 2 分鐘檢查一次，最後同步於') +
                  zoneLabel +
                  ' ' +
                  day(data.updated) +
                  ' ' +
                  clock(data.updated) +
                  (hosted ? '。點擊讀取最新版本' : '。點擊立即更新')
                }
                disabled={status === 'refresh'}
                onClick={() => load(true)}
              >
                <b />
                {online ? '' : '快取 · '}
                {clock(data.updated)} 更新
                <RefreshCw className={status === 'refresh' ? 'spin' : ''} size={13} />
              </button>
            ) : (
              <small>{rows.length} 則</small>
            )}
            {hot ? (
              <button className="subtle push" onClick={() => setModal('ranking')}>
                <Info size={15} />
                排名方式
              </button>
            ) : (
              <div className="feed-tools">
                <button
                  onClick={() => setModal('calendar')}
                  className={date ? 'active' : ''}
                  aria-label="選擇日期"
                >
                  <CalendarDays size={16} />
                  <span>{date ? dateLabel(date) : '日期'}</span>
                  <ChevronDown size={13} />
                </button>
                <button
                  onClick={() => setModal('filter')}
                  className={filters ? 'active' : ''}
                  aria-label="篩選"
                >
                  <SlidersHorizontal size={16} />
                  <span>篩選</span>
                </button>
              </div>
            )}
          </div>
          {hot && (
            <div className="seg hot-range">
              <button
                className={route.period !== 'week' ? 'active' : ''}
                onClick={() => filter({ period: undefined })}
              >
                近 48 小時熱度
              </button>
              <button
                className={route.period === 'week' ? 'active' : ''}
                onClick={() => filter({ period: 'week' })}
              >
                近 7 天來源數
              </button>
            </div>
          )}
          {live && (
            <div className="stream-status">
              <button
                className="text-btn"
                onClick={() => filter({ date: date === day(now) ? undefined : day(now) })}
              >
                <span>{date ? dateLabel(date) : dateLabel(day(now)) + ' ' + weekday(day(now))} · </span>
                {date ? total + ' 則' : '今日 ' + todayCount + ' 則'}
              </button>
              {page === 'live' && (
                <button className="text-btn source-detail" onClick={() => go('sources')}>
                  {data.sources.filter((s) => s.success).length}/{data.sources.length} 連線
                  <ChevronRight size={13} />
                </button>
              )}
              {home && (
                <button
                  className={'quick ' + (route.scope ? 'checked' : '')}
                  aria-pressed={!!route.scope}
                  onClick={() => filter({ scope: route.scope ? undefined : 'curated' })}
                >
                  <Check size={14} />
                  只看精選
                </button>
              )}
              <button
                className={'quick ' + (unread ? 'checked' : '')}
                aria-pressed={!!unread}
                onClick={() => filter({ unread: unread ? undefined : '1' })}
              >
                <Check size={14} />
                只看未讀
              </button>
            </div>
          )}
          {showCats && (
            <div className="categories">
              {['', ...categories].map((c) => (
                <button
                  aria-pressed={(cat || '') === c}
                  key={c}
                  onClick={() => filter({ cat: c || undefined })}
                >
                  {c || '全部'}
                </button>
              ))}
            </div>
          )}
          {Boolean(sort || official || source || lang || date || (!live && unread)) && (
            <div className="filter-chips">
              {date && (
                <button onClick={() => filter({ date: undefined })}>
                  {date}
                  <X />
                </button>
              )}
              {sort && (
                <button onClick={() => filter({ sort: undefined })}>
                  熱度優先
                  <X />
                </button>
              )}
              {official && (
                <button onClick={() => filter({ official: undefined })}>
                  官方來源
                  <X />
                </button>
              )}
              {unread && !live && (
                <button onClick={() => filter({ unread: undefined })}>
                  只看未讀
                  <X />
                </button>
              )}
              {lang && (
                <button onClick={() => filter({ lang: undefined })}>
                  中文標題
                  <X />
                </button>
              )}
              {source && (
                <button onClick={() => filter({ source: undefined })}>
                  {source}
                  <X />
                </button>
              )}
              <button onClick={clear}>清除條件</button>
            </div>
          )}
        </>
      )}
      {q && (
        <div className="search-tabs row">
          <div className="seg">
            <button className={view ? '' : 'active'} onClick={() => filter({ view: undefined })}>
              事件 {rows.length}
            </button>
            <button className={view ? 'active' : ''} onClick={() => filter({ view: 'sources' })}>
              報導 {reports.length}
            </button>
          </div>
          <button
            className={'quick ' + (official ? 'checked' : '')}
            aria-pressed={!!official}
            onClick={() => filter({ official: official ? undefined : '1' })}
          >
            <Check size={14} />
            一手來源
          </button>
          <button className="text-btn" onClick={() => setModal('search')}>
            修改搜尋
          </button>
        </div>
      )}
      {home && tag === undefined && date === undefined && cat && rows.length === 0 && (
        <button className="text-btn" onClick={() => go('live', { cat })}>
          在即時動態尋找更多結果
        </button>
      )}
      {!rows.length && (
        <div className="empty panel">
          <Inbox size={38} />
          <h3>{waiting ? '今天還沒有新消息' : empty}</h3>
          <p>
            {waiting
              ? '收到第一則消息後，這裡會自動更新。'
              : page === 'saved' && !saved.length
                ? '點選文章上的書籤，即可留在這台裝置上。'
                : q
                  ? '試試其他關鍵字，或減少篩選條件。'
                  : '可以試試其他日期或主題。'}
          </p>
          <button
            className="primary"
            onClick={() =>
              waiting && days[1]
                ? filter({ date: days[1], period: undefined }, false)
                : filters || date || cat
                  ? clear()
                  : q
                    ? setModal('search')
                    : go(page === 'following' ? 'topics' : 'home')
            }
          >
            {waiting && days[1]
              ? '閱讀上一期日報'
              : filters || date || cat
                ? '清除篩選'
                : q
                  ? '重新搜尋'
                  : page === 'following'
                    ? '探索主題'
                    : '瀏覽今日熱點'}
          </button>
        </div>
      )}
      <div className="stack">
        {q && view
          ? reports.slice(0, limit).map(({ s, a }) => (
              <article className="panel report" key={a.id}>
                <div className="meta">
                  <Brand tag={s.tags[0]} />
                  <b>{a.source}</b>
                  {a.official && <span className="official">官方</span>}
                  <time>
                    {day(a.time)} {!a.dateOnly && clock(a.time)}
                  </time>
                </div>
                <h3>
                  <a href={a.url} target="_blank" rel="noopener noreferrer">
                    {a.title} <ArrowUpRight size={16} />
                  </a>
                </h3>
                <p>{a.summary}</p>
                <div className="row">
                  <button className="text-btn" onClick={() => open(s)}>
                    看事件與相關報導 <ArrowRight size={14} />
                  </button>
                  {a.original && (
                    <a href={a.original.url} className="subtle" target="_blank" rel="noopener noreferrer">
                      英文原文 <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </article>
            ))
          : rows.slice(0, limit).map((s, i) => {
              const d = day(s.time)
              const isClosed = showTimes && closed.includes(d)
              const dateHeader = showTimes && (i ? day(rows[i - 1].time) !== d : d !== day(now) && !date)
              return (
                <div key={s.id} className="stream-group">
                  {dateHeader && (
                    <button
                      className="day-title"
                      onClick={() => setClosed(isClosed ? closed.filter((t) => t !== d) : [...closed, d])}
                    >
                      {dateLabel(d)}
                      <small>
                        {weekday(d)} · {rows.filter((r) => day(r.time) === d).length} 則
                      </small>
                      {isClosed ? <ChevronRight size={17} /> : <ChevronDown size={17} />}
                    </button>
                  )}
                  {!isClosed && <Card story={s} rank={hot || daily ? i + 1 : undefined} />}
                </div>
              )
            })}
      </div>
      {limit < (view ? reports.length : rows.length) && (
        <button className="more" onClick={() => setLimit(limit + 20)}>
          載入更多動態 <ChevronDown size={17} />
        </button>
      )}
      {home && !!route.scope && (
        <button className="more" onClick={() => go('live', { cat, date })}>
          查看全部即時動態 <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}
