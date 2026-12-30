import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Headline, Kicker, Panel, ResultChip } from '../components/ui'
import type { Dict } from '../i18n'
import { formatDate } from '../lib/format'
import type { ClubData, Lang } from '../types'

export function OpponentsTab({ data, lang, dict }: { data: ClubData; lang: Lang; dict: Dict }) {
  const opp = data.report.opponents
  const chart = opp.matches
    .slice()
    .reverse()
    .map((m) => ({
      date: formatDate(m.date, lang),
      us: m.our_skill_rating,
      them: m.opponent_skill_rating,
      opponent: m.opponent,
    }))
  const toughest = opp.per_opponent
    .slice()
    .sort((a, b) => b.opponent_skill_rating - a.opponent_skill_rating)
    .slice(0, 5)
  const bands = [
    { key: 'stronger' as const, label: dict.opponents.stronger },
    { key: 'similar' as const, label: dict.opponents.similar },
    { key: 'weaker' as const, label: dict.opponents.weaker },
  ]

  return (
    <div className="tab-enter space-y-4">
      <Headline value={opp.our_skill_rating_latest} label={dict.opponents.headline} />
      <p className="text-sm text-mute">
        {dict.opponents.vsMedian}: <span className="text-ink">{opp.distribution.opponent_rating_median}</span>
        {' · '}
        {dict.opponents.gap} {opp.distribution.gap_median > 0 ? '+' : ''}
        {opp.distribution.gap_median}
      </p>

      <Panel>
        <Kicker>{dict.opponents.chart}</Kicker>
        <div className="mt-2 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chart}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="date" hide />
              <YAxis domain={['dataMin - 40', 'dataMax + 40']} width={36} />
              <Tooltip
                contentStyle={{ background: '#10182a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
              />
              <Legend />
              <Line type="linear" dataKey="us" name={dict.club} stroke="#e8c36a" strokeWidth={2} dot={false} />
              <Line type="linear" dataKey="them" name={dict.opponents.rating} stroke="#3ee0ff" strokeWidth={2} dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {opp.approximate_matches > 0 ? <p className="mt-2 text-xs text-mute">{dict.opponents.approx}</p> : null}
      </Panel>

      <div>
        <Kicker>{dict.opponents.bands}</Kicker>
        <div className="mt-2 grid gap-2">
          {bands.map((b) => {
            const row = opp.bands[b.key]
            return (
              <Panel key={b.key}>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="font-display text-2xl uppercase">{b.label}</div>
                    <div className="text-xs text-mute">
                      {row.matches} · {row.share_pct}%
                    </div>
                  </div>
                  <div className="font-display text-3xl text-gold">{row.points_per_match.toFixed(2)}</div>
                </div>
                <div className="mt-2 flex gap-2 text-sm text-mute">
                  <span className="text-win">{row.wins}W</span>
                  <span>{row.draws}D</span>
                  <span className="text-loss">{row.losses}L</span>
                  <span>DNF {row.our_dnf_quits}</span>
                </div>
              </Panel>
            )
          })}
        </div>
      </div>

      <Panel>
        <Kicker>{dict.opponents.toughest}</Kicker>
        <ul className="mt-3 space-y-2">
          {toughest.map((row) => (
            <li key={row.opponent_id} className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium">{row.opponent}</div>
                <div className="text-xs text-mute">
                  {dict.opponents.rating} {row.opponent_skill_rating} · {dict.opponents.gap}{' '}
                  {row.rating_gap > 0 ? '+' : ''}
                  {row.rating_gap}
                </div>
              </div>
              <div className="text-right text-sm text-mute">
                {row.record.wins}-{row.record.draws}-{row.record.losses + row.record.our_dnf_quits}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <Kicker>{dict.opponents.sample}</Kicker>
        <p className="mt-2 text-sm text-mute">
          {opp.rage_quit_clustering.verdict === 'insufficient_sample'
            ? dict.opponents.insufficient
            : opp.rage_quit_clustering.verdict}{' '}
          {opp.rage_quit_clustering.sample_matches} {dict.matches.headline.toLowerCase()}, {opp.rage_quit_clustering.sample_quits} {dict.rage.dnfLosses.toLowerCase()}.
        </p>
      </Panel>

      <div className="space-y-2">
        {opp.matches.slice(0, 6).map((m) => (
          <Panel key={m.matchId} className="flex items-center justify-between py-3">
            <div>
              <div className="font-display text-xl uppercase leading-none">{m.opponent}</div>
              <div className="text-xs text-mute">
                {formatDate(m.date, lang)} · {m.opponent_skill_rating}
                {m.approximate ? ' ~' : ''}
              </div>
            </div>
            <ResultChip result={m.result} dict={dict} />
          </Panel>
        ))}
      </div>
    </div>
  )
}
