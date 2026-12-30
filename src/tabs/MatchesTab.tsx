import type { CardContext } from '../components/CardViews'
import { MatchRow } from '../components/MatchRow'
import { Pager, Segmented } from '../components/Tabs'
import { EmptyState, Headline } from '../components/ui'
import { formatDate, isWin } from '../lib/format'
import type { Match } from '../types'

export type MatchFilter = 'all' | 'wins' | 'losses' | 'rage'
const FILTERS: MatchFilter[] = ['all', 'wins', 'losses', 'rage']

const PASS: Record<MatchFilter, (match: Match) => boolean> = {
  all: () => true,
  wins: (match) => isWin(match.result),
  losses: (match) => match.result === 'loss',
  rage: (match) => match.result === 'dnf_loss',
}

export function MatchesTab({
  ctx,
  filter,
  onFilter,
  onOpen,
}: {
  ctx: CardContext
  filter: MatchFilter
  onFilter: (filter: MatchFilter) => void
  onOpen: (id: string) => void
}) {
  const { data, dict, lang } = ctx
  const days = new Map<string, Match[]>()
  for (const match of data.report.matches.filter(PASS[filter])) {
    const day = match.date.split(' ')[0]
    days.set(day, [...(days.get(day) ?? []), match])
  }

  return (
    <div className="space-y-3">
      <Headline value={data.report.archive.matches} label={dict.matches.headline} />
      <Segmented
        label={dict.matches.title}
        items={FILTERS.map((id) => ({ id, label: dict.matches[id] }))}
        active={filter}
        onChange={onFilter}
      />
      <Pager ids={FILTERS} active={filter} onChange={onFilter}>
        <div className="space-y-3">
          {days.size === 0 ? <EmptyState>{dict.matches.empty}</EmptyState> : null}
          {[...days].map(([day, matches]) => (
            <section key={day} className="overflow-hidden rounded-2xl bg-panel pb-1">
              <h2 className="px-4 pb-1 pt-3 text-sm font-semibold">{formatDate(day, lang)}</h2>
              <div className="rows">
                {matches.map((match) => (
                  <MatchRow key={match.matchId} match={match} ctx={ctx} onOpen={() => onOpen(match.matchId)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </Pager>
    </div>
  )
}
