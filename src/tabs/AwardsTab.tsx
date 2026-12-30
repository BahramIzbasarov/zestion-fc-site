import { EmptyState, Headline, Kicker, Panel } from '../components/ui'
import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { ballonRace, biggestDefeat, biggestWin, movementLabel, recordScore, weeklyPower } from '../lib/club'
import { formatDate } from '../lib/format'
import { ballonWinnerName, ballonWinnerTag } from '../lib/load'
import type { ClubData, Lang, RecordItem } from '../types'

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
  const bits = [item.name ? loc(item.name, lang) : null, item.opponent, item.score, item.date].filter(Boolean)
  return bits.join(' · ')
}

export function AwardsTab({ data, lang, dict }: { data: ClubData; lang: Lang; dict: Dict }) {
  const awards = data.report.narrative.awards
  const ballon = awards.ballon_drat
  const ballonName = ballonWinnerName(data)
  const ballonTag = ballonWinnerTag(data)
  const ballonPlayer = data.report.players_all.find((p) => p.gamertag === ballonTag)
  const ballonDetail = data.awards?.ballonDRat?.detail ?? ballon?.holders[0]?.detail
  const rage = awards.rage_quitter
  const others = Object.entries(awards).filter(([key]) => key !== 'ballon_drat' && key !== 'rage_quitter')
  const power = weeklyPower(data)
  const race = ballonRace(data)
  const winRecord = biggestWin(data.report)
  const defeatRecord = biggestDefeat(data.report)
  const records = data.report.narrative.records

  return (
    <div className="tab-enter space-y-4">
      <Headline value={ballonPlayer ? loc(ballonPlayer.name, lang) : (ballonName ?? '—')} label={dict.awards.ballon} />

      {ballonName ? (
        <Panel className="glow-gold border-gold/30">
          <Kicker>{ballon?.title ? loc(ballon.title, lang) : dict.awards.ballon}</Kicker>
          <div className="mt-1 font-display text-4xl uppercase text-gold">
            {ballonPlayer ? loc(ballonPlayer.name, lang) : ballonName}
          </div>
          <p className="mt-1 text-sm text-mute">{ballonDetail}</p>
          <p className="mt-2 text-xs text-mute">
            {dict.awards.formula}: {ballon?.formula}
          </p>
        </Panel>
      ) : (
        <EmptyState>{dict.awards.empty}</EmptyState>
      )}

      {race.length ? (
        <Panel>
          <Kicker>
            {dict.awards.ballon} · {dict.awards.race}
          </Kicker>
          <ol className="mt-3 space-y-2">
            {race.map((row, index) => (
              <li key={row.gamertag} className="flex items-center justify-between gap-3">
                <span>
                  <span className="font-display text-xl text-gold">{index + 1}</span> {loc(row.name, lang)}
                </span>
                <span className="font-display text-xl">{row.score.toFixed(2)}</span>
              </li>
            ))}
          </ol>
        </Panel>
      ) : null}

      {winRecord || defeatRecord ? (
        <div className="grid grid-cols-2 gap-3">
          {winRecord ? (
            <Panel>
              <Kicker>{dict.awards.biggestWin}</Kicker>
              <div className="font-display text-4xl text-win">{recordScore(winRecord)}</div>
              <p className="mt-1 text-sm text-mute">
                {winRecord.opponent}
                {winRecord.date ? ` · ${formatDate(winRecord.date, lang)}` : ''}
              </p>
            </Panel>
          ) : null}
          {defeatRecord ? (
            <Panel>
              <Kicker>{dict.awards.biggestDefeat}</Kicker>
              <div className="font-display text-4xl text-loss">{recordScore(defeatRecord)}</div>
              <p className="mt-1 text-sm text-mute">
                {defeatRecord.opponent}
                {defeatRecord.date ? ` · ${formatDate(defeatRecord.date, lang)}` : ''}
              </p>
            </Panel>
          ) : null}
        </div>
      ) : null}

      {rage?.holders[0] ? (
        <Panel className="border-loss/30">
          <Kicker>{dict.awards.rage}</Kicker>
          <div className="mt-1 font-display text-4xl uppercase text-loss">{loc(rage.holders[0].name, lang)}</div>
          <p className="mt-1 text-sm text-mute">{rage.holders[0].detail}</p>
        </Panel>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2">
        {others.map(([key, award]) => (
          <Panel key={key}>
            <Kicker>{loc(award.title, lang)}</Kicker>
            <div className="mt-1 font-display text-2xl uppercase">{award.holders[0] ? loc(award.holders[0].name, lang) : '—'}</div>
            <p className="text-sm text-mute">{award.holders[0]?.detail}</p>
          </Panel>
        ))}
      </div>

      <div>
        <Kicker>{dict.awards.records}</Kicker>
        <div className="mt-2 grid gap-2">
          {Object.entries(records ?? {}).map(([key, item]) => (
            <Panel key={key} className="flex items-center justify-between gap-3 py-3">
              <div>
                <div className="text-sm text-mute">{RECORD_LABELS[key]?.[lang] ?? key}</div>
                <div className="text-xs text-mute">{recordDetail(item, lang)}</div>
              </div>
              <div className="font-display text-3xl text-cyan">{item.value}</div>
            </Panel>
          ))}
        </div>
      </div>

      <Panel>
        <Kicker>
          {dict.awards.power} · {dict.awards.week} {power.week}
        </Kicker>
        <ol className="mt-3 space-y-2">
          {power.table.map((row) => (
            <li key={row.gamertag} className="flex items-center justify-between gap-3">
              <span>
                <span className="font-display text-xl text-gold">{row.rank}</span> {loc(row.name, lang)}
              </span>
              <span className="text-right">
                <span className="font-display text-xl">{row.score.toFixed(2)}</span>
                {row.movement != null ? <span className="ml-2 text-xs text-mute">{movementLabel(row.movement)}</span> : null}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-mute">{data.report.narrative.power_rankings.formula}</p>
      </Panel>

      <img src="/lore/zestion-sun-sm.webp" alt="The Zestion Sun" className="w-full rounded-2xl" />
    </div>
  )
}
