import type { CardContext } from '../components/CardViews'
import { eveningDate, recordLine } from '../components/Evening'
import { MatchRow } from '../components/MatchRow'
import { Pager, Segmented } from '../components/Tabs'
import { EmptyState, Headline } from '../components/ui'
import { evenings, goalsText } from '../lib/evening'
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
  const played = evenings(data)
  const eveningOf = new Map(played.flatMap((evening) => evening.matches.map((match) => [match.matchId, evening] as const)))
  const days = new Map<string, Match[]>()
  for (const match of data.report.matches.filter(PASS[filter])) {
    const evening = eveningOf.get(match.matchId)
    const day = evening ? evening.session.session : match.date.split(' ')[0]
    days.set(day, [...(days.get(day) ?? []), match])
  }

  return (
    <div className="space-y-3">
      <Headline value={filter === 'all' ? data.report.archive.matches : data.report.matches.filter(PASS[filter]).length} label={filter === 'all' ? dict.matches.headline : dict.matches[filter]} />
      <Segmented
        label={dict.matches.title}
        items={FILTERS.map((id) => ({ id, label: dict.matches[id] }))}
        active={filter}
        onChange={onFilter}
      />
      <Pager ids={FILTERS} active={filter} onChange={onFilter}>
        <div className="space-y-3">
          {days.size === 0 ? <EmptyState>{dict.matches.empty}</EmptyState> : null}
          {[...days].map(([day, matches]) => {
            const evening = eveningOf.get(matches[0].matchId)
            return (
            <section key={day} className="overflow-hidden rounded-2xl bg-panel pb-1">
              <div className="flex items-baseline justify-between gap-3 px-4 pb-1 pt-3">
                <h2 className="text-sm font-semibold">{evening ? eveningDate(evening, ctx) : formatDate(day, lang)}</h2>
                {evening && filter === 'all' ? (
                  <p className="text-xs tabular-nums text-mute">
                    {recordLine(evening, ctx)}, {goalsText(evening.matches)}
                  </p>
                ) : null}
              </div>
              <div className="rows">
                {matches.map((match) => (
                  <MatchRow key={match.matchId} match={match} ctx={ctx} onOpen={() => onOpen(match.matchId)} />
                ))}
              </div>
            </section>
            )
          })}
        </div>
      </Pager>
    </div>
  )
}
