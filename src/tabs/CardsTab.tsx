import { useState } from 'react'
import type { CardContext } from '../components/CardViews'
import { earnedFace, FutCard } from '../components/FutCard'
import { Pager, Segmented } from '../components/Tabs'
import { EmptyState, Headline } from '../components/ui'
import { EARNED_KINDS, realScore, type CardKind, type EarnedKind } from '../lib/cards'
import { scoreText } from '../lib/format'

type View = 'album' | 'rules'
const VIEWS: View[] = ['album', 'rules']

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
  const { cards, dict, lang } = ctx
  const shown = kind === 'all' ? cards : cards.filter((card) => card.kind === kind)
  const chips: (EarnedKind | 'all')[] = ['all', ...EARNED_KINDS]
  return (
    <div>
      <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3" data-hscroll>
        {chips.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={kind === id}
            onClick={() => onKind(id)}
            className="press min-h-11 shrink-0 rounded-full bg-panel px-4 text-sm font-semibold text-mute aria-pressed:bg-raised aria-pressed:text-ink"
          >
            {id === 'all' ? dict.cards.all : dict.cards.kinds[id].name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <EmptyState>{dict.cards.empty}</EmptyState> : null}
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((card) => (
          <button key={card.id} type="button" onClick={() => ctx.onOpenCard(card.id)} className="press text-center [contain-intrinsic-size:auto_280px] [content-visibility:auto]">
            <FutCard face={earnedFace(card, lang, dict)} />
            <span className="mt-1 block truncate text-xs text-mute">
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
  const sample = (kind: CardKind) => ({ kind, ovr: null, name: '', position: '', stats: [], label: '' })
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
