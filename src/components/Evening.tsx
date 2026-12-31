import type { ReactNode } from 'react'
import { goalsText, type Evening } from '../lib/evening'
import { formatDate, scoreText } from '../lib/format'
import { realScore } from '../lib/cards'
import { shortName } from '../lib/lore'
import { PlayerChip, type CardContext } from './CardViews'
import { Fact, FormStrip } from './ui'

/** "30.12.2026" from the session's `2026-12-30`, for `formatDate`. */
const sessionDay = (evening: Evening) => evening.session.session.split('-').reverse().join('.')

export function eveningDate(evening: Evening, ctx: CardContext): string {
  return formatDate(sessionDay(evening), ctx.lang)
}

export function recordLine(evening: Evening, ctx: CardContext): string {
  const { result } = ctx.dict
  return `${evening.wins}${result.win} ${evening.draws}${result.draw} ${evening.losses}${result.loss}`
}

/** How the last session went, in one look: results, goals, and who made or broke it. */
export function EveningRecap({
  ctx,
  evening,
  onOpenMatch,
  onOpenPlayer,
}: {
  ctx: CardContext
  evening: Evening
  onOpenMatch: (id: string) => void
  onOpenPlayer: (tag: string) => void
}) {
  const { dict, lang } = ctx
  const { session, matches, scorers, best } = evening
  const ids = new Set(matches.map((match) => match.matchId))
  const cards = ctx.cards.filter((card) => ids.has(card.match.matchId)).length
  const leavers = session.first_to_leave ?? []
  const reds = session.red_cards ?? []

  const people: { key: string; label: string; tag: string; name: string; value: ReactNode; tone?: string }[] = [
    ...scorers.slice(0, 2).map((row) => ({
      key: `goals-${row.gamertag}`,
      label: dict.evening.topScorer,
      tag: row.gamertag,
      name: shortName(row.gamertag, lang, row.name),
      value: `${row.goals} ${dict.evening.goalsShort}`,
    })),
    ...(best
      ? [{ key: 'best', label: `${dict.evening.best}, ${dict.evening.average}`, tag: best.gamertag, name: shortName(best.gamertag, lang), value: best.rating.toFixed(1) }]
      : []),
    ...leavers.slice(0, 1).map((row) => ({
      key: 'left',
      label: dict.evening.firstOut,
      tag: row.gamertag,
      name: shortName(row.gamertag, lang, row.name),
      value: row.count,
      tone: 'text-loss',
    })),
    ...reds.slice(0, 1).map((row) => ({
      key: 'red',
      label: dict.evening.reds,
      tag: row.gamertag,
      name: shortName(row.gamertag, lang, row.name),
      value: row.red_cards,
      tone: 'text-loss',
    })),
  ]

  return (
    <section className="overflow-hidden rounded-2xl bg-panel p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold">{dict.evening.title}</h2>
        <span className="text-xs text-mute">{eveningDate(evening, ctx)}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        <Fact label={dict.evening.wins}>
          {evening.wins}
          <span className="text-mute">/{matches.length}</span>
        </Fact>
        <Fact label={dict.evening.goals}>{goalsText(matches)}</Fact>
        <Fact label={dict.evening.cards}>{cards}</Fact>
      </div>
      <div className="mt-4">
        <FormStrip
          dict={dict}
          label={dict.evening.title}
          onOpen={onOpenMatch}
          items={matches.map((match) => ({ id: match.matchId, result: match.result, title: `${match.opponent} ${scoreText(realScore(match))}` }))}
        />
      </div>
      <ul className="rows -mx-4 -mb-4 mt-4 border-t border-line">
        {people.map((row) => (
          <li key={row.key}>
            <button type="button" onClick={() => onOpenPlayer(row.tag)} className="press flex min-h-13 w-full items-center gap-3 px-4 py-1.5 text-left">
              <PlayerChip ctx={ctx} gamertag={row.tag} className="w-7" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold">{row.name}</span>
                <span className="block text-xs text-mute">{row.label}</span>
              </span>
              <span className={`font-display text-2xl tabular-nums ${row.tone ?? ''}`}>{row.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
