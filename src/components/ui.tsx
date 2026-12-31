import type { ReactNode } from 'react'
import type { Dict } from '../i18n'
import { resultTone } from '../lib/format'
import type { MatchResult } from '../types'

export function Panel({
  children,
  title,
  aside,
  className = '',
}: {
  children: ReactNode
  title?: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-2xl bg-panel p-4 ${className}`}>
      {title ? (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold">{title}</h2>
          {aside ? <div className="text-right text-xs text-mute">{aside}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

/** The page's one big number. */
export function Headline({ value, label, children }: { value: ReactNode; label: string; children?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 px-1 py-2">
      <div>
        <div className="font-display text-6xl leading-[0.85] tabular-nums">{value}</div>
        <div className="mt-2 text-sm text-mute">{label}</div>
      </div>
      {children}
    </div>
  )
}

export function Fact({ label, children, tone = '' }: { label: string; children: ReactNode; tone?: string }) {
  return (
    <div className="min-w-0">
      <div className={`font-display text-3xl leading-none tabular-nums ${tone}`}>{children}</div>
      <div className="mt-1 text-xs leading-snug text-mute">{label}</div>
    </div>
  )
}

const TONES: Record<string, string> = {
  win: 'bg-win text-black',
  draw: 'bg-draw text-black',
  loss: 'bg-loss text-white',
  dnf: 'bg-black text-loss ring-1 ring-inset ring-loss',
}

export function longResult(result: MatchResult, dict: Dict): string {
  return {
    win: dict.result.winLong,
    draw: dict.result.drawLong,
    loss: dict.result.lossLong,
    dnf_loss: dict.result.dnfLossLong,
    dnf_win: dict.result.dnfWinLong,
  }[result]
}

export function ResultChip({ result, dict, long = false }: { result: MatchResult; dict: Dict; long?: boolean }) {
  return (
    <span
      className={`grid h-6 min-w-6 shrink-0 place-items-center rounded-md px-1.5 text-xs font-bold ${TONES[resultTone(result)]}`}
    >
      {long ? longResult(result, dict) : dict.result[result]}
    </span>
  )
}

/** One chip per match. Each opens its match. */
export function FormStrip({
  items,
  dict,
  label,
  onOpen,
}: {
  items: { id: string; result: MatchResult; title: string }[]
  dict: Dict
  label: string
  onOpen: (id: string) => void
}) {
  return (
    <div className="flex gap-1" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          title={item.title}
          aria-label={`${item.title}, ${longResult(item.result, dict)}`}
          onClick={() => onOpen(item.id)}
          className="press -my-2 min-w-0 max-w-10 flex-1 py-2"
        >
          <span className={`grid h-7 place-items-center overflow-hidden rounded-md text-xs font-bold ${TONES[resultTone(item.result)]}`}>
            {item.result === 'dnf_loss' ? '☠' : dict.result[item.result]}
          </span>
        </button>
      ))}
    </div>
  )
}

/** Match rating on the red-to-blue scale football apps use. */
export function Rating({ value, large = false }: { value: number | null; large?: boolean }) {
  const color =
    value == null
      ? '#4a525b'
      : value >= 9
        ? '#3d5afe'
        : value >= 8
          ? '#17b3c9'
          : value >= 7
            ? '#2fbf5b'
            : value >= 6.5
              ? '#dcb41c'
              : value >= 6
                ? '#ef8a1d'
                : '#d92a1c'
  const light = value == null || value >= 9 || value < 6
  return (
    <span
      className={`inline-grid place-items-center rounded-md font-bold tabular-nums ${large ? 'h-8 min-w-10 text-base' : 'h-6 min-w-8 text-[13px]'} ${light ? 'text-white' : 'text-black'}`}
      style={{ background: color }}
    >
      {value == null ? '–' : value.toFixed(1)}
    </span>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-panel px-4 py-8 text-center text-sm text-mute">{children}</p>
}

/** The Rat's head, cropped out of its portrait. */
export function RatFace({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 rounded-full bg-black bg-[url(/lore/rat-portrait.webp)] bg-[length:173%_auto] bg-[position:0%_0%] bg-no-repeat ${className}`}
    />
  )
}

/** Small print that stays folded until someone wants it. */
export function Formula({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="-mb-3 mt-3 text-xs text-mute">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{label}</summary>
      <p className="pb-3 leading-relaxed">{children}</p>
    </details>
  )
}

/** The club badge, cropped tight out of the poster it comes from. */
export function Crest({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 bg-black bg-[url(/lore/crest.webp)] bg-[length:155%_auto] bg-[position:36%_0%] bg-no-repeat ${className}`}
    />
  )
}
