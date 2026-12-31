import { fill, loc } from '../i18n'
import { isNewCard, NOBODY } from '../lib/me'
import { computeOvr } from '../lib/ovr'
import { weeklyPower } from '../lib/club'
import { loreFor, shortName } from '../lib/lore'
import { CardStrip, PlayerChip, type CardContext } from './CardViews'
import { ChevronIcon } from './icons'
import { Panel, Rating } from './ui'

/** The visitor's own corner of Home. Asks who they are once, then shows how they are doing. */
export function MePanel({ ctx, onPick, onOpenPlayer }: { ctx: CardContext; onPick: (tag: string | null) => void; onOpenPlayer: (tag: string) => void }) {
  const { data, dict, lang, me } = ctx
  if (me === NOBODY) return null
  const player = data.report.players_all.find((item) => item.gamertag === me)

  if (!player) {
    const active = data.report.players_all.filter((item) => item.games > 0)
    return (
      <Panel title={dict.home.whoTitle}>
        <p className="-mt-1 text-sm text-mute">{dict.home.whoText}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {active.map((item) => (
            <button
              key={item.gamertag}
              type="button"
              onClick={() => onPick(item.gamertag)}
              className="press flex min-h-11 flex-col items-center gap-1.5 rounded-xl bg-raised px-2 py-3 text-sm font-semibold"
            >
              <PlayerChip ctx={ctx} gamertag={item.gamertag} className="w-9" />
              {shortName(item.gamertag, lang, item.name)}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => onPick(NOBODY)} className="-mb-2 mt-1 min-h-11 w-full text-sm font-semibold text-mute">
          {dict.home.justWatching}
        </button>
      </Panel>
    )
  }

  const recent = data.report.matches
    .flatMap((match) => {
      const row = match.players.find((item) => item.gamertag === me)
      return row?.rating == null || row.secondsPlayed <= 0 ? [] : [{ id: match.matchId, rating: row.rating }]
    })
    .slice(0, 5)
    .reverse()
  const run = data.report.narrative.player_streaks?.find((item) => item.gamertag === me)
  const lines: [boolean, string, number][] = run
    ? [
        [run.scoring_streak >= 2, dict.home.scoringRun, run.scoring_streak],
        [run.goal_involvement_streak >= 2 && run.goal_involvement_streak > run.scoring_streak, dict.home.involvedRun, run.goal_involvement_streak],
        [run.goal_drought >= 3, dict.home.drought, run.goal_drought],
        [run.first_to_leave_streak >= 2, dict.home.quitRun, run.first_to_leave_streak],
        [run.clean_discipline_streak >= 5, dict.home.cleanRun, run.clean_discipline_streak],
      ]
    : []
  const streaks = lines.filter(([show]) => show).slice(0, 2)
  const place = weeklyPower(data).table.findIndex((row) => row.gamertag === me) + 1
  const fresh = ctx.cards.filter((card) => card.gamertag === me && isNewCard(card))

  return (
    <section className="rounded-2xl bg-panel p-4">
      <button type="button" onClick={() => onOpenPlayer(player.gamertag)} className="press flex w-full items-center gap-4 text-left">
        <PlayerChip ctx={ctx} gamertag={player.gamertag} className="w-14" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-bold">{loc(player.name, lang)}</span>
          <span className="block text-sm text-mute">
            {dict.positions[loreFor(player.gamertag).position]}, {dict.squad.overall.toLowerCase()} OVR {computeOvr(player) ?? '–'}
            {place ? `, ${dict.home.powerShort.toLowerCase()}: ${place}` : ''}
          </span>
        </span>
        <ChevronIcon />
      </button>
      {recent.length ? (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="text-sm text-mute">{dict.home.myForm}</span>
          <span className="flex gap-1">
            {recent.map((row) => (
              <Rating key={row.id} value={row.rating} />
            ))}
          </span>
        </div>
      ) : null}
      {streaks.length ? (
        <ul className="mt-3 space-y-1 text-[15px]">
          {streaks.map(([, text, n]) => (
            <li key={text} className="first-letter:uppercase">
              {fill(text, { n })}
            </li>
          ))}
        </ul>
      ) : null}
      {fresh.length ? (
        <div className="mt-4 border-t border-line pt-3">
          <h2 className="mb-3 text-sm font-semibold text-gold">
            {dict.home.newCards}: {fresh.length}
          </h2>
          <CardStrip ctx={ctx} cards={fresh} caption />
        </div>
      ) : null}
      <button type="button" onClick={() => onPick(null)} className="-mb-3 mt-1 min-h-11 text-sm font-semibold text-mute">
        {dict.home.change}
      </button>
    </section>
  )
}
