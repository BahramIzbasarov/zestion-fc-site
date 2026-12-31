import { PlayerChip, TiltCard, type CardContext } from '../components/CardViews'
import { baseFace } from '../components/FutCard'
import { ChevronIcon } from '../components/icons'
import { Ranking } from '../components/Ranking'
import { EmptyState, Fact, Formula, Panel } from '../components/ui'
import { loc } from '../i18n'
import { ballonRace, biggestDefeat, biggestWin, movementLabel, recordScore, weeklyPower } from '../lib/club'
import { formatDate } from '../lib/format'
import { ballonWinnerName, ballonWinnerTag } from '../lib/load'
import { shortName } from '../lib/lore'
import { awardDetail, awardTitle, formulaText, weekDays } from '../lib/words'
import type { Lang, RecordItem } from '../types'

const RECORD_LABELS: Record<string, { en: string; ru: string }> = {
  most_goals_by_player: { en: 'Most goals in a match', ru: 'Больше всех голов за матч' },
  most_goal_contributions_by_player: { en: 'Most goal contributions', ru: 'Больше всех гол+пас' },
  highest_rating: { en: 'Highest rating', ru: 'Лучший рейтинг' },
  most_assists_by_player: { en: 'Most assists in a match', ru: 'Больше всех передач' },
  highest_scoring_match: { en: 'Highest-scoring match', ru: 'Самый результативный матч' },
  strongest_opponent_beaten: { en: 'Strongest opponent beaten', ru: 'Самый сильный обыгранный' },
  fastest_rage_quit: { en: 'Fastest rage-quit', ru: 'Самый быстрый лив' },
  latest_rage_quit: { en: 'Latest rage-quit', ru: 'Самый поздний лив' },
  longest_win_streak: { en: 'Longest win streak', ru: 'Самая длинная серия побед' },
  longest_unbeaten_run: { en: 'Longest unbeaten run', ru: 'Самая длинная серия без поражений' },
}
/** Shown big above the list. */
const BIGGEST = ['biggest_win', 'biggest_loss']

function recordDetail(item: RecordItem, lang: Lang): string {
  return [item.name ? loc(item.name, lang) : null, item.opponent, item.score ? recordScore(item) : null, item.date ? formatDate(item.date, lang) : null]
    .filter(Boolean)
    .join(', ')
}

function RecordPair({ ctx, onOpenMatch }: { ctx: CardContext; onOpenMatch: (id: string) => void }) {
  const { report } = ctx.data
  const pairs: [RecordItem | null, string, string][] = [
    [biggestWin(report), ctx.dict.home.biggestWin, 'text-win'],
    [biggestDefeat(report), ctx.dict.home.biggestDefeat, 'text-loss'],
  ]
  if (!pairs.some(([item]) => item)) return null
  return (
    <div className="grid grid-cols-2 gap-3">
      {pairs.map(([item, label, tone]) =>
        item ? (
          <button
            key={label}
            type="button"
            disabled={!item.matchId}
            onClick={() => item.matchId && onOpenMatch(item.matchId)}
            className="press rounded-2xl bg-panel p-4 text-left"
          >
            <Fact label={label} tone={tone}>
              {recordScore(item)}
              <span className="mt-1 block truncate font-sans text-sm font-semibold text-ink">{item.opponent}</span>
              {item.date ? <span className="block font-sans text-xs font-normal text-mute">{formatDate(item.date, ctx.lang)}</span> : null}
            </Fact>
          </button>
        ) : null,
      )}
    </div>
  )
}

export function AwardsTab({
  ctx,
  onOpenMatch,
  onOpenPlayer,
}: {
  ctx: CardContext
  onOpenMatch: (id: string) => void
  onOpenPlayer: (tag: string) => void
}) {
  const { data, lang, dict } = ctx
  const awards = data.report.narrative.awards
  const ballon = awards.ballon_drat
  const ballonName = ballonWinnerName(data)
  const winner = data.report.players_all.find((player) => player.gamertag === ballonWinnerTag(data))
  const holder = ballon?.holders.find((row) => row.gamertag === winner?.gamertag)
  const others = Object.entries(awards).filter(([key, award]) => key !== 'ballon_drat' && award.holders.length)
  const power = weeklyPower(data)
  const records = Object.entries(data.report.narrative.records ?? {}).filter(([key]) => !BIGGEST.includes(key))

  return (
    <div className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
      <div className="space-y-3">
        {ballonName ? (
          <section className="rounded-2xl bg-panel bg-[radial-gradient(120%_70%_at_50%_0%,#f2b90f40,transparent)] p-4 text-center">
            {winner ? <TiltCard face={baseFace(winner, 'ballon', lang, dict)} className="mx-auto w-52" /> : null}
            <h2 className="mt-3 text-sm text-mute">{ballon?.title ? loc(ballon.title, lang) : dict.awards.ballon}</h2>
            <p className="text-2xl font-bold">{winner ? loc(winner.name, lang) : ballonName}</p>
            <p className="mt-1 text-sm text-mute">{holder ? awardDetail('ballon_drat', holder, data, dict) : data.awards?.ballonDRat?.detail}</p>
          </section>
        ) : (
          <EmptyState>{dict.awards.empty}</EmptyState>
        )}

        <div className="grid grid-cols-2 gap-3">
          {others.map(([key, award]) => {
            const title = awardTitle(award, lang)
            // Sharing a title means sharing its number, not the number of games.
            const detail = awardDetail(key, award.holders[0], data, dict)
            const shame = key === 'rage_quitter' || key === 'red_menace' || key === 'golden_mustard'
            return (
              <section key={key} className="flex flex-col rounded-2xl bg-panel p-3 last:odd:col-span-2">
                <h2 className={`text-sm font-semibold leading-snug ${shame ? 'text-loss' : 'text-gold'}`}>{title.name}</h2>
                {title.rule ? <p className="text-xs leading-snug text-mute first-letter:uppercase">{title.rule}</p> : null}
                <div className="mt-auto pt-3">
                  {award.holders.map((row) => (
                    <button key={row.gamertag} type="button" onClick={() => onOpenPlayer(row.gamertag)} className="press flex min-h-11 w-full items-center gap-2 text-left">
                      <PlayerChip ctx={ctx} gamertag={row.gamertag} className="w-8" />
                      <span className="truncate text-lg font-bold">{shortName(row.gamertag, lang, row.name)}</span>
                    </button>
                  ))}
                  <p className="mt-1 text-xs leading-snug text-mute">{award.holders.length > 1 ? detail.split(' · ')[0] : detail}</p>
                </div>
              </section>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        <Panel title={dict.home.ballonRace}>
          <Ranking ctx={ctx} onOpenPlayer={onOpenPlayer} rows={ballonRace(data).map((row) => ({ ...row, value: row.score.toFixed(2) }))} />
          <Formula label={dict.awards.formula}>{formulaText(ballon?.formula, lang)}</Formula>
        </Panel>

        <Panel title={dict.awards.power} aside={weekDays(power.week, lang)}>
          <Ranking
            ctx={ctx}
            onOpenPlayer={onOpenPlayer}
            rows={power.table.map((row) => ({ ...row, value: row.score.toFixed(2), note: movementLabel(row.movement) }))}
          />
          <Formula label={dict.awards.formula}>{formulaText(data.report.narrative.power_rankings?.formula, lang)}</Formula>
        </Panel>

        <RecordPair ctx={ctx} onOpenMatch={onOpenMatch} />

        <Panel title={dict.awards.records}>
          <ul className="rows -mx-4 -mb-2">
            {records.map(([key, item]) => {
              const body = (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">{RECORD_LABELS[key]?.[lang] ?? key}</span>
                    <span className="block text-sm text-mute">{recordDetail(item, lang)}</span>
                  </span>
                  <span className="font-display text-3xl tabular-nums">{item.value}</span>
                </>
              )
              const { matchId } = item
              return (
                <li key={key}>
                  {matchId ? (
                    <button type="button" onClick={() => onOpenMatch(matchId)} className="press flex w-full items-center gap-3 px-4 py-3 text-left">
                      {body}
                      <ChevronIcon />
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3 pr-11">{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </Panel>

        <img src="/lore/zestion-sun-sm.webp" alt="The Zestion Sun" loading="lazy" className="w-full rounded-2xl" />
      </div>
    </div>
  )
}
