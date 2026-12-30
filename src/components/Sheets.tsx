import { useMemo, type ReactNode } from 'react'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { formatDate, hashPick, num, pct } from '../lib/format'
import { loreFor } from '../lib/lore'
import { computeOvr } from '../lib/ovr'
import type { ClubData, Lang, PlayerStats } from '../types'
import { EmptyState, Panel } from './ui'

function Sheet({
  title,
  onClose,
  closeLabel,
  children,
}: {
  title: string
  onClose: () => void
  closeLabel: string
  children: ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" role="dialog" aria-modal>
      <button type="button" className="absolute inset-0" aria-label={closeLabel} onClick={onClose} />
      <div className="glass relative z-10 max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-4 sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-3xl uppercase tracking-wide">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full border border-white/15 px-3 py-1 text-sm text-mute">
            {closeLabel}
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function StatGrid({ player, dict }: { player: PlayerStats; dict: Dict }) {
  const rows = [
    [dict.squad.games, String(player.games)],
    [dict.squad.goals, String(player.goals)],
    [dict.squad.assists, String(player.assists)],
    [dict.squad.rating, num(player.avg_rating, 2)],
    [dict.squad.pass, pct(player.pass_pct, 0)],
    [dict.squad.shots, pct(player.shot_conversion_pct, 0)],
    [dict.squad.tackle, pct(player.tackle_pct, 0)],
    [dict.squad.reds, String(player.red_cards)],
    [dict.squad.motm, String(player.motm)],
    [dict.squad.dnf, String(player.dnf_games)],
    [dict.squad.recoveredGames, String(player.recovered_games)],
  ]
  return (
    <div className="grid grid-cols-2 gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="rounded-xl bg-white/4 px-3 py-2">
          <div className="text-[11px] uppercase tracking-wider text-mute">{label}</div>
          <div className="font-display text-2xl">{value}</div>
        </div>
      ))}
    </div>
  )
}

export function PlayerSheet({
  data,
  gamertag,
  lang,
  dict,
  onClose,
}: {
  data: ClubData
  gamertag: string
  lang: Lang
  dict: Dict
  onClose: () => void
}) {
  const all = data.report.players_all.find((p) => p.gamertag === gamertag)
  const completed = data.report.players_completed.find((p) => p.gamertag === gamertag)
  const lore = loreFor(gamertag)
  const trend = useMemo(() => {
    return data.report.matches
      .slice()
      .reverse()
      .flatMap((m) => {
        const row = m.players.find((p) => p.gamertag === gamertag)
        if (!row || row.rating == null) return []
        return [{ date: formatDate(m.date, lang), rating: row.rating, opponent: m.opponent }]
      })
  }, [data.report.matches, gamertag, lang])

  if (!all) return null

  const gag = hashPick(
    data.jokes.gags.filter((g) => g.subject === lore.subject),
    gamertag,
  )

  const strengths: string[] = []
  const weaknesses: string[] = []
  if (all.games > 0) {
    if ((all.pass_pct ?? 0) >= 78) strengths.push(lang === 'ru' ? 'Точный пас' : 'Clean passing')
    if ((all.shot_conversion_pct ?? 0) >= 33) strengths.push(lang === 'ru' ? 'Реализация' : 'Finishing')
    if ((all.tackle_pct ?? 0) >= 40) strengths.push(lang === 'ru' ? 'Отборы' : 'Tackling')
    if (all.assists >= 8) strengths.push(lang === 'ru' ? 'Голевые передачи' : 'Chance creation')
    if (all.goals >= 8) strengths.push(lang === 'ru' ? 'Голы' : 'Goals')
    if (all.red_cards >= 2) weaknesses.push(lang === 'ru' ? 'Красные карточки' : 'Red cards')
    if ((all.pass_pct ?? 100) < 73) weaknesses.push(lang === 'ru' ? 'Потери мяча' : 'Loose passing')
    if ((all.tackle_pct ?? 100) < 25) weaknesses.push(lang === 'ru' ? 'Слабые отборы' : 'Soft tackling')
    if (all.games > 0 && all.assists === 0) weaknesses.push(lang === 'ru' ? 'Ноль передач' : 'No assists')
    if (!strengths.length) strengths.push(lang === 'ru' ? 'Стабильное присутствие' : 'Shows up')
    if (!weaknesses.length) weaknesses.push(lang === 'ru' ? 'Пока без явных дыр' : 'No obvious hole yet')
  }

  return (
    <Sheet title={loc(all.name, lang)} onClose={onClose} closeLabel={dict.squad.close}>
      <p className="mb-3 text-sm text-mute">
        {lore.nickname[lang]} · {dict.positions[lore.position]} · OVR {computeOvr(all) ?? '—'}
      </p>
      {all.games === 0 ? (
        <EmptyState>{dict.squad.empty}</EmptyState>
      ) : (
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 font-display text-xl uppercase tracking-wide text-cyan">{dict.squad.recovered}</h3>
            <p className="mb-2 text-xs text-mute">{dict.squad.recoveredNote}</p>
            <StatGrid player={all} dict={dict} />
          </div>
          {completed ? (
            <div>
              <h3 className="mb-2 font-display text-xl uppercase tracking-wide text-gold">{dict.squad.official}</h3>
              <StatGrid player={completed} dict={dict} />
            </div>
          ) : null}
          <Panel>
            <h3 className="mb-2 font-display text-xl uppercase tracking-wide">{dict.squad.trend}</h3>
            {trend.length < 2 ? (
              <p className="text-sm text-mute">{dict.squad.noTrend}</p>
            ) : (
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend}>
                    <XAxis dataKey="date" hide />
                    <YAxis domain={[5, 10]} width={28} />
                    <Tooltip
                      contentStyle={{ background: '#10182a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                    />
                    <Line type="monotone" dataKey="rating" stroke="#3ee0ff" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>
          <div className="grid grid-cols-2 gap-2">
            <Panel>
              <h3 className="font-display text-lg uppercase text-win">{dict.squad.strengths}</h3>
              <ul className="mt-1 space-y-1 text-sm text-mute">
                {strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Panel>
            <Panel>
              <h3 className="font-display text-lg uppercase text-loss">{dict.squad.weaknesses}</h3>
              <ul className="mt-1 space-y-1 text-sm text-mute">
                {weaknesses.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}
      {gag ? (
        <Panel className="mt-4">
          <h3 className="font-display text-lg uppercase text-gold">{dict.squad.roast}</h3>
          <p className="mt-1 text-sm leading-relaxed">{lang === 'ru' ? gag.text_ru : gag.text}</p>
        </Panel>
      ) : null}
    </Sheet>
  )
}
