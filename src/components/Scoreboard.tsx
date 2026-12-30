import { realScore } from '../lib/cards'
import { formatDate, formatPragueStamp, scoreText } from '../lib/format'
import type { Match } from '../types'
import type { CardContext } from './CardViews'
import { sameScore } from './MatchRow'
import { Crest, longResult } from './ui'

/** A plain shield for clubs we have no badge for, tinted from the club's name. */
function RivalBadge({ name }: { name: string }) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  const letter = name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?'
  return (
    <svg viewBox="0 0 48 56" className="h-14 w-12" aria-hidden>
      <path d="M24 2 45 8v22c0 12-9 19-21 24C12 49 3 42 3 30V8Z" fill={`hsl(${hash % 360} 38% 34%)`} stroke={`hsl(${hash % 360} 40% 62%)`} strokeWidth="2.5" />
      <text x="24" y="37" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff" className="font-display">
        {letter.toUpperCase()}
      </text>
    </svg>
  )
}

export function statusLabel(match: Match, ctx: CardContext): string {
  if (match.result === 'dnf_loss') return ctx.dict.matches.statusWeQuit
  if (match.result === 'dnf_win') return ctx.dict.matches.statusTheyQuit
  return `${ctx.dict.matches.statusCompleted}, ${longResult(match.result, ctx.dict).toLowerCase()}`
}

export function Scoreboard({ match, ctx, heading = false }: { match: Match; ctx: CardContext; heading?: boolean }) {
  const { dict, lang } = ctx
  const [gf, ga] = realScore(match)
  const Name = heading ? 'h1' : 'span'
  return (
    <div className="text-center">
      <p className="text-xs text-mute">{match.played_at ? formatPragueStamp(match.played_at, lang) : formatDate(match.date, lang)}</p>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        <div className="flex min-w-0 flex-col items-center gap-2">
          <Crest className="h-14 w-14 rounded-xl" />
          <span className="text-sm font-semibold">{dict.club}</span>
        </div>
        <div className="font-display text-6xl leading-[0.95] tabular-nums">
          <span className={gf < ga ? 'text-mute' : ''}>{gf}</span>
          <span className="px-1 text-mute">:</span>
          <span className={ga < gf ? 'text-mute' : ''}>{ga}</span>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-2">
          <RivalBadge name={match.opponent} />
          <Name className="w-full text-sm font-semibold [overflow-wrap:anywhere]">{match.opponent}</Name>
        </div>
      </div>
      <p className="mt-2 text-sm text-mute">{statusLabel(match, ctx)}</p>
      {sameScore(match) ? null : (
        <p className="mt-0.5 text-xs text-mute">
          {dict.matches.eaScore} {scoreText(match.ea_score)}
        </p>
      )}
    </div>
  )
}
