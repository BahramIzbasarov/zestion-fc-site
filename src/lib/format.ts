import type { Lang, MatchResult } from '../types'

export function scoreText(score: [number, number] | null | undefined): string {
  if (!score) return '—'
  return `${score[0]}:${score[1]}`
}

const PRAGUE = 'Europe/Prague'

function pragueDate(iso: string): Date | null {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatPragueClock(iso: string, lang: Lang): string {
  const date = pragueDate(iso)
  if (!date) return iso
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', {
    timeZone: PRAGUE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatPragueDay(iso: string, lang: Lang): string {
  const date = pragueDate(iso)
  if (!date) return iso
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', {
    timeZone: PRAGUE,
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatPragueStamp(iso: string, lang: Lang): string {
  const date = pragueDate(iso)
  if (!date) return iso
  return `${formatPragueClock(iso, lang)}, ${formatPragueDay(iso, lang)}`
}

export function formatDate(raw: string, lang: Lang): string {
  const m = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{2}:\d{2}))?/)
  if (!m) return raw
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthsRu = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
  const day = Number(m[1])
  const month = Number(m[2]) - 1
  const months = lang === 'ru' ? monthsRu : monthsEn
  const time = m[4] ? ` · ${m[4]}` : ''
  return `${day} ${months[month]}${time}`
}

export function pct(value: number | null | undefined, digits = 0): string {
  if (value == null || Number.isNaN(value)) return '—'
  return `${value.toFixed(digits)}%`
}

export function num(value: number | null | undefined, digits = 0): string {
  if (value == null || Number.isNaN(value)) return '—'
  return digits ? value.toFixed(digits) : String(value)
}

export function resultTone(result: MatchResult): string {
  if (result === 'win' || result === 'dnf_win') return 'win'
  if (result === 'draw') return 'draw'
  if (result === 'dnf_loss') return 'dnf'
  return 'loss'
}

export function isWin(result: MatchResult): boolean {
  return result === 'win' || result === 'dnf_win'
}

export function isLoss(result: MatchResult): boolean {
  return result === 'loss' || result === 'dnf_loss'
}

export function hashPick<T>(items: T[], seed: string): T | null {
  if (!items.length) return null
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return items[h % items.length]
}
