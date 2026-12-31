import type { ReactNode } from 'react'
import { loc } from '../i18n'
import type { Localized } from '../types'
import { PlayerChip, type CardContext } from './CardViews'

export interface RankRow {
  gamertag: string
  name: Localized
  value: ReactNode
  note?: ReactNode
}

export function Ranking({ ctx, rows, onOpenPlayer }: { ctx: CardContext; rows: RankRow[]; onOpenPlayer: (tag: string) => void }) {
  return (
    <ol className="rows -mx-4 -mb-2">
      {rows.map((row, index) => (
        <li key={row.gamertag}>
          <button type="button" onClick={() => onOpenPlayer(row.gamertag)} className="press flex min-h-14 w-full items-center gap-3 px-4 py-1.5 text-left">
            <span className="w-4 text-center text-sm tabular-nums text-mute">{index + 1}</span>
            <PlayerChip ctx={ctx} gamertag={row.gamertag} className="w-7" />
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[15px] font-semibold ${row.gamertag === ctx.me ? 'text-gold' : ''}`}>{loc(row.name, ctx.lang)}</span>
              {row.note ? <span className="block text-xs text-mute">{row.note}</span> : null}
            </span>
            <span className="font-display text-2xl tabular-nums">{row.value}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}
