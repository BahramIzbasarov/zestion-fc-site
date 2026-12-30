import type { ReactNode } from 'react'
import type { Dict } from '../i18n'
import { resultTone } from '../lib/format'
import type { MatchResult } from '../types'

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`glass rounded-2xl p-4 ${className}`}>{children}</section>
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-[13px] tracking-[0.22em] uppercase text-cyan/90">{children}</p>
  )
}

export function Headline({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="mb-4">
      <Kicker>{label}</Kicker>
      <div className="font-display mt-1 text-5xl leading-none tracking-wide text-ink sm:text-6xl break-words">{value}</div>
    </div>
  )
}

export function ResultChip({ result, dict, long = false }: { result: MatchResult; dict: Dict; long?: boolean }) {
  const tone = resultTone(result)
  const label = long
    ? result === 'win'
      ? dict.result.winLong
      : result === 'draw'
        ? dict.result.drawLong
        : result === 'loss'
          ? dict.result.lossLong
          : result === 'dnf_loss'
            ? dict.result.dnfLossLong
            : dict.result.dnfWinLong
    : dict.result[result]
  const cls =
    tone === 'win'
      ? 'bg-win/15 text-win border-win/30'
      : tone === 'draw'
        ? 'bg-white/8 text-draw border-white/15'
        : tone === 'dnf'
          ? 'bg-black text-loss border-loss/40'
          : 'bg-loss/15 text-loss border-loss/30'
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-display text-sm tracking-wider ${cls}`}>
      {result === 'dnf_loss' ? <span aria-hidden>☠</span> : null}
      {label}
    </span>
  )
}

export function FormStrip({
  items,
  dict,
}: {
  items: { id: string; result: MatchResult; title: string }[]
  dict: Dict
}) {
  return (
    <div className="flex max-w-md gap-1" role="list" aria-label={dict.home.form}>
      {items.map((item) => {
        const tone = resultTone(item.result)
        const bg =
          tone === 'win' ? 'bg-win text-navy' : tone === 'draw' ? 'bg-draw text-navy' : tone === 'dnf' ? 'bg-black text-loss border border-loss/50' : 'bg-loss text-white'
        const mark = item.result === 'dnf_loss' ? '☠' : dict.result[item.result]
        return (
          <span
            key={item.id}
            role="listitem"
            title={item.title}
            className={`grid h-8 min-w-0 max-w-9 flex-1 place-items-center rounded-md font-display text-sm ${bg}`}
          >
            {mark}
          </span>
        )
      })}
    </div>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-mute">{children}</p>
}
