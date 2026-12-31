import { useEffect, useState } from 'react'
import { CardStrip, type CardContext } from '../components/CardViews'
import { SKINS } from '../components/CardArt'
import { EveningRecap } from '../components/Evening'
import { MatchRow } from '../components/MatchRow'
import { MePanel } from '../components/MePanel'
import { Ranking } from '../components/Ranking'
import { Scoreboard } from '../components/Scoreboard'
import { Segmented } from '../components/Tabs'
import { Fact, Panel, RatFace } from '../components/ui'
import { ballonRace, movementLabel, weeklyPower } from '../lib/club'
import { evenings } from '../lib/evening'
import { firstParagraph } from '../lib/markdown'
import { markSeen } from '../lib/me'
import { weekDays } from '../lib/words'

export function HomeTab({
  ctx,
  onOpenMatch,
  onOpenReport,
  onOpenPlayer,
  onPickMe,
  onAllMatches,
}: {
  ctx: CardContext
  onOpenMatch: (id: string) => void
  onOpenReport: (id: string) => void
  onOpenPlayer: (tag: string) => void
  onPickMe: (tag: string | null) => void
  onAllMatches: () => void
}) {
  const { data, dict, lang } = ctx
  const { report } = data
  const [board, setBoard] = useState<'power' | 'race'>('power')
  useEffect(() => markSeen(data), [data])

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
  const latestCards = latest ? ctx.cards.filter((card) => card.match.matchId === latest.matchId) : []
  const evening = evenings(data)[0]
  const power = weeklyPower(data)
  const momentum = report.narrative.momentum
  const told = report.matches.find((match) => data.reactions[match.matchId])
  const reaction = told ? data.reactions[told.matchId] : undefined
  const quote = reaction ? firstParagraph(lang === 'ru' ? reaction.ru || reaction.en : reaction.en || reaction.ru) : ''

  return (
    <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-4 lg:space-y-0">
      <div className="space-y-3">
        {evening ? <EveningRecap ctx={ctx} evening={evening} onOpenMatch={onOpenMatch} onOpenPlayer={onOpenPlayer} /> : null}

        {latest ? (
          <section
            className="overflow-hidden rounded-2xl bg-panel p-4"
            style={
              latestCards[0]
                ? { backgroundImage: `radial-gradient(130% 75% at 50% 0%, ${SKINS[latestCards[0].kind].glow}40, transparent)` }
                : undefined
            }
          >
            <button type="button" onClick={() => onOpenMatch(latest.matchId)} className="press block w-full">
              <Scoreboard match={latest} ctx={ctx} />
            </button>
            {latestCards.length ? (
              <div className="mt-4">
                <CardStrip ctx={ctx} cards={latestCards} />
              </div>
            ) : null}
          </section>
        ) : null}

        <MePanel ctx={ctx} onPick={onPickMe} onOpenPlayer={onOpenPlayer} />

        {told && quote ? (
          <section className="rounded-2xl bg-panel">
            <button type="button" onClick={() => onOpenReport(told.matchId)} className="press flex w-full items-start gap-3 p-4 text-left">
              <RatFace className="h-12 w-12" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{dict.home.ratSays}</span>
                <span className="mt-1 line-clamp-4 text-[15px] leading-relaxed">{quote}</span>
                <span className="mt-2 block text-sm font-semibold text-gold">{dict.home.readReport}</span>
              </span>
            </button>
          </section>
        ) : null}
      </div>

      <div className="space-y-3">
        <Panel
          title={dict.home.form}
          aside={`${dict.momentum[momentum.label] ?? momentum.label}, ${last10.wins + last10.dnf_wins}${dict.result.win} ${last10.draws}${dict.result.draw} ${last10.losses + last10.dnf_losses}${dict.result.loss}`}
        >
          <div className="grid grid-cols-3 gap-3">
            <Fact label={dict.home.rating}>{report.opponents.our_skill_rating_latest}</Fact>
            <Fact label={active ? active.label : dict.home.noStreak}>{active?.n ?? '–'}</Fact>
            <Fact label={`${dict.home.ptsPerMatch}, ${dict.home.lastFive.toLowerCase()}`}>{momentum.last.ppg}</Fact>
          </div>
        </Panel>

        <section className="overflow-hidden rounded-2xl bg-panel">
          <div className="flex items-center justify-between pl-4 pt-1">
            <h2 className="text-base font-semibold">{dict.matches.recent}</h2>
            <button type="button" onClick={onAllMatches} className="min-h-11 px-4 text-sm font-semibold text-gold">
              {dict.matches.seeAll}
            </button>
          </div>
          <div className="rows">
            {report.matches.slice(1, 4).map((match) => (
              <MatchRow key={match.matchId} match={match} ctx={ctx} onOpen={() => onOpenMatch(match.matchId)} />
            ))}
          </div>
        </section>

        <Panel title={dict.home.rankings} aside={board === 'power' ? weekDays(power.week, lang) : undefined}>
          <div className="mb-2 rounded-full bg-page">
            <Segmented
              label={dict.home.rankings}
              items={[
                { id: 'power', label: dict.home.powerShort },
                { id: 'race', label: dict.home.raceShort },
              ]}
              active={board}
              onChange={setBoard}
            />
          </div>
          <Ranking
            ctx={ctx}
            onOpenPlayer={onOpenPlayer}
            rows={
              board === 'power'
                ? power.table.map((row) => ({ ...row, value: row.score.toFixed(2), note: movementLabel(row.movement) }))
                : ballonRace(data).map((row) => ({ ...row, value: row.score.toFixed(2) }))
            }
          />
        </Panel>

        <Panel title={dict.home.lore}>
          <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4" data-hscroll>
            <img src="/lore/rules.webp" alt={dict.motto} loading="lazy" className="h-64 rounded-xl" />
            <img src="/lore/rat-portrait.webp" alt={dict.ratStays} loading="lazy" className="h-64 rounded-xl" />
            <img src="/lore/ghost-sm.webp" alt="" loading="lazy" className="h-64 rounded-xl" />
            <img src="/lore/strike.webp" alt="" loading="lazy" className="h-64 rounded-xl" />
          </div>
          <p className="mt-3 text-sm text-mute">
            {dict.motto} {dict.ratStays} {dict.division}.
          </p>
        </Panel>
      </div>
    </div>
  )
}
