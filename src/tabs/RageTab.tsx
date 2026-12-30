import { EmptyState, Headline, Kicker, Panel } from '../components/ui'
import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { formatDate, scoreText } from '../lib/format'
import type { ClubData, Lang } from '../types'

export function RageTab({ data, lang, dict }: { data: ClubData; lang: Lang; dict: Dict }) {
  const rage = data.report.rage_quits
  const board = rage.per_player
    .slice()
    .sort((a, b) => (b.left_first ?? 0) - (a.left_first ?? 0) || b.dnf_matches - a.dnf_matches)

  return (
    <div className="tab-enter space-y-4">
      <Headline value={rage.points_thrown_away} label={dict.rage.headline} />
      <div className="grid grid-cols-2 gap-3">
        <Panel>
          <Kicker>{dict.rage.dnfLosses}</Kicker>
          <div className="font-display text-4xl">{rage.dnf_losses}</div>
        </Panel>
        <Panel>
          <Kicker>{dict.rage.oppQuits}</Kicker>
          <div className="font-display text-4xl">{rage.dnf_wins_opponent_quit}</div>
        </Panel>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Panel>
          <Kicker>{dict.rage.ourQuitScore}</Kicker>
          <div className="font-display text-4xl">
            {data.report.archive.our_dnf_actual_goals_for ?? '—'}:{data.report.archive.our_dnf_actual_goals_against ?? '—'}
          </div>
        </Panel>
        <Panel>
          <Kicker>{dict.rage.oppQuitScore}</Kicker>
          <div className="font-display text-4xl">
            {data.report.archive.opp_dnf_actual_goals_for ?? '—'}:{data.report.archive.opp_dnf_actual_goals_against ?? '—'}
          </div>
        </Panel>
      </div>
      <Panel>
        <Kicker>{dict.rage.completedGoals}</Kicker>
        <div className="font-display text-4xl">
          {data.report.archive.goals_for_completed}:{data.report.archive.goals_against_completed}
        </div>
        <p className="mt-1 text-xs text-mute">{dict.rage.dnfNote}</p>
      </Panel>

      {rage.matches.length === 0 ? (
        <EmptyState>{dict.rage.empty}</EmptyState>
      ) : (
        <>
          <Panel>
            <Kicker>{dict.rage.leaderboard}</Kicker>
            <ol className="mt-3 space-y-2">
              {board.map((p, i) => (
                <li key={p.gamertag} className="flex items-center justify-between rounded-xl bg-white/4 px-3 py-2">
                  <span>
                    <span className="font-display text-xl text-loss">{i + 1}</span> {loc(p.name, lang)}
                  </span>
                  <span className="text-sm text-mute">
                    {dict.rage.leftFirst} {p.left_first ?? 0} · {dict.rage.dnfSquad} {p.dnf_matches}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>

          <div className="space-y-3">
            <Kicker>{dict.rage.timeline}</Kicker>
            {rage.matches.map((m) => (
              <Panel key={m.matchId}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-2xl uppercase leading-none">{m.opponent}</div>
                    <div className="text-xs text-mute">{formatDate(m.date, lang)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-2xl">{scoreText(m.ea_score)}</div>
                    <div className="text-xs text-mute">
                      {dict.matches.actual} {scoreText(m.actual_score)}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-sm text-loss">
                  {m.all_left_together
                    ? dict.rage.together
                    : `${dict.rage.leftFirst}: ${m.first_leaver_names.map((n) => loc(n, lang)).join(', ')}`}
                  {m.first_leaver_minute != null ? ` · ~${m.first_leaver_minute}'` : ''}
                </p>
                <ol className="mt-3 space-y-2">
                  {m.leave_order.map((row) => {
                    const skipped = m.not_played.includes(row.gamertag) || row.secondsPlayed === 0
                    return (
                      <li key={row.gamertag} className="text-sm">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span className="text-mute">{loc(row.name, lang)}</span>
                          <span className="font-display text-cyan">
                            {skipped ? dict.rage.didNotPlay : `~${row.minute}'`}
                          </span>
                        </div>
                        {skipped ? null : (
                          <span className="block h-1.5 rounded-full bg-white/8">
                            <span
                              className="block h-1.5 rounded-full bg-loss/80"
                              style={{ width: `${Math.min(100, (row.minute / 90) * 100)}%` }}
                            />
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </Panel>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
