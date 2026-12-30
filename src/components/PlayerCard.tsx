import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { loreFor } from '../lib/lore'
import { computeOvr, faceStats } from '../lib/ovr'
import type { Lang, PlayerStats } from '../types'

export function PlayerCard({
  player,
  lang,
  dict,
  gold,
  rage,
  onOpen,
}: {
  player: PlayerStats
  lang: Lang
  dict: Dict
  gold?: boolean
  rage?: boolean
  onOpen: () => void
}) {
  const lore = loreFor(player.gamertag)
  const ovr = computeOvr(player)
  const face = faceStats(player)
  const empty = player.games === 0
  const frame = gold
    ? 'from-[#f3d48a] via-[#b8892d] to-[#6d4e12] text-[#1a1204]'
    : rage
      ? 'from-[#7a1d2a] via-[#3a1018] to-[#14080c] text-ink'
      : empty
        ? 'from-[#2a3344] via-[#1a2230] to-[#10161f] text-mute'
        : 'from-[#1c3d55] via-[#122033] to-[#0b1422] text-ink'

  const stat = (label: string, value: number | null) => (
    <div className="text-center">
      <div className="font-display text-lg leading-none">{value == null ? '—' : value}</div>
      <div className={`text-[10px] tracking-widest ${gold ? 'text-[#3a2a08]/80' : 'text-white/60'}`}>{label}</div>
    </div>
  )

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`card-shine flex h-full w-full flex-col rounded-[22px] bg-gradient-to-b p-[1px] text-left transition active:scale-[0.98] ${
        gold ? 'glow-gold' : rage ? 'shadow-[0_0_24px_rgba(255,93,108,0.18)]' : ''
      }`}
    >
      <div className={`flex h-full flex-col rounded-[21px] bg-gradient-to-b ${frame} px-3 pb-3 pt-3`}>
        <div className="flex items-start justify-between">
          <div>
            <div className="font-display text-4xl leading-none">{ovr ?? '—'}</div>
            <div className={`font-display text-sm tracking-[0.18em] ${gold ? 'text-[#3a2a08]' : 'text-cyan'}`}>
              {dict.positions[lore.position]}
            </div>
          </div>
          {lore.shirt ? (
            <div className={`font-display text-xl ${gold ? 'text-[#3a2a08]' : 'text-gold'}`}>#{lore.shirt}</div>
          ) : null}
        </div>
        <div className="mx-auto my-3 grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-black/25 font-display text-2xl">
          {loc(player.name, lang).slice(0, 1)}
        </div>
        <div className="font-display text-center text-xl uppercase leading-none tracking-wide">
          {loc(player.name, lang)}
        </div>
        <div className={`mt-1 text-center text-[11px] ${gold ? 'text-[#3a2a08]/75' : 'text-white/55'}`}>
          {lore.nickname[lang]}
        </div>
        {empty ? (
          <p className="mt-3 text-center text-xs">{dict.squad.empty}</p>
        ) : (
          <div className="mt-auto grid grid-cols-3 gap-y-2 border-t border-white/10 pt-3">
            {stat(dict.stats.gls, face.gls)}
            {stat(dict.stats.ast, face.ast)}
            {stat(dict.stats.rat, face.rat)}
            {stat(dict.stats.pas, face.pas)}
            {stat(dict.stats.sho, face.sho)}
            {stat(dict.stats.tkl, face.tkl)}
          </div>
        )}
      </div>
    </button>
  )
}
