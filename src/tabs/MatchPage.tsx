import { useEffect, useRef, useState } from 'react'
import { SKINS } from '../components/CardArt'
import { CardStrip, PlayerChip, type CardContext } from '../components/CardViews'
import { EventIcon } from '../components/icons'
import { Scoreboard } from '../components/Scoreboard'
import { Pager, UnderlineTabs } from '../components/Tabs'
import { EmptyState, Panel, RatFace, Rating } from '../components/ui'
import { shortName } from '../lib/lore'
import { formatPragueStamp } from '../lib/format'
import { renderMarkdown } from '../lib/markdown'
import type { Match, Reaction } from '../types'

type Section = 'summary' | 'players' | 'report'

export function MatchPage({
  ctx,
  matchId,
  view,
  onScoreHidden,
  onOpenPlayer,
}: {
  ctx: CardContext
  matchId: string
  /** `report` starts on the Rat's report. */
  view?: string
  /** Tells the header when the big scoreboard has scrolled away. */
  onScoreHidden: (hidden: boolean) => void
  onOpenPlayer: (tag: string) => void
}) {
  const { data, lang, dict } = ctx
  const [section, setSection] = useState<Section>(view === 'report' && data.reactions[matchId] ? 'report' : 'summary')
  const board = useRef<HTMLDivElement>(null)
  const match = data.report.matches.find((item) => item.matchId === matchId)

  useEffect(() => {
    if (!board.current) return
    const watch = new IntersectionObserver(([entry]) => onScoreHidden(!entry.isIntersecting), { rootMargin: '-120px 0px 0px' })
    watch.observe(board.current)
    return () => {
      watch.disconnect()
      onScoreHidden(false)
    }
  }, [matchId, onScoreHidden])

  if (!match) return <EmptyState>{dict.matches.missing}</EmptyState>

  const cards = ctx.cards.filter((card) => card.match.matchId === matchId)
  const reaction = data.reactions[matchId]
  const reportText = reaction ? (lang === 'ru' ? reaction.ru || reaction.en : reaction.en || reaction.ru) : ''
  const sections: Section[] = reportText ? ['summary', 'players', 'report'] : ['summary', 'players']
  const labels: Record<Section, string> = {
    summary: dict.matches.summary,
    players: dict.matches.players,
    report: dict.matches.ratReport,
  }

  return (
    <div>
      <div
        ref={board}
        className="-mx-4 -mt-3 px-4 pb-3 pt-5"
        style={
          cards[0] ? { background: `radial-gradient(65% 58% at 50% 44%, ${SKINS[cards[0].kind].glow}4d, transparent)` } : undefined
        }
      >
        <Scoreboard match={match} ctx={ctx} heading />
      </div>
      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-page md:top-[6.75rem]">
        <UnderlineTabs
          label={match.opponent}
          items={sections.map((id) => ({ id, label: labels[id] }))}
          active={section}
          onChange={setSection}
        />
      </div>
      <div className="pt-3">
        <Pager ids={sections} active={section} onChange={setSection}>
          {section === 'summary' ? <Summary ctx={ctx} match={match} /> : null}
          {section === 'players' ? <Players ctx={ctx} match={match} onOpenPlayer={onOpenPlayer} /> : null}
          {section === 'report' && reaction ? <Report ctx={ctx} reaction={reaction} text={reportText} /> : null}
        </Pager>
      </div>
    </div>
  )
}

function Summary({ ctx, match }: { ctx: CardContext; match: Match }) {
  const { dict, lang } = ctx
  const cards = ctx.cards.filter((card) => card.match.matchId === match.matchId)
  const events = match.events ?? []
  return (
    <div className="space-y-3">
      {cards.length ? (
        <Panel title={dict.cards.matchCards}>
          <CardStrip ctx={ctx} cards={cards} />
        </Panel>
      ) : (
        <EmptyState>{dict.cards.noMatchCards}</EmptyState>
      )}
      <Panel title={dict.matches.events}>
        {events.length ? (
          <ul className="rows -mx-4 -mb-2">
            {events.map((event, index) => (
              <li key={`${event.kind}-${event.player ?? 'team'}-${index}`} className="flex min-h-12 items-center gap-3 px-4 py-2 text-[15px] leading-snug">
                <EventIcon kind={event.kind} />
                <span className="flex-1">{lang === 'ru' ? event.ru || event.en : event.en || event.ru}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-mute">{dict.matches.noEvents}</p>
        )}
      </Panel>
    </div>
  )
}

function Players({ ctx, match, onOpenPlayer }: { ctx: CardContext; match: Match; onOpenPlayer: (tag: string) => void }) {
  const { dict, lang } = ctx
  const names = new Map(ctx.data.report.players_all.map((player) => [player.gamertag, player.name]))
  const heads = [dict.stats.gls, dict.stats.ast, dict.stats.sho, dict.stats.pas, dict.stats.tkl, dict.matches.minutes]
  return (
    <section className="overflow-x-auto rounded-2xl bg-panel" data-hscroll>
      <table className="w-full border-collapse text-[13px] tabular-nums sm:text-sm">
        <caption className="px-4 pb-1 pt-4 text-left text-base font-semibold">{dict.matches.stats}</caption>
        <thead>
          <tr className="text-[11px] text-mute sm:text-xs">
            <th className="sticky left-0 z-10 bg-panel py-2 pl-3 pr-1 text-left font-medium">{dict.matches.player}</th>
            <th className="px-1 font-medium">{dict.stats.rat}</th>
            {heads.map((head) => (
              <th key={head} className="px-1 font-medium last:pr-3">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {match.players
            .slice()
            .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
            .map((row) => (
              <tr key={row.gamertag} className="border-t border-line text-center">
                <td className="sticky left-0 z-10 bg-panel py-2 pl-3 pr-1 text-left">
                  <button type="button" onClick={() => onOpenPlayer(row.gamertag)} className="flex min-h-11 items-center gap-2 text-left">
                    <PlayerChip ctx={ctx} gamertag={row.gamertag} className="w-6" />
                    <span>
                      <span className="block font-semibold">{shortName(row.gamertag, lang, names.get(row.gamertag))}</span>
                      <span className="block text-xs text-mute">
                        {[row.mom ? dict.matches.motm : '', row.redcards ? `${dict.squad.reds}: ${row.redcards}` : ''].filter(Boolean).join(', ')}
                      </span>
                    </span>
                  </button>
                </td>
                <td className="px-1">
                  <Rating value={row.rating} />
                </td>
                <td className="px-1">{row.goals}</td>
                <td className="px-1">{row.assists}</td>
                <td className="px-1">{row.shots}</td>
                <td className="px-1">
                  {row.passesmade}/{row.passattempts}
                </td>
                <td className="px-1">
                  {row.tacklesmade}/{row.tackleattempts}
                </td>
                <td className="px-1 pr-3">{Math.round(row.secondsPlayed / 60)}'</td>
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  )
}

function Report({ ctx, reaction, text }: { ctx: CardContext; reaction: Reaction; text: string }) {
  const { dict, lang } = ctx
  return (
    <Panel>
      <div className="flex items-center gap-3">
        <RatFace className="h-12 w-12" />
        <div>
          <h2 className="text-base font-semibold">{dict.matches.ratReport}</h2>
          <p className="text-xs text-mute">
            {dict.matches.writtenAt} {formatPragueStamp(reaction.written_at, lang)}
          </p>
        </div>
      </div>
      <div
        className="rat-report mt-4 max-w-prose space-y-3 text-[15px] leading-relaxed"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
      />
    </Panel>
  )
}
