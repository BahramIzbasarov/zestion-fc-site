import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { ballonRace, biggestDefeat, biggestWin, movementLabel, recordScore, weeklyPower } from '../lib/club'
import { formatDate, scoreText } from '../lib/format'
import type { ClubData, Lang, MatchResult } from '../types'
import { FormStrip, Headline, Kicker, Panel, ResultChip } from '../components/ui'

export function HomeTab({
  data,
  lang,
  dict,
  onOpenMatch,
}: {
  data: ClubData
  lang: Lang
  dict: Dict
  onOpenMatch: (id: string) => void
}) {
  const { report } = data
  const rating = report.opponents.our_skill_rating_latest
  const sequence = report.season.by_type.league?.last_10_sequence ?? report.matches.slice(0, 10).map((m) => m.result)
  const formItems = report.matches.slice(0, sequence.length).map((m, i) => ({
    id: m.matchId,
    result: (sequence[i] ?? m.result) as MatchResult,
    title: `${m.opponent} ${scoreText(m.ea_score)}`,
  }))
  const streaks = report.narrative.team_streaks
  const last10 = report.season.last_10_any
  const active =
    (streaks.wins?.current ?? 0) > 0
      ? { n: streaks.wins.current, label: streaks.wins.current === 1 ? dict.home.winOne : dict.home.winsMany }
      : (streaks.unbeaten?.current ?? 0) > 0
        ? { n: streaks.unbeaten.current, label: dict.home.unbeaten }
        : (streaks.losses?.current ?? 0) > 0
          ? { n: streaks.losses.current, label: streaks.losses.current === 1 ? dict.home.lossOne : dict.home.lossesMany }
          : (streaks.scoring?.current ?? 0) > 0
            ? { n: streaks.scoring.current, label: dict.home.scoring }
            : null
  const latest = report.matches[0]
  const power = weeklyPower(data)
  const race = ballonRace(data)
  const winRecord = biggestWin(report)
  const defeatRecord = biggestDefeat(report)
  const story = report.narrative.storylines[0]
  const momentum = report.narrative.momentum
  const momentumForm = (momentum.last.list ?? []).map((item) => ({
    id: item.matchId,
    result: item.kind,
    title: `${item.opponent} ${item.score}`,
  }))

  return (
    <div className="tab-enter space-y-4">
      <div className="relative overflow-hidden rounded-3xl">
        <img src="/lore/rules.webp" alt="" className="h-48 w-full object-cover object-[center_18%] opacity-75 sm:h-64" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/70 to-[#070b14]/25" />
        <div className="absolute bottom-3 left-4 right-4">
          <Kicker>{dict.division}</Kicker>
          <h1 className="font-display text-5xl uppercase leading-none tracking-wide">{dict.club}</h1>
          <p className="text-sm text-gold">{dict.motto}</p>
        </div>
      </div>

      <Headline value={rating} label={dict.home.rating} />

      <Panel>
        <div className="mb-2 flex items-end justify-between">
          <Kicker>{dict.home.form}</Kicker>
          <span className="text-xs text-mute">
            {last10.wins + last10.dnf_wins}
            {dict.result.win} {last10.draws}
            {dict.result.draw} {last10.losses + last10.dnf_losses}
            {dict.result.loss}
          </span>
        </div>
        <FormStrip items={formItems} dict={dict} />
      </Panel>

      <div className="grid grid-cols-2 gap-3">
        <Panel>
          <Kicker>{dict.home.streak}</Kicker>
          {active ? (
            <>
              <div className="font-display text-4xl">{active.n}</div>
              <p className="text-sm text-mute">{active.label}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-mute">{dict.home.noStreak}</p>
          )}
        </Panel>
        <Panel>
          <Kicker>{dict.home.momentum}</Kicker>
          <div className="font-display text-2xl uppercase leading-tight text-cyan break-words">
            {dict.momentum[momentum.label] ?? momentum.label}
          </div>
          <p className="mt-1 text-sm text-mute">
            {momentum.last.form} · {momentum.last.ppg} {lang === 'ru' ? 'очк./матч' : 'pts/match'}
          </p>
          <p className="mt-1 text-xs uppercase tracking-wider text-mute">{momentum.trend}</p>
        </Panel>
      </div>

      {momentumForm.length ? (
        <Panel>
          <div className="mb-2 flex items-end justify-between gap-3">
            <Kicker>{dict.home.lastFive}</Kicker>
            <span className="text-xs text-mute">
              {dict.home.previousFive} {momentum.previous.form} · {momentum.previous.ppg}{' '}
              {lang === 'ru' ? 'очк./матч' : 'pts/match'}
            </span>
          </div>
          <FormStrip items={momentumForm} dict={dict} />
        </Panel>
      ) : null}

      {latest ? (
        <button type="button" onClick={() => onOpenMatch(latest.matchId)} className="block w-full text-left">
          <Panel className="glow-cyan">
            <Kicker>{dict.home.latest}</Kicker>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-3xl uppercase leading-none">{latest.opponent}</div>
                <div className="mt-1 text-sm text-mute">{formatDate(latest.date, lang)}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-4xl">{scoreText(latest.ea_score)}</div>
                <ResultChip result={latest.result} dict={dict} />
              </div>
            </div>
          </Panel>
        </button>
      ) : null}

      {winRecord || defeatRecord ? (
        <div className="grid grid-cols-2 gap-3">
          {winRecord ? (
            <Panel>
              <Kicker>{dict.home.biggestWin}</Kicker>
              <div className="font-display text-4xl text-win">{recordScore(winRecord)}</div>
              <p className="mt-1 text-sm text-mute">
                {winRecord.opponent}
                {winRecord.date ? ` · ${formatDate(winRecord.date, lang)}` : ''}
              </p>
            </Panel>
          ) : null}
          {defeatRecord ? (
            <Panel>
              <Kicker>{dict.home.biggestDefeat}</Kicker>
              <div className="font-display text-4xl text-loss">{recordScore(defeatRecord)}</div>
              <p className="mt-1 text-sm text-mute">
                {defeatRecord.opponent}
                {defeatRecord.date ? ` · ${formatDate(defeatRecord.date, lang)}` : ''}
              </p>
            </Panel>
          ) : null}
        </div>
      ) : null}

      {race.length ? (
        <Panel>
          <Kicker>{dict.home.ballonRace}</Kicker>
          <ol className="mt-2 space-y-2">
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

      <Panel>
        <div className="flex items-end justify-between gap-3">
          <Kicker>{dict.home.power}</Kicker>
          {power.week ? (
            <span className="text-xs text-mute">
              {power.week}
              {power.matches ? ` · ${power.matches}` : ''}
            </span>
          ) : null}
        </div>
        <ol className="mt-2 space-y-2">
          {power.table.map((row) => (
            <li key={row.gamertag} className="flex items-center justify-between gap-3">
              <span>
                <span className="font-display text-xl text-gold">{row.rank}</span> {loc(row.name, lang)}
                {row.movement != null ? <span className="ml-2 text-xs text-mute">{movementLabel(row.movement)}</span> : null}
              </span>
              <span className="font-display text-xl">{row.score.toFixed(2)}</span>
            </li>
          ))}
        </ol>
      </Panel>

      {story ? (
        <Panel>
          <Kicker>{dict.home.story}</Kicker>
          <p className="mt-2 text-base leading-relaxed">{lang === 'ru' ? story.ru : story.en}</p>
        </Panel>
      ) : null}

      <div>
        <Kicker>{dict.home.lore}</Kicker>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <img src="/lore/rat-portrait.webp" alt={dict.ratStays} className="h-44 w-full rounded-2xl object-cover object-top" />
          <img src="/lore/ghost-sm.webp" alt="" className="h-44 w-full rounded-2xl object-cover object-top" />
          <img src="/lore/strike.webp" alt="" className="col-span-2 w-full rounded-2xl object-contain" />
        </div>
        <p className="mt-2 text-center font-display text-xl uppercase tracking-[0.2em] text-gold">{dict.ratStays}</p>
      </div>
    </div>
  )
}
