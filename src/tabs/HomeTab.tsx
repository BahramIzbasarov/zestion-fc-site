import { useState } from 'react'
import { CardStrip, type CardContext } from '../components/CardViews'
import { SKINS } from '../components/CardArt'
import { MatchRow } from '../components/MatchRow'
import { Ranking } from '../components/Ranking'
import { Scoreboard } from '../components/Scoreboard'
import { Segmented } from '../components/Tabs'
import { Fact, FormStrip, Panel } from '../components/ui'
import { ballonRace, biggestDefeat, biggestWin, movementLabel, recordScore, weeklyPower } from '../lib/club'
import { formatDate, scoreText } from '../lib/format'
import type { MatchResult, RecordItem } from '../types'

export function RecordPair({ ctx }: { ctx: CardContext }) {
  const { report } = ctx.data
  const pairs: [RecordItem | null, string, string][] = [
    [biggestWin(report), ctx.dict.home.biggestWin, 'text-win'],
    [biggestDefeat(report), ctx.dict.home.biggestDefeat, 'text-loss'],
  ]
  if (!pairs.some(([item]) => item)) return null
  return (
    <Panel className="grid grid-cols-2 gap-4">
      {pairs.map(([item, label, tone]) =>
        item ? (
          <Fact key={label} label={label} tone={tone}>
            {recordScore(item)}
            <span className="mt-1 block truncate font-sans text-sm font-semibold text-ink">{item.opponent}</span>
            {item.date ? <span className="block font-sans text-xs font-normal text-mute">{formatDate(item.date, ctx.lang)}</span> : null}
          </Fact>
        ) : null,
      )}
    </Panel>
  )
}

export function HomeTab({
  ctx,
  onOpenMatch,
  onOpenPlayer,
  onAllMatches,
}: {
  ctx: CardContext
  onOpenMatch: (id: string) => void
  onOpenPlayer: (tag: string) => void
  onAllMatches: () => void
}) {
  const { data, dict, lang } = ctx
  const { report } = data
  const [board, setBoard] = useState<'power' | 'race'>('power')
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
  const latestCards = latest ? ctx.cards.filter((card) => card.match.matchId === latest.matchId) : []
  const olderCards = ctx.cards.filter((card) => card.match.matchId !== latest?.matchId).slice(0, 10)
  const power = weeklyPower(data)
  const story = report.narrative.storylines[0]
  const momentum = report.narrative.momentum
  const momentumForm = (momentum.last.list ?? []).map((item) => ({
    id: item.matchId,
    result: item.kind,
    title: `${item.opponent} ${item.score}`,
  }))

  return (
    <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start lg:gap-4 lg:space-y-0">
      <div className="space-y-3">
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

        <Panel
          title={dict.home.form}
          aside={`${last10.wins + last10.dnf_wins}${dict.result.win} ${last10.draws}${dict.result.draw} ${last10.losses + last10.dnf_losses}${dict.result.loss}`}
        >
          <FormStrip items={formItems} dict={dict} />
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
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
            {report.matches.slice(1, 5).map((match) => (
              <MatchRow key={match.matchId} match={match} ctx={ctx} onOpen={() => onOpenMatch(match.matchId)} />
            ))}
          </div>
        </section>

        {olderCards.length ? (
          <Panel title={dict.cards.latest}>
            <CardStrip ctx={ctx} cards={olderCards} caption />
          </Panel>
        ) : null}
      </div>

      <div className="space-y-3">
        <Panel title={dict.home.rankings} aside={board === 'power' ? power.week : undefined}>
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

        <Panel title={dict.home.momentum} aside={`${dict.home.previousFive}: ${momentum.previous.form}, ${momentum.previous.ppg}`}>
          <p className="mb-3 text-xl font-semibold">{dict.momentum[momentum.label] ?? momentum.label}</p>
          {momentumForm.length ? <FormStrip items={momentumForm} dict={dict} /> : null}
        </Panel>

        {story ? (
          <Panel title={dict.home.story}>
            <p className="text-[15px] leading-relaxed">{lang === 'ru' ? story.ru : story.en}</p>
          </Panel>
        ) : null}

        <RecordPair ctx={ctx} />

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
