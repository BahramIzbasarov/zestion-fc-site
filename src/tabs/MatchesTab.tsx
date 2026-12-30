import { useMemo, useState } from 'react'
import { EmptyState, Headline, Panel, ResultChip } from '../components/ui'
import type { Dict } from '../i18n'
import { formatDate, isWin, scoreText } from '../lib/format'
import type { ClubData, Lang, Match } from '../types'

type Filter = 'all' | 'wins' | 'losses' | 'rage'

export function MatchesTab({
  data,
  lang,
  dict,
  onOpen,
}: {
  data: ClubData
  lang: Lang
  dict: Dict
  onOpen: (id: string) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const matches = useMemo(() => {
    const list = data.report.matches
    if (filter === 'wins') return list.filter((m) => isWin(m.result))
    if (filter === 'losses') return list.filter((m) => m.result === 'loss')
    if (filter === 'rage') return list.filter((m) => m.result === 'dnf_loss')
    return list
  }, [data.report.matches, filter])

  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: dict.matches.all },
    { id: 'wins', label: dict.matches.wins },
    { id: 'losses', label: dict.matches.losses },
    { id: 'rage', label: dict.matches.rage },
  ]

  return (
    <div className="tab-enter space-y-4">
      <Headline value={data.report.archive.matches} label={dict.matches.headline} />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-3 py-1.5 font-display text-sm uppercase tracking-wider ${
              filter === f.id ? 'bg-cyan text-navy' : 'border border-white/15 text-mute'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {matches.length === 0 ? (
        <EmptyState>{dict.matches.empty}</EmptyState>
      ) : (
        <div className="space-y-2">
          {matches.map((m) => (
            <MatchRow key={m.matchId} match={m} lang={lang} dict={dict} onOpen={() => onOpen(m.matchId)} />
          ))}
        </div>
      )}
    </div>
  )
}

function MatchRow({
  match,
  lang,
  dict,
  onOpen,
}: {
  match: Match
  lang: Lang
  dict: Dict
  onOpen: () => void
}) {
  return (
    <button type="button" onClick={onOpen} className="block w-full text-left">
      <Panel className="flex items-center justify-between gap-3 py-3">
        <div className="min-w-0">
          <div className="truncate font-display text-2xl uppercase leading-none">{match.opponent}</div>
          <div className="mt-1 text-xs text-mute">{formatDate(match.date, lang)}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <div className="font-display text-3xl leading-none">{scoreText(match.ea_score)}</div>
            {match.actual_score && (match.actual_score[0] !== match.ea_score[0] || match.actual_score[1] !== match.ea_score[1]) ? (
              <div className="text-[11px] text-mute">
                {dict.matches.actual} {scoreText(match.actual_score)}
              </div>
            ) : null}
          </div>
          <ResultChip result={match.result} dict={dict} />
        </div>
      </Panel>
    </button>
  )
}
