import { lazy, Suspense } from 'react'
import type { CardContext } from '../components/CardViews'
import { Fact, Headline, Panel, ResultChip } from '../components/ui'
import { formatDate } from '../lib/format'

const RivalsChart = lazy(() => import('../components/Charts').then((module) => ({ default: module.RivalsChart })))

const signed = (value: number) => (value > 0 ? `+${value}` : String(value))

export function OpponentsTab({ ctx, onOpenMatch }: { ctx: CardContext; onOpenMatch: (id: string) => void }) {
  const { data, lang, dict } = ctx
  const opp = data.report.opponents
  const points = opp.matches
    .slice()
    .reverse()
    .map((match) => ({
      id: match.matchId,
      label: `${match.opponent}, ${formatDate(match.date, lang)}`,
      us: match.our_skill_rating,
      them: match.opponent_skill_rating,
    }))
  const toughest = opp.per_opponent
    .slice()
    .sort((a, b) => b.opponent_skill_rating - a.opponent_skill_rating)
    .slice(0, 5)
  // Ratings for fresh matches arrive later. A list of dashes helps nobody.
  const rated = opp.matches.filter((match) => match.opponent_skill_rating != null).slice(0, 6)
  const series = [
    { label: dict.club, color: '#c98f00' },
    { label: dict.tabs.opponents, color: '#4d8dff' },
  ]

  return (
    <div className="space-y-3">
      <Headline value={opp.our_skill_rating_latest} label={dict.opponents.headline}>
        <div className="flex gap-5 text-right">
          <Fact label={dict.opponents.vsMedian}>{opp.distribution.opponent_rating_median}</Fact>
          <Fact label={dict.opponents.gap}>{signed(opp.distribution.gap_median)}</Fact>
        </div>
      </Headline>

      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
        <div className="space-y-3">
          <Panel title={dict.opponents.chart}>
            <div className="flex gap-4 text-xs text-mute">
              {series.map((item) => (
                <span key={item.label} className="flex items-center gap-2">
                  <span className="h-0.5 w-4" style={{ background: item.color }} />
                  {item.label}
                </span>
              ))}
            </div>
            <div className="mt-2 h-56">
              <Suspense fallback={null}>
                <RivalsChart points={points} us={series[0].label} them={series[1].label} />
              </Suspense>
            </div>
            {opp.approximate_matches > 0 ? <p className="mt-2 text-xs text-mute">{dict.opponents.approx}</p> : null}
          </Panel>

          <Panel title={dict.opponents.bands} aside={dict.opponents.pts}>
            <div className="space-y-5">
              {(['stronger', 'similar', 'weaker'] as const).map((key) => {
                const row = opp.bands[key]
                const parts = [
                  { id: 'win', n: row.wins + row.opponent_dnf_quits, label: dict.result.winLong, bg: 'bg-win' },
                  { id: 'draw', n: row.draws, label: dict.result.drawLong, bg: 'bg-draw' },
                  { id: 'loss', n: row.losses, label: dict.result.lossLong, bg: 'bg-loss' },
                  { id: 'dnf', n: row.our_dnf_quits, label: dict.result.dnfLossLong, bg: 'bg-black ring-1 ring-inset ring-loss' },
                ].filter((part) => part.n > 0)
                return (
                  <div key={key}>
                    <div className="flex items-end justify-between">
                      <h3 className="text-[15px] font-semibold">
                        {dict.opponents[key]} <span className="text-sm font-normal text-mute">{row.matches} ({row.share_pct}%)</span>
                      </h3>
                      <span className="font-display text-3xl leading-none tabular-nums">{row.points_per_match.toFixed(2)}</span>
                    </div>
                    <div className="mt-2 flex gap-0.5">
                      {parts.map((part) => (
                        <span key={part.id} className={`h-2 rounded-sm ${part.bg}`} style={{ flexGrow: part.n }} />
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs text-mute">{parts.map((part) => `${part.label} ${part.n}`).join(', ')}</p>
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel title={dict.opponents.toughest}>
            <ul className="rows -mx-4 -mb-2">
              {toughest.map((row) => (
                <li key={row.opponent_id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-semibold">{row.opponent}</div>
                    <div className="text-xs text-mute">
                      {dict.opponents.gap} {signed(row.rating_gap)}
                      {', '}
                      {row.record.wins + row.record.opponent_dnf_quits}
                      {dict.result.win} {row.record.draws}
                      {dict.result.draw} {row.record.losses + row.record.our_dnf_quits}
                      {dict.result.loss}
                    </div>
                  </div>
                  <span className="font-display text-2xl tabular-nums">{row.opponent_skill_rating}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title={dict.opponents.latestRated} aside={dict.opponents.rating}>
            <ul className="rows -mx-4 -mb-2">
              {rated.map((match) => (
                <li key={match.matchId}>
                  <button type="button" onClick={() => onOpenMatch(match.matchId)} className="press flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left">
                    <ResultChip result={match.result} dict={dict} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{match.opponent}</span>
                      <span className="block text-xs text-mute">{formatDate(match.date, lang)}</span>
                    </span>
                    <span className="font-display text-2xl tabular-nums">
                      {match.approximate ? '~' : ''}
                      {match.opponent_skill_rating}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title={dict.opponents.sample}>
            <p className="text-sm leading-relaxed text-mute">
              {opp.rage_quit_clustering.verdict === 'insufficient_sample' ? dict.opponents.insufficient : opp.rage_quit_clustering.verdict}{' '}
              {dict.matches.headline}: {opp.rage_quit_clustering.sample_matches}. {dict.rage.dnfLosses}: {opp.rage_quit_clustering.sample_quits}.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
