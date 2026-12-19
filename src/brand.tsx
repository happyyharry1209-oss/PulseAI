import { Bot, Cpu, Layers, Orbit, AudioLines, type LucideIcon } from 'lucide-react'
const icons = import.meta.glob<string>(
  '/node_modules/@lobehub/icons-static-svg/icons/{openai,anthropic,claude-color,google-color,gemini-color,meta-color,deepseek-color,nvidia-color,microsoft-color,apple,github,mistral-color,huggingface-color,grok,qwen-color,minimax-color,kimi-color,perplexity-color}.svg',
  { eager: true, query: '?url', import: 'default' },
)
const logos: Record<string, string> = {
  OpenAI: 'openai',
  Anthropic: 'claude-color',
  Google: 'google-color',
  Gemini: 'gemini-color',
  Meta: 'meta-color',
  DeepSeek: 'deepseek-color',
  NVIDIA: 'nvidia-color',
  Microsoft: 'microsoft-color',
  Apple: 'apple',
  GitHub: 'github',
  Mistral: 'mistral-color',
  'Hugging Face': 'huggingface-color',
  xAI: 'grok',
  Qwen: 'qwen-color',
  MiniMax: 'minimax-color',
  Kimi: 'kimi-color',
  Perplexity: 'perplexity-color',
}
const alt: Record<string, LucideIcon> = {
  'AI Agent': Orbit,
  機器人: Bot,
  'AI 晶片': Cpu,
  影音生成: AudioLines,
}
export function Brand({ tag, size = 22 }: { tag: string; size?: number }) {
  const icon = logos[tag]
  const Icon = alt[tag] || Layers
  const src = icons['/node_modules/@lobehub/icons-static-svg/icons/' + icon + '.svg']
  return src ? (
    <img
      className={'brand ' + (icon.includes('-color') ? '' : 'mono')}
      alt=""
      width={size}
      height={size}
      src={src}
    />
  ) : (
    <Icon size={size} color="var(--blue)" />
  )
}
