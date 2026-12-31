import { SKINS } from '../components/CardArt'
import { PlayerChip, type CardContext } from '../components/CardViews'
import { ChevronIcon } from '../components/icons'
import { Ranking } from '../components/Ranking'
import { EmptyState, Fact, Headline, Panel } from '../components/ui'
import { loc } from '../i18n'
import { formatDate, hashPick, scoreText } from '../lib/format'
import { loreFor } from '../lib/lore'

export function RageTab({
  ctx,
  onOpenMatch,
  onOpenPlayer,
}: {
  ctx: CardContext
  onOpenMatch: (id: string) => void
  onOpenPlayer: (tag: string) => void
}) {
  const { data, lang, dict } = ctx
  const rage = data.report.rage_quits
  const archive = data.report.archive
  const board = rage.per_player
    .slice()
    .sort((a, b) => (b.left_first ?? 0) - (a.left_first ?? 0) || b.dnf_matches - a.dnf_matches)

  const worst = (board[0]?.left_first ?? 0) > 0 ? board[0] : undefined
  const about = (subject: string) => data.jokes.gags.filter((gag) => gag.subject === subject && gag.tags?.some((tag) => tag === 'left' || tag === 'ragequit'))
  const jokes = worst ? about(loreFor(worst.gamertag).subject) : []
  // A new quit brings a new line.
  const joke = hashPick(jokes.length ? jokes : about('club'), String(rage.dnf_losses))

  return (
    <div className="space-y-3">
      <Headline value={rage.points_thrown_away} label={dict.rage.headline}>
        <div className="flex gap-5 text-right">
          <Fact label={dict.rage.dnfLosses}>{rage.dnf_losses}</Fact>
          <Fact label={dict.rage.oppQuits}>{rage.dnf_wins_opponent_quit}</Fact>
        </div>
      </Headline>

      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
        <div className="space-y-3">
          {worst ? (
            <button
              type="button"
              onClick={() => onOpenPlayer(worst.gamertag)}
              className="press block w-full rounded-2xl bg-panel p-4 text-left"
              style={{ backgroundImage: `radial-gradient(120% 90% at 0% 0%, ${SKINS.runaway.glow}40, transparent)` }}
            >
              <span className="flex items-center gap-4">
                <PlayerChip ctx={ctx} gamertag={worst.gamertag} className="w-16" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-loss">{dict.awards.rage}</span>
                  <span className="block text-2xl font-bold leading-tight">{loc(worst.name, lang)}</span>
                  <span className="block text-sm text-mute">
                    {dict.rage.leftFirst}: {worst.left_first}
                  </span>
                </span>
              </span>
              {joke ? <span className="mt-3 block text-[15px] leading-relaxed">{lang === 'ru' ? joke.text_ru : joke.text}</span> : null}
            </button>
          ) : null}

          <Panel>
            <div className="grid grid-cols-3 gap-3">
              <Fact label={dict.rage.ourQuitScore}>
                {archive.our_dnf_actual_goals_for ?? '–'}:{archive.our_dnf_actual_goals_against ?? '–'}
              </Fact>
              <Fact label={dict.rage.oppQuitScore}>
                {archive.opp_dnf_actual_goals_for ?? '–'}:{archive.opp_dnf_actual_goals_against ?? '–'}
              </Fact>
              <Fact label={dict.rage.completedGoals}>
                {archive.goals_for_completed}:{archive.goals_against_completed}
              </Fact>
            </div>
            <p className="mt-4 text-xs text-mute">{dict.rage.dnfNote}</p>
          </Panel>

          {rage.matches.length ? (
            <Panel title={dict.rage.leaderboard}>
              <Ranking
                ctx={ctx}
                onOpenPlayer={onOpenPlayer}
                rows={board.map((row) => ({ ...row, value: row.left_first ?? 0, note: `${dict.rage.dnfSquad}: ${row.dnf_matches}` }))}
              />
            </Panel>
          ) : (
            <EmptyState>{dict.rage.empty}</EmptyState>
          )}
        </div>

        {rage.matches.length ? (
          <section className="space-y-3">
            <h2 className="px-1 pt-2 text-base font-semibold">{dict.rage.timeline}</h2>
            {rage.matches.map((match) => (
              <Panel key={match.matchId}>
                <button type="button" onClick={() => onOpenMatch(match.matchId)} className="press flex w-full items-center gap-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{match.opponent}</span>
                    <span className="block text-xs text-mute">{formatDate(match.date, lang)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-3xl leading-none tabular-nums">{scoreText(match.actual_score ?? match.ea_score)}</span>
                    <span className="block text-xs text-mute">
                      {dict.matches.eaScore} {scoreText(match.ea_score)}
                    </span>
                  </span>
                  <ChevronIcon />
                </button>
                <p className="mt-3 text-sm text-loss">
                  {match.all_left_together
                    ? dict.rage.together
                    : `${dict.rage.leftFirst}: ${match.first_leaver_names.map((name) => loc(name, lang)).join(', ')}`}
                  {match.first_leaver_minute != null ? `, ~${match.first_leaver_minute}'` : ''}
                </p>
                <details className="-mb-3">
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-mute">{dict.rage.everyoneElse}</summary>
                  <ol className="space-y-2.5 pb-3 pt-1">
                  {match.leave_order.map((row) => {
                    const skipped = match.not_played.includes(row.gamertag) || row.secondsPlayed === 0
                    return (
                      <li key={row.gamertag} className="text-sm">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <span>{loc(row.name, lang)}</span>
                          <span className="tabular-nums text-mute">{skipped ? dict.rage.didNotPlay : `~${row.minute}'`}</span>
                        </div>
                        {skipped ? null : (
                          <span className="block h-1.5 rounded-full bg-raised">
                            <span className="block h-1.5 rounded-full bg-loss" style={{ width: `${Math.min(100, (row.minute / 90) * 100)}%` }} />
                          </span>
                        )}
                      </li>
                    )
                  })}
                  </ol>
                </details>
              </Panel>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  )
}
