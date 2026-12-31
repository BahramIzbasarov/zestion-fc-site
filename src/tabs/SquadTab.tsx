import { useState } from 'react'
import { PlayerChip, wornFace, type CardContext } from '../components/CardViews'
import { FutCard } from '../components/FutCard'
import { Pager, Segmented } from '../components/Tabs'
import { Headline, Panel, Rating } from '../components/ui'
import { pct } from '../lib/format'
import { shortName } from '../lib/lore'
import { computeOvr, OVR_FORMULA } from '../lib/ovr'
import { formulaText } from '../lib/words'
import type { PlayerStats } from '../types'

type View = 'cards' | 'table'
const VIEWS: View[] = ['cards', 'table']

type Column = { key: string; label: string; value: (player: PlayerStats) => number | null; show?: (player: PlayerStats) => string }

export function SquadTab({ ctx, onOpen }: { ctx: CardContext; onOpen: (gamertag: string) => void }) {
  const { data, dict } = ctx
  const [view, setView] = useState<View>('cards')
  const ranked = data.report.players_all.slice().sort((a, b) => (computeOvr(b) ?? -1) - (computeOvr(a) ?? -1))
  const active = ranked.filter((player) => player.games > 0)
  // On the cards view the order has to match the number printed on the card.
  const worn = active
    .map((player) => ({ player, ovr: wornFace(ctx, player.gamertag)?.ovr ?? 0 }))
    .sort((a, b) => b.ovr - a.ovr)
  const guests = ranked.filter((player) => player.games === 0)

  const grid = (players: PlayerStats[]) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {players.map((player) => {
        const face = wornFace(ctx, player.gamertag)
        return face ? (
          <button key={player.gamertag} type="button" onClick={() => onOpen(player.gamertag)} className="press">
            <FutCard face={face} />
          </button>
        ) : null
      })}
    </div>
  )

  return (
    <div className="space-y-3">
      <Headline value={worn[0]?.ovr ?? '–'} label={dict.squad.headline} />
      <Segmented label={dict.squad.title} items={VIEWS.map((id) => ({ id, label: dict.squad[id] }))} active={view} onChange={setView} />
      <Pager ids={VIEWS} active={view} onChange={setView}>
        {view === 'cards' ? (
          <div className="space-y-5">
            {grid(worn.map((row) => row.player))}
            {guests.length ? (
              <section>
                <h2 className="mb-3 px-1 text-base font-semibold">{dict.squad.guests}</h2>
                {grid(guests)}
              </section>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <SquadTable ctx={ctx} players={active} onOpen={onOpen} />
            <Panel title={dict.squad.formulaTitle}>
              <p className="max-w-prose text-sm leading-relaxed text-mute">{formulaText(OVR_FORMULA, ctx.lang)}</p>
            </Panel>
          </div>
        )}
      </Pager>
    </div>
  )
}

function SquadTable({ ctx, players, onOpen }: { ctx: CardContext; players: PlayerStats[]; onOpen: (gamertag: string) => void }) {
  const { dict, lang } = ctx
  const columns: Column[] = [
    { key: 'ovr', label: `${dict.squad.overall} OVR`, value: computeOvr },
    { key: 'rating', label: dict.stats.rat, value: (p) => p.avg_rating },
    { key: 'games', label: dict.squad.games, value: (p) => p.games },
    { key: 'goals', label: dict.stats.gls, value: (p) => p.goals },
    { key: 'assists', label: dict.stats.ast, value: (p) => p.assists },
    { key: 'pass', label: dict.squad.pass, value: (p) => p.pass_pct, show: (p) => pct(p.pass_pct) },
    { key: 'tackle', label: dict.squad.tackle, value: (p) => p.tackle_pct, show: (p) => pct(p.tackle_pct) },
    { key: 'motm', label: dict.squad.motm, value: (p) => p.motm },
    { key: 'reds', label: dict.squad.reds, value: (p) => p.red_cards },
  ]
  const [sort, setSort] = useState('ovr')
  const by = columns.find((column) => column.key === sort) ?? columns[0]
  const rows = players.slice().sort((a, b) => (by.value(b) ?? -1) - (by.value(a) ?? -1))
  return (
    <div className="overflow-x-auto rounded-2xl bg-panel" data-hscroll>
      <table className="w-full border-collapse text-sm tabular-nums">
        <thead>
          <tr className="text-xs text-mute">
            <th className="sticky left-0 z-10 bg-panel pl-4 pr-2 text-left font-medium">{dict.matches.player}</th>
            {columns.map((column) => (
              <th key={column.key} aria-sort={sort === column.key ? 'descending' : 'none'} className="whitespace-nowrap font-medium">
                <button type="button" onClick={() => setSort(column.key)} className={`min-h-11 px-3 ${sort === column.key ? 'font-bold text-ink' : ''}`}>
                  {column.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((player) => (
            <tr key={player.gamertag} className="border-t border-line text-center">
              <td className="sticky left-0 z-10 bg-panel py-1.5 pl-4 pr-2">
                <button type="button" onClick={() => onOpen(player.gamertag)} className="flex min-h-11 items-center gap-2 font-semibold">
                  <PlayerChip ctx={ctx} gamertag={player.gamertag} className="w-7" />
                  {shortName(player.gamertag, lang, player.name)}
                </button>
              </td>
              {columns.map((column) => (
                <td key={column.key} className={`px-3 ${sort === column.key ? 'font-bold' : ''}`}>
                  {column.key === 'rating' ? <Rating value={player.avg_rating} /> : column.show ? column.show(player) : (column.value(player) ?? '–')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
