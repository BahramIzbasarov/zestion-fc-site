import { useState } from 'react'
import { computeOvr } from '../lib/ovr'
import { shortName } from '../lib/lore'
import { isWin } from '../lib/format'
import type { Match, PlayerStats } from '../types'
import { PlayerChip, type CardContext } from './CardViews'
import { Panel } from './ui'

interface Row {
  label: string
  value: (player: PlayerStats) => number | null
  digits?: number
  unit?: string
  fewer?: boolean
}

const tookPart = (match: Match, tag: string) => match.players.some((row) => row.gamertag === tag && row.secondsPlayed > 0)

/** This player against a teammate, one number per line. */
export function Compare({ ctx, player }: { ctx: CardContext; player: PlayerStats }) {
  const { data, dict, lang, me } = ctx
  const others = data.report.players_all.filter((item) => item.games > 0 && item.gamertag !== player.gamertag)
  const [picked, setPicked] = useState(me)
  const rival = others.find((item) => item.gamertag === picked) ?? others[0]
  if (!rival) return null

  const { squad } = dict
  const rows: Row[] = [
    { label: `${squad.overall} OVR`, value: computeOvr },
    { label: squad.rating, value: (p) => p.avg_rating, digits: 2 },
    { label: squad.goalsPerGame, value: (p) => p.goals / p.games, digits: 2 },
    { label: squad.assistsPerGame, value: (p) => p.assists / p.games, digits: 2 },
    { label: squad.shots, value: (p) => p.shot_conversion_pct, unit: '%' },
    { label: squad.pass, value: (p) => p.pass_pct, unit: '%' },
    { label: squad.tackle, value: (p) => p.tackle_pct, unit: '%' },
    { label: squad.motm, value: (p) => p.motm },
    { label: squad.cardsEarned, value: (p) => ctx.cards.filter((card) => card.gamertag === p.gamertag).length },
    { label: `${squad.reds}, ${squad.fewer}`, value: (p) => p.red_cards, fewer: true },
  ]
  const lines = rows.map((row) => {
    // Compare what is printed, so two equal numbers never show a winner.
    const pair = [player, rival].map((item) => {
      const value = row.value(item)
      return value == null ? null : Number(value.toFixed(row.digits ?? 0))
    })
    const [a, b] = pair
    const lead = a == null || b == null || a === b ? 0 : a > b !== Boolean(row.fewer) ? 1 : -1
    return { ...row, pair, lead }
  })
  const wins = [lines.filter((line) => line.lead > 0).length, lines.filter((line) => line.lead < 0).length]
  const together = data.report.matches.filter((match) => tookPart(match, player.gamertag) && tookPart(match, rival.gamertag))
  const show = (value: number | null, row: Row) => (value == null ? '–' : `${value.toFixed(row.digits ?? 0)}${row.unit ?? ''}`)

  return (
    <div className="space-y-3">
      <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label={squad.compareWith} data-hscroll>
        {others.map((item) => (
          <button
            key={item.gamertag}
            type="button"
            aria-pressed={item.gamertag === rival.gamertag}
            onClick={() => setPicked(item.gamertag)}
            className="press min-h-11 shrink-0 rounded-full bg-panel px-4 text-sm font-semibold text-mute aria-pressed:bg-ink aria-pressed:text-black"
          >
            {shortName(item.gamertag, lang, item.name)}
          </button>
        ))}
      </div>
      <Panel>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {[player, rival].map((item, side) => (
            <div key={item.gamertag} className={`flex flex-col items-center gap-1.5 text-sm font-semibold ${side ? 'order-3' : ''}`}>
              <PlayerChip ctx={ctx} gamertag={item.gamertag} className="w-12" />
              {shortName(item.gamertag, lang, item.name)}
            </div>
          ))}
          <div className="order-2 font-display text-5xl leading-none tabular-nums">
            {wins[0]}
            <span className="px-1 text-mute">:</span>
            {wins[1]}
          </div>
        </div>
        <ul className="mt-4 space-y-3 border-t border-line pt-4">
          {lines.map((line) => {
            const [a, b] = line.pair
            const total = (a ?? 0) + (b ?? 0)
            const share = total ? ((a ?? 0) / total) * 100 : 50
            return (
              <li key={line.label}>
                <div className="grid grid-cols-[3.5rem_1fr_3.5rem] items-baseline text-[15px] tabular-nums">
                  <span className={line.lead > 0 ? 'font-bold' : 'text-mute'}>{show(a, line)}</span>
                  <span className="text-center text-xs text-mute">{line.label}</span>
                  <span className={`text-right ${line.lead < 0 ? 'font-bold' : 'text-mute'}`}>{show(b, line)}</span>
                </div>
                <div className="mt-1 flex gap-0.5" aria-hidden>
                  <span className={`h-1.5 rounded-sm ${line.lead > 0 ? 'bg-gold' : 'bg-line'}`} style={{ width: `${share}%` }} />
                  <span className={`h-1.5 flex-1 rounded-sm ${line.lead < 0 ? 'bg-gold' : 'bg-line'}`} />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 border-t border-line pt-3 text-sm text-mute">
          {squad.together}: {together.length}, {squad.togetherWon}: {together.filter((match) => isWin(match.result)).length}
        </p>
      </Panel>
    </div>
  )
}
