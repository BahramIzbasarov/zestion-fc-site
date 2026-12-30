import { PlayerCard } from '../components/PlayerCard'
import { Headline, Kicker, Panel } from '../components/ui'
import type { Dict } from '../i18n'
import { ballonWinnerTag } from '../lib/load'
import { OVR_FORMULA, computeOvr } from '../lib/ovr'
import type { ClubData, Lang } from '../types'

export function SquadTab({
  data,
  lang,
  dict,
  onOpen,
}: {
  data: ClubData
  lang: Lang
  dict: Dict
  onOpen: (gamertag: string) => void
}) {
  const players = data.report.players_all
  const ranked = players
    .map((p) => ({ p, ovr: computeOvr(p) }))
    .sort((a, b) => (b.ovr ?? -1) - (a.ovr ?? -1))
  const top = ranked.find((r) => r.ovr != null)
  const ballon = ballonWinnerTag(data)
  const rage = data.report.narrative.awards.rage_quitter?.holders[0]?.gamertag
  const active = ranked.filter((r) => r.p.games > 0)
  const guests = ranked.filter((r) => r.p.games === 0)

  return (
    <div className="tab-enter space-y-4">
      <Headline value={top?.ovr ?? '—'} label={dict.squad.headline} />
      <p className="text-sm text-mute">{dict.squad.tap}</p>
      <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3">
        {active.map(({ p }) => (
          <PlayerCard
            key={p.gamertag}
            player={p}
            lang={lang}
            dict={dict}
            gold={p.gamertag === ballon}
            rage={p.gamertag === rage}
            onOpen={() => onOpen(p.gamertag)}
          />
        ))}
      </div>
      {guests.length ? (
        <div>
          <Kicker>{dict.squad.guests}</Kicker>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {guests.map(({ p }) => (
              <PlayerCard key={p.gamertag} player={p} lang={lang} dict={dict} onOpen={() => onOpen(p.gamertag)} />
            ))}
          </div>
        </div>
      ) : null}
      <Panel>
        <h2 className="font-display text-xl uppercase tracking-wide">{dict.squad.formulaTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-mute">{OVR_FORMULA}</p>
        <p className="mt-2 text-xs text-mute">{dict.squad.ovrNote}</p>
      </Panel>
    </div>
  )
}
