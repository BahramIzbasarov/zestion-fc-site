import { TiltCard, type CardContext } from '../components/CardViews'
import { baseFace } from '../components/FutCard'
import { Ranking } from '../components/Ranking'
import { EmptyState, Panel } from '../components/ui'
import { loc } from '../i18n'
import { ballonRace, movementLabel, weeklyPower } from '../lib/club'
import { formatDate } from '../lib/format'
import { ballonWinnerName, ballonWinnerTag } from '../lib/load'
import type { Lang, RecordItem } from '../types'
import { RecordPair } from './HomeTab'

const RECORD_LABELS: Record<string, { en: string; ru: string }> = {
  biggest_win: { en: 'Biggest win', ru: 'Самая крупная победа' },
  biggest_loss: { en: 'Biggest loss', ru: 'Самое крупное поражение' },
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

function recordDetail(item: RecordItem, lang: Lang): string {
  const bits = [item.name ? loc(item.name, lang) : null, item.opponent, item.score, item.date ? formatDate(item.date, lang) : null].filter(Boolean)
  return bits.join(', ')
}

export function AwardsTab({ ctx, onOpenPlayer }: { ctx: CardContext; onOpenPlayer: (tag: string) => void }) {
  const { data, lang, dict } = ctx
  const awards = data.report.narrative.awards
  const ballon = awards.ballon_drat
  const ballonName = ballonWinnerName(data)
  const winner = data.report.players_all.find((player) => player.gamertag === ballonWinnerTag(data))
  const rage = awards.rage_quitter
  const others = Object.entries(awards).filter(([key]) => key !== 'ballon_drat' && key !== 'rage_quitter')
  const power = weeklyPower(data)

  return (
    <div className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4 lg:space-y-0">
      <div className="space-y-3">
        {ballonName ? (
          <section className="rounded-2xl bg-panel bg-[radial-gradient(120%_70%_at_50%_0%,#f2b90f40,transparent)] p-4 text-center">
            {winner ? <TiltCard face={baseFace(winner, 'ballon', lang, dict)} className="mx-auto w-52" /> : null}
            <h2 className="mt-3 text-sm text-mute">{ballon?.title ? loc(ballon.title, lang) : dict.awards.ballon}</h2>
            <p className="text-2xl font-bold">{winner ? loc(winner.name, lang) : ballonName}</p>
            <p className="mt-1 text-sm text-mute">{data.awards?.ballonDRat?.detail ?? ballon?.holders[0]?.detail}</p>
          </section>
        ) : (
          <EmptyState>{dict.awards.empty}</EmptyState>
        )}

        <Panel title={dict.home.ballonRace}>
          <Ranking ctx={ctx} onOpenPlayer={onOpenPlayer} rows={ballonRace(data).map((row) => ({ ...row, value: row.score.toFixed(2) }))} />
          <p className="mt-5 text-xs leading-relaxed text-mute">
            {dict.awards.formula}: {ballon?.formula}
          </p>
        </Panel>

        <Panel title={dict.awards.power} aside={`${dict.awards.week} ${power.week}`}>
          <Ranking
            ctx={ctx}
            onOpenPlayer={onOpenPlayer}
            rows={power.table.map((row) => ({ ...row, value: row.score.toFixed(2), note: movementLabel(row.movement) }))}
          />
          <p className="mt-5 text-xs leading-relaxed text-mute">{data.report.narrative.power_rankings.formula}</p>
        </Panel>
      </div>

      <div className="space-y-3">
        <section className="rows rounded-2xl bg-panel">
          {rage?.holders[0] ? (
            <div className="px-4 py-3">
              <h2 className="text-sm text-mute">{dict.awards.rage}</h2>
              <p className="text-lg font-semibold text-loss">{loc(rage.holders[0].name, lang)}</p>
              <p className="text-sm text-mute">{rage.holders[0].detail}</p>
            </div>
          ) : null}
          {others.map(([key, award]) => (
            <div key={key} className="px-4 py-3">
              <h2 className="text-sm text-mute">{loc(award.title, lang)}</h2>
              <p className="text-lg font-semibold">{award.holders[0] ? loc(award.holders[0].name, lang) : '–'}</p>
              <p className="text-sm text-mute">{award.holders[0]?.detail}</p>
            </div>
          ))}
        </section>

        <RecordPair ctx={ctx} />

        <Panel title={dict.awards.records}>
          <ul className="rows -mx-4 -mb-2">
            {Object.entries(data.report.narrative.records ?? {}).map(([key, item]) => (
              <li key={key} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold">{RECORD_LABELS[key]?.[lang] ?? key}</div>
                  <div className="text-sm text-mute">{recordDetail(item, lang)}</div>
                </div>
                <div className="font-display text-3xl tabular-nums">{item.value}</div>
              </li>
            ))}
          </ul>
        </Panel>

        <img src="/lore/zestion-sun-sm.webp" alt="The Zestion Sun" loading="lazy" className="w-full rounded-2xl" />
      </div>
    </div>
  )
}
