import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { loc } from '../i18n'
import { formatDate, hashPick, num, pct } from '../lib/format'
import { loreFor } from '../lib/lore'
import { gsap, motionOk, useGSAP } from '../lib/motion'
import { computeOvr } from '../lib/ovr'
import type { PlayerStats } from '../types'
import { SKINS } from './CardArt'
import { CardStrip, TiltCard, wornFace, type CardContext } from './CardViews'
import { Compare } from './Compare'
import { CloseIcon } from './icons'
import { Pager, Segmented } from './Tabs'
import { EmptyState, Panel } from './ui'

const TrendChart = lazy(() => import('./Charts').then((module) => ({ default: module.TrendChart })))

type View = 'overview' | 'stats' | 'cards' | 'compare'

export function PlayerSheet({ ctx, gamertag, onPickMe, onClose }: { ctx: CardContext; gamertag: string; onPickMe: (tag: string) => void; onClose: () => void }) {
  const { data, lang, dict } = ctx
  const dialog = useRef<HTMLDialogElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>('overview')
  const player = data.report.players_all.find((item) => item.gamertag === gamertag)
  const completed = data.report.players_completed.find((item) => item.gamertag === gamertag)
  const face = wornFace(ctx, gamertag)
  const cards = ctx.cards.filter((card) => card.gamertag === gamertag)
  const views: View[] = player?.games ? ['overview', 'stats', 'cards', 'compare'] : ['overview']
  const labels: Record<View, string> = { overview: dict.squad.overview, stats: dict.squad.statsTab, cards: dict.squad.cards, compare: dict.squad.compare }

  useEffect(() => {
    const node = dialog.current
    if (node && !node.open) node.showModal()
    node?.focus()
    return () => node?.close()
  }, [])

  useGSAP(() => {
    if (!motionOk()) return
    gsap.from(dialog.current, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.3 })
    gsap.from(sheet.current, { y: 420, opacity: 0, duration: 0.5, ease: 'expo.out', clearProps: 'transform,opacity' })
    gsap.fromTo('.sheet-card', { '--sheen': -0.4 }, { '--sheen': 1.3, duration: 1, delay: 0.35, ease: 'power1.inOut' })
  }, { scope: dialog })

  const { contextSafe } = useGSAP({ scope: dialog })
  const close = contextSafe(() => {
    if (!motionOk()) return onClose()
    gsap.to(dialog.current, { backgroundColor: 'rgba(0,0,0,0)', duration: 0.22 })
    gsap.to(sheet.current, { y: 420, opacity: 0, duration: 0.24, ease: 'power2.in', onComplete: onClose })
  })

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-label={loc(player?.name, lang) || gamertag}
      className="viewer !bg-black/75"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        ref={sheet}
        className="relative mx-auto mt-10 min-h-[calc(100dvh-2.5rem)] max-w-lg rounded-t-3xl bg-page p-4 pb-10 ring-1 ring-line sm:my-8 sm:min-h-0 sm:rounded-3xl"
        style={face ? { backgroundImage: `radial-gradient(110% 340px at 50% 0, ${SKINS[face.kind].glow}4d, transparent)` } : undefined}
      >
        <button type="button" onClick={close} aria-label={dict.squad.close} className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-raised">
          <CloseIcon />
        </button>
        {!player || !face ? (
          <div className="pt-14">
            <EmptyState>{dict.squad.missing}</EmptyState>
          </div>
        ) : (
          <>
            <TiltCard face={face} className="sheet-card mx-auto w-48" />
            <h1 className="mt-3 text-center text-2xl font-bold">{loc(player.name, lang)}</h1>
            <p className="mt-1 text-center text-sm text-mute">
              {loreFor(gamertag).nickname[lang]}, {dict.positions[loreFor(gamertag).position]}, {dict.squad.overall.toLowerCase()} OVR {computeOvr(player) ?? '–'}
            </p>
            {player.games ? (
              <div className="mt-1 text-center">
                {ctx.me === gamertag ? (
                  <p className="grid min-h-11 place-items-center text-sm font-semibold text-gold">{dict.home.itsYou}</p>
                ) : (
                  <button type="button" onClick={() => onPickMe(gamertag)} className="press min-h-11 px-4 text-sm font-semibold text-mute underline underline-offset-4">
                    {dict.home.thatsMe}
                  </button>
                )}
              </div>
            ) : null}
            {views.length > 1 ? (
              <div className="mt-2">
                <Segmented label={loc(player.name, lang)} items={views.map((id) => ({ id, label: labels[id] }))} active={view} onChange={setView} />
              </div>
            ) : null}
            <div className="mt-3">
              <Pager ids={views} active={view} onChange={setView}>
                {view === 'overview' ? <Overview ctx={ctx} player={player} /> : null}
                {view === 'stats' ? <StatTable ctx={ctx} all={player} completed={completed} /> : null}
                {view === 'compare' ? <Compare ctx={ctx} player={player} /> : null}
                {view === 'cards' ? (
                  cards.length ? (
                    <Panel title={dict.cards.history} aside={cards.length}>
                      <CardStrip ctx={ctx} cards={cards} caption />
                    </Panel>
                  ) : (
                    <EmptyState>{dict.cards.none}</EmptyState>
                  )
                ) : null}
              </Pager>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}

function traits(player: PlayerStats, ru: boolean) {
  const strengths: string[] = []
  const weaknesses: string[] = []
  if ((player.pass_pct ?? 0) >= 78) strengths.push(ru ? 'Точный пас' : 'Clean passing')
  if ((player.shot_conversion_pct ?? 0) >= 33) strengths.push(ru ? 'Реализация' : 'Finishing')
  if ((player.tackle_pct ?? 0) >= 40) strengths.push(ru ? 'Отборы' : 'Tackling')
  if (player.assists >= 8) strengths.push(ru ? 'Голевые передачи' : 'Chance creation')
  if (player.goals >= 8) strengths.push(ru ? 'Голы' : 'Goals')
  if (player.red_cards >= 2) weaknesses.push(ru ? 'Красные карточки' : 'Red cards')
  if ((player.pass_pct ?? 100) < 73) weaknesses.push(ru ? 'Потери мяча' : 'Loose passing')
  if ((player.tackle_pct ?? 100) < 25) weaknesses.push(ru ? 'Слабые отборы' : 'Soft tackling')
  if (player.assists === 0) weaknesses.push(ru ? 'Ноль передач' : 'No assists')
  if (!strengths.length) strengths.push(ru ? 'Стабильное присутствие' : 'Shows up')
  if (!weaknesses.length) weaknesses.push(ru ? 'Пока без явных дыр' : 'No obvious hole yet')
  return { strengths, weaknesses }
}

function Overview({ ctx, player }: { ctx: CardContext; player: PlayerStats }) {
  const { data, lang, dict } = ctx
  const trend = useMemo(
    () =>
      data.report.matches
        .slice()
        .reverse()
        .flatMap((match) => {
          const row = match.players.find((item) => item.gamertag === player.gamertag)
          if (!row || row.rating == null) return []
          return [{ id: match.matchId, label: `${match.opponent}, ${formatDate(match.date, lang)}`, rating: row.rating }]
        }),
    [data.report.matches, player.gamertag, lang],
  )
  const gag = hashPick(
    data.jokes.gags.filter((item) => item.subject === loreFor(player.gamertag).subject),
    player.gamertag,
  )
  const { strengths, weaknesses } = traits(player, lang === 'ru')

  return (
    <div className="space-y-3">
      {player.games === 0 ? (
        <EmptyState>{dict.squad.empty}</EmptyState>
      ) : (
        <>
          <Panel title={dict.squad.trend}>
            {trend.length < 2 ? (
              <p className="text-sm text-mute">{dict.squad.noTrend}</p>
            ) : (
              <div className="h-40">
                <Suspense fallback={null}>
                  <TrendChart points={trend} name={dict.opponents.rating} />
                </Suspense>
              </div>
            )}
          </Panel>
          <Panel className="grid grid-cols-2 gap-4">
            {[
              { title: dict.squad.strengths, list: strengths, tone: 'text-win' },
              { title: dict.squad.weaknesses, list: weaknesses, tone: 'text-loss' },
            ].map((group) => (
              <div key={group.title}>
                <h2 className={`text-sm font-semibold ${group.tone}`}>{group.title}</h2>
                <ul className="mt-1 space-y-1 text-[15px]">
                  {group.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Panel>
        </>
      )}
      {gag ? (
        <Panel title={dict.squad.roast}>
          <p className="text-[15px] leading-relaxed">{lang === 'ru' ? gag.text_ru : gag.text}</p>
        </Panel>
      ) : null}
    </div>
  )
}

function StatTable({ ctx, all, completed }: { ctx: CardContext; all: PlayerStats; completed?: PlayerStats }) {
  const { squad } = ctx.dict
  const rows: [string, (player: PlayerStats) => string][] = [
    [squad.games, (p) => String(p.games)],
    [squad.goals, (p) => String(p.goals)],
    [squad.assists, (p) => String(p.assists)],
    [squad.rating, (p) => num(p.avg_rating, 2)],
    [squad.pass, (p) => pct(p.pass_pct)],
    [squad.shots, (p) => pct(p.shot_conversion_pct)],
    [squad.tackle, (p) => pct(p.tackle_pct)],
    [squad.reds, (p) => String(p.red_cards)],
    [squad.motm, (p) => String(p.motm)],
    [squad.dnf, (p) => String(p.dnf_games)],
    [squad.recoveredGames, (p) => String(p.recovered_games)],
  ]
  return (
    <Panel>
      <table className="w-full text-[15px] tabular-nums">
        <thead>
          <tr className="text-xs text-mute">
            <td />
            <th className="pb-2 text-right font-medium">{squad.recovered}</th>
            {completed ? <th className="pb-2 text-right font-medium">{squad.official}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-line">
              <th className="py-2.5 text-left font-normal text-mute">{label}</th>
              <td className="text-right font-semibold">{value(all)}</td>
              {completed ? <td className="text-right font-semibold">{value(completed)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-mute">{squad.recoveredNote}</p>
    </Panel>
  )
}
