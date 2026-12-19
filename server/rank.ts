import { categories, DAY, type Article, type Story } from '../src/types'
import { lookup } from './editor'

const topicRules: [string, RegExp][] = [
  ['Ollama', /ollama/i],
  ['AWS', /\baws\b|amazon bedrock|sagemaker/i],
  ['OpenAI', /openai|chatgpt|gpt-[\d]|codex|skydive/i],
  ['Anthropic', /anthropic|claude|rattle/i],
  ['Google', /google|deepmind|gemini|notebooklm|gemma|谷歌|TPU/i],
  ['Meta', /\bmeta\b|glimmer|llama|祖克柏/i],
  ['NVIDIA', /nvidia|輝達|英偉達|blackwell/i],
  ['DeepSeek', /deepseek|深度求索/i],
  ['Microsoft', /microsoft|微軟|copilot|azure/i],
  ['Apple', /apple|蘋果|iphone|xcode|siri/i],
  ['Mistral', /mistral/i],
  ['GitHub', /github/i],
  ['Hugging Face', /hugging face|transformers/i],
  ['xAI', /\bgrok|xai\b/i],
  ['Qwen', /qwen|通義/i],
  ['MiniMax', /minimax/i],
  ['Kimi', /kimi|月之暗面/i],
  ['Perplexity', /perplexity/i],
  ['AI Agent', /agent|代理|智能體|智慧體/i],
  ['機器人', /機器人|robotics/i],
  ['AI 晶片', /顯卡|處理器|晶片|GPU|TPU|算力|HBM|晶圓|chip\b/i],
  ['影音生成', /視訊|影片|語音|影像|video|image|speech|voice|seedance/i],
]
function classify(a: Article) {
  const title = a.title
  if (a.url.includes('/releases/tag/')) return 2
  if (/訣竅|教學|指南|如何用|步驟|技巧|懶人包|心法|how to |tutorial/i.test(title) || a.source === '電腦玩物')
    return 5
  if (/開源|open.source|open.weight|GitHub 上架|^llm-[\w-]+ \d/i.test(title)) return 2
  if (
    /論文|研究發現|[^\w]研究|研究團隊|benchmark|study |evidence|proof|measuring/i.test(title) ||
    ['Google Research', 'MarkTechPost'].includes(a.source)
  )
    return 3
  // A product name alone is common in downstream integrations and demos.
  const model =
    /模型|\bLLMs?\b|\bmodel(s)?\b|GPT[- ‑]\d|Kimi K|Gemini\b|Claude (Opus|Sonnet|Haiku)|Qwen\d|DeepSeek|Llama \d|Mistral \d/i.test(
      title,
    )
  const announcement =
    /推出|發[布表]|登場|問世|釋出|亮相|introducing|debuts?|launch(es|ed)?|releases?|introduces|unveils?/i.test(
      title,
    )
  const integration =
    /已?接入|內建|串接|導入|整合|支援|加入.*功能|\bsupport for\b|\bintegrat(ing|es|ion)\b|\bAPI\b/i.test(
      title,
    )
  if (model && !integration && (announcement || /新模型|首款.*模型|frontier .*model/i.test(title))) return 0
  if (integration || /學會|運用|實測|展現|能夠|示範|應用案例|\bdemo\b/i.test(title)) return 1
  if (
    /功能|應用|上線|支援|使用|導入|軟體|新增|整合|體驗|更新|助手|桌面|升級|工具|助理|App|product|introduces|launch|tool|agent|feature|app|build/i.test(
      title,
    )
  )
    return 1
  if (a.source === 'Hugging Face') return 2
  return 4
}
// Join bilingual launch coverage only for an unambiguous product and matching version.
// Reviews, later fixes and comparisons stay separate from the launch.
function launch(title: string) {
  if (
    !/發布|推出|開源|發表|釋出|introducing|debuts?|launch(es)?|releases?|introduces/i.test(title) ||
    /評測|回顧|爭議|實測|為何|價格|指南|比較|漏洞|review|versus|benchmark|beta|preview|預覽/i.test(title)
  )
    return
  const names = [
    ...title
      .normalize('NFKC')
      .matchAll(
        /(?:gpt|gemini|qwen|llama|mistral|deepseek|claude|kimi)(?:[- ‑–]*(?:opus|sonnet|haiku|live|flash|pro|v|r|k))?[- ‑–]*\d+(?:\.\d+)*(?:[- ‑–]*(?:opus|sonnet|haiku|live|flash|pro|max|mini|nano|lite))?/gi,
      ),
  ]
  if (names.length === 1) return names[0][0].toLowerCase().replace(/[- ‑–]/g, '')
}
function words(s: string) {
  const chunks = s.toLowerCase().match(/[a-z0-9]+(?:[.-][a-z0-9]+)*|[\u3400-\u9fff]{2,}/g) || []
  return new Set(
    chunks.flatMap((c) => (/^[a-z0-9]/.test(c) ? [c] : [...c].slice(1).map((_, i) => c.slice(i, i + 2)))),
  )
}
function similar(a: Set<string>, b: Set<string>) {
  if (Math.min(a.size, b.size) < 4) return false
  for (const [x, y] of [
    [a, b],
    [b, a],
  ])
    for (const t of x) {
      if (/\d|^(neon|helium|hydrogen|pro|flash|nano|opus|sonnet|max|mini)$/i.test(t) && !y.has(t))
        return false
    }
  let common = 0
  for (const word of a) if (b.has(word)) common++
  return common >= Math.max(a.size, b.size) * 0.71
}
export function heat(items: Article[], now: number) {
  const bySource = new Map<string, number>()
  for (const item of items) {
    const age = Math.max(0, now - item.time) / DAY
    if (age > 2) continue
    const name = item.source.replace(/^Google .*/, 'Google')
    bySource.set(name, Math.max(bySource.get(name) || 0, (item.official ? 135 : 100) * 2 ** -age))
  }
  return Math.round([...bySource.values()].reduce((v, w) => v + w, 0))
}
export function aggregate(items: Article[], now: number): Story[] {
  const groups: { id: string; key?: string; launch?: string; terms: Set<string>; articles: Article[] }[] = []
  const exact = new Map<string, (typeof groups)[number]>()
  for (const article of [...items].sort((a, b) => a.time - b.time)) {
    const edit = lookup(article)
    const key = edit ? 'desk-' + edit.key : article.title.toLowerCase().replace(/[\s，。！!]/g, '')
    const terms = words(article.title)
    const release = launch(article.title)
    let group = exact.get(key)
    if (!edit && !group) {
      for (let i = groups.length - 1; i >= 0; i--) {
        const other = groups[i]
        if (article.time - other.articles[0].time > DAY * 3) break
        if ((release && release === other.launch) || (!other.key && similar(terms, other.terms))) {
          group = other
          break
        }
      }
    }
    if (!group) {
      group = { id: edit ? key : article.id, key: edit?.key, launch: release, terms, articles: [] }
      groups.push(group)
    }
    exact.set(key, group)
    group.articles.push(article)
  }
  return groups
    .map(({ id, articles }) => {
      const links = articles.reverse()
      const primary =
        links.find((a) => a.official) ?? links.find((a) => /[\u3400-\u9fff]/.test(a.title)) ?? links[0]
      const edit = lookup(primary)?.edit ?? links.map((a) => lookup(a)?.edit).find(Boolean)
      const title = edit?.title || primary.title
      const tags = [
        ...new Set([
          ...(edit?.tag ? [edit.tag] : []),
          ...topicRules
            .filter(([, re]) => re.test(title + ' ' + (primary.official ? primary.source : '')))
            .map(([name]) => name),
        ]),
      ]
      const category = edit?.category || categories[classify(primary)]
      const time = links[0].time
      const curated =
        !!edit ||
        primary.official ||
        new Set(links.map((a) => a.source)).size > 1 ||
        (!!tags.length &&
          primary.summary.length > 26 &&
          /INSIDE|科技報橘|科技新報|iThome|流動日報|電腦玩物|The Decoder|MarkTechPost|unwire/.test(
            primary.source,
          ))
      return { ...primary, ...edit, id, time, links, tags, category, curated, heat: heat(links, now) }
    })
    .sort((a, b) => b.time - a.time)
}
