import { useState } from 'react'
import type { CardContext } from '../components/CardViews'
import { earnedFace, FutCard } from '../components/FutCard'
import { Pager, Segmented } from '../components/Tabs'
import { Headline, Panel } from '../components/ui'
import { EARNED_KINDS, realScore, type CardKind, type EarnedKind } from '../lib/cards'
import { scoreText } from '../lib/format'
import { shortName } from '../lib/lore'
import { isNewCard } from '../lib/me'

type View = 'album' | 'rules'
const VIEWS: View[] = ['album', 'rules']

const sample = (kind: CardKind) => ({ kind, ovr: null, name: '', position: '', stats: [], label: '' })

export function CardsTab({ ctx }: { ctx: CardContext }) {
  const { cards, dict } = ctx
  const [view, setView] = useState<View>('album')
  const [kind, setKind] = useState<EarnedKind | 'all'>('all')
  const pick = (next: EarnedKind | 'all') => {
    setKind(next)
    setView('album')
  }

  return (
    <div className="space-y-3">
      <Headline value={cards.length} label={dict.cards.earned} />
      <Segmented label={dict.cards.title} items={VIEWS.map((id) => ({ id, label: dict.cards[id] }))} active={view} onChange={setView} />
      <Pager ids={VIEWS} active={view} onChange={setView}>
        {view === 'album' ? <Album ctx={ctx} kind={kind} onKind={setKind} /> : <Rules ctx={ctx} onPick={pick} />}
      </Pager>
    </div>
  )
}

function Album({ ctx, kind, onKind }: { ctx: CardContext; kind: EarnedKind | 'all'; onKind: (kind: EarnedKind | 'all') => void }) {
  const { data, dict, lang, me } = ctx
  const [owner, setOwner] = useState('all')
  // The visitor's own album comes first in the row.
  const players = data.report.players_all
    .filter((player) => player.games > 0)
    .sort((a, b) => Number(b.gamertag === me) - Number(a.gamertag === me))
  const mine = owner === 'all' ? ctx.cards : ctx.cards.filter((card) => card.gamertag === owner)
  const shown = kind === 'all' ? mine : mine.filter((card) => card.kind === kind)
  const counts = new Map(EARNED_KINDS.map((id) => [id, mine.filter((card) => card.kind === id).length]))
  const open = [...counts.values()].filter(Boolean).length

  return (
    <div>
      <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3" role="group" aria-label={dict.tabs.squad} data-hscroll>
        {[{ id: 'all', label: dict.cards.everyone }, ...players.map((player) => ({ id: player.gamertag, label: shortName(player.gamertag, lang, player.name) }))].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={owner === item.id}
            onClick={() => setOwner(item.id)}
            className="press min-h-11 shrink-0 rounded-full bg-panel px-4 text-sm font-semibold text-mute aria-pressed:bg-ink aria-pressed:text-black"
          >
            {item.label}
          </button>
        ))}
      </div>

      <Panel title={dict.cards.collection} aside={`${open}/${EARNED_KINDS.length}`} className="mb-5">
        <div className="-mx-2 grid grid-cols-5 gap-y-1">
          {EARNED_KINDS.map((id) => {
            const count = counts.get(id) ?? 0
            return (
              <button
                key={id}
                type="button"
                aria-pressed={kind === id}
                onClick={() => onKind(kind === id ? 'all' : id)}
                className="press flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-[11px] leading-tight text-mute aria-pressed:bg-raised aria-pressed:text-ink"
              >
                <span className={`relative w-10 ${count ? '' : 'opacity-25 grayscale'}`}>
                  <FutCard face={sample(id)} mini />
                  {count ? <span className="absolute inset-0 grid place-items-center pb-1 font-display text-lg text-white [text-shadow:0_0_4px_#000,0_0_4px_#000]">{count}</span> : null}
                </span>
                {dict.cards.kinds[id].name}
              </button>
            )
          })}
        </div>
        {kind === 'all' ? null : (
          <p className="mt-3 border-t border-line pt-3 text-sm leading-snug text-mute">
            <span className="font-semibold text-ink">{counts.get(kind) ? dict.cards.kinds[kind].name : dict.cards.locked}.</span> {dict.cards.kinds[kind].rule}
          </p>
        )}
      </Panel>

      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((card) => (
          <button key={card.id} type="button" onClick={() => ctx.onOpenCard(card.id)} className="press text-center [contain-intrinsic-size:auto_280px] [content-visibility:auto]">
            <FutCard face={earnedFace(card, lang, dict)} />
            <span className="mt-1 block truncate text-xs text-mute">
              {isNewCard(card) ? <span className="font-semibold text-gold">{dict.cards.fresh} </span> : null}
              {card.match.opponent} {scoreText(realScore(card.match))}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Rules({ ctx, onPick }: { ctx: CardContext; onPick: (kind: EarnedKind) => void }) {
  const { cards, dict } = ctx
  return (
    <div className="space-y-3">
      <p className="px-1 text-sm leading-relaxed text-mute">{dict.cards.onePerMatch}</p>
      <ul className="rows overflow-hidden rounded-2xl bg-panel">
        {EARNED_KINDS.map((kind) => (
          <li key={kind}>
            <button type="button" onClick={() => onPick(kind)} className="press flex w-full items-center gap-4 px-4 py-3 text-left">
              <FutCard face={sample(kind)} mini className="w-11 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{dict.cards.kinds[kind].name}</span>
                <span className="block text-sm leading-snug text-mute">{dict.cards.kinds[kind].rule}</span>
              </span>
              <span className="font-display text-3xl tabular-nums" aria-label={dict.cards.count}>
                {cards.filter((card) => card.kind === kind).length}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
