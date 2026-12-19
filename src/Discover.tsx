import { useState, useRef } from 'react'
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  Hash,
  TrendingUp,
  Sparkles,
  Newspaper,
} from 'lucide-react'
import { day, dateLabel, type Story } from './types'
import { Brand } from './brand'
import { spotlight } from './editions'
import { base } from './site'
import { useApp, sourceCount } from './state'

function heroTitle(story: Story) {
  if (story.featured === 1)
    return (
      <>
        Google 發表 Gemini Helium
        <br />
        輸出 Token 減少逾四成
      </>
    )
  if (story.featured === 2)
    return (
      <>
        GPT-Live-1.2 登場
        <br />
        ChatGPT 能邊看邊聽邊說
      </>
    )
  if (story.featured === 3)
    return (
      <>
        Meta 開源 Muse Glimmer 1.5
        <br />
        單張顯卡就能執行
      </>
    )
  return story.title
}

export function Headlines() {
  const { stories, open, now } = useApp()
  const [index, setIndex] = useState(0)
  const start = useRef(0)
  const { list, fresh } = spotlight(stories, now)
  const active = index % list.length
  const story = list[active]
  if (!story) return null
  const art =
    story.featured === 1
      ? 'helium'
      : story.featured === 2
        ? 'voice'
        : story.featured === 3
          ? 'local'
          : story.tags.includes('Google')
            ? 'helium'
            : story.category === '產業動態' || active === 2
              ? 'local'
              : 'voice'
  const move = (d: number) => setIndex((active + d + list.length) % list.length)
  return (
    <section
      className={'hero ' + art}
      aria-label="焦點輪播"
      onTouchStart={(e) => {
        start.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const x = start.current - e.changedTouches[0].clientX
        if (Math.abs(x) > 55) move(x > 0 ? 1 : -1)
      }}
    >
      <img className="hero-art" alt="" src={base + 'art/' + art + '.webp'} fetchPriority="high" key={art} />
      <div className="shade" />
      <button className="hero-content" onClick={() => open(story)}>
        <span className="hero-label">
          <Sparkles size={15} fill="currentColor" />
          {fresh ? '24 小時焦點' : '近期焦點'}
        </span>
        <span aria-live="polite" className={'hero-title ' + (!story.featured ? 'auto-title' : '')}>
          {heroTitle(story)}
        </span>
        <span className="hero-meta">
          <span className="hero-logo">
            <Brand tag={story.tags[0]} size={15} />
          </span>
          {story.official ? story.source : story.tags[0] || story.source}
          <i /> {dateLabel(day(story.time))}
          <i />
          {sourceCount(story)} 個來源
        </span>
      </button>
      <div className="hero-buttons">
        <div className="dots">
          {list.map((s, i) => (
            <button
              key={s.id}
              aria-label={'切換焦點 ' + (i + 1)}
              aria-pressed={i === active}
              onClick={() => setIndex(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="arrows">
          <button aria-label="上一則焦點" onClick={() => move(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button aria-label="下一則焦點" onClick={() => move(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}

export function Fire() {
  return (
    <svg width="23" height="25" viewBox="0 0 24 26" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="fire" x2=".3" y2="1">
          <stop stopColor="#ff353f" />
          <stop offset="1" stopColor="#ff8744" />
        </linearGradient>
      </defs>
      <path
        fill="url(#fire)"
        d="M11 1c.7 5.3-7.8 8.7-7.8 15a9.1 9.1 0 0 0 18.2 0c0-4.1-2.4-7.8-4.3-9.2.3 2.4-.7 3.9-1.7 4.1C16.2 5 13.2 2.2 11 1Z"
      />
      <path
        fill="#fff1c6"
        d="M12.1 13.3c-.1 2.7-3.6 4.5-3.6 7.1a3.7 3.7 0 0 0 7.4-.2c0-2.8-2.2-5.8-3.8-6.9Z"
      />
    </svg>
  )
}
export function Ranking() {
  const { ranked, go, open } = useApp()
  return (
    <section className="panel ranking">
      <div className="panel-head">
        <h2>
          <Fire />
          熱點排行<small className="range-label">48h</small>
        </h2>
        <button className="subtle" onClick={() => go('hot')}>
          完整榜單
          <ChevronRight size={15} />
        </button>
      </div>
      <ol>
        {ranked.slice(0, 5).map((s, i) => (
          <li key={s.id}>
            <button onClick={() => open(s)} title={s.title}>
              <em className={'position n' + i}>{i + 1}</em>
              <span className="rank-name">{s.short || s.title}</span>
              <span className="heat" title={'熱度 ' + s.heat}>
                <TrendingUp size={14} strokeWidth={2.2} />
                {s.heat}
              </span>
            </button>
          </li>
        ))}
      </ol>
      {!ranked.length && <p>近 48 小時沒有新報導</p>}
    </section>
  )
}
export function Follow({ tag }: { tag: string }) {
  const { followed, follow } = useApp()
  const on = followed.includes(tag)
  return (
    <button
      className={'follow ' + (on ? 'on' : '')}
      aria-pressed={on}
      aria-label={(on ? '取消追蹤 ' : '追蹤 ') + tag}
      onClick={() => follow(tag)}
    >
      {on ? <Check size={14} /> : <Plus size={14} strokeWidth={2.5} />}
      {on ? '已追蹤' : '追蹤'}
    </button>
  )
}
export function DailyCard() {
  const { go, stories, now } = useApp()
  return (
    <button className="daily-card" onClick={() => go('daily')}>
      <img src={base + 'art/daily.svg'} alt="" />
      <span className="daily-title">
        <Newspaper size={20} />
        AI 日報
      </span>
      <span>
        {dateLabel(day(now))} ·{' '}
        {stories[0] && day(stories[0].time) === day(now) ? '一次掌握今日重點' : '等待今日第一則消息'}
      </span>
      <strong>
        閱讀日報 <ArrowRight size={16} />
      </strong>
    </button>
  )
}
export function TopicsPanel() {
  const { go, allTags, tags, followed } = useApp()
  const [mine, showMine] = useState(false)
  const list = mine ? followed : allTags.slice(0, 6)
  return (
    <section className="panel topics">
      <div className="panel-head">
        <h2>
          <Hash size={20} strokeWidth={2.6} color="var(--blue)" />
          {mine ? '我的追蹤' : '熱門主題'}
        </h2>
        <button className="subtle" onClick={() => go('topics')}>
          全部主題
          <ChevronRight size={15} />
        </button>
      </div>
      {!!followed.length && (
        <div className="seg">
          <button className={!mine ? 'active' : ''} onClick={() => showMine(false)}>
            熱門
          </button>
          <button className={mine ? 'active' : ''} onClick={() => showMine(true)}>
            已追蹤 {followed.length}
          </button>
        </div>
      )}
      {list.map((t) => (
        <div key={t} className="topic-line">
          <button onClick={() => go('topics', { tag: t })}>
            <Brand tag={t} size={23} />
            {t}
            <small>{tags.get(t) || 0}</small>
          </button>
          <Follow tag={t} />
        </div>
      ))}
      {mine && !list.length && (
        <button className="text-btn" onClick={() => showMine(false)}>
          探索熱門主題
        </button>
      )}
    </section>
  )
}
export function Side() {
  const { go, route, copy } = useApp()
  return (
    <aside>
      {route.page !== 'home' && route.page !== 'hot' && <Ranking />}
      {route.page !== 'daily' && <DailyCard />}
      {route.page !== 'topics' && <TopicsPanel />}
      <div className="foot">
        <button onClick={() => go('sources')}>資料來源與更新狀態</button>
        <span>·</span>
        <button onClick={() => copy(location.origin + base + 'rss.xml')}>複製 RSS 連結</button>
      </div>
    </aside>
  )
}
