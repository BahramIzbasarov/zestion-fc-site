import { useId } from 'react'
import type { Dict } from '../i18n'
import type { BaseKind, CardKind, EarnedCard } from '../lib/cards'
import { loreFor, shortName } from '../lib/lore'
import { computeOvr, faceStats } from '../lib/ovr'
import type { Lang, PlayerStats } from '../types'
import { CardArt, SKINS } from './CardArt'

const FOOT_R = 'L290 368 C290 384 280 389 264 393 C222 403 184 414 160 434'
const FOOT_L = 'C136 414 98 403 56 393 C40 389 30 384 30 368'
const SHAPES = {
  shield: `M160 10 C165 22 173 29 184 29 C193 29 199 24 203 17 C228 22 260 36 290 56 ${FOOT_R} ${FOOT_L} L30 56 C60 36 92 22 117 17 C121 24 127 29 136 29 C147 29 155 22 160 10 Z`,
  plain: `M160 20 C204 20 240 24 264 30 C264 44 274 54 290 56 ${FOOT_R} ${FOOT_L} L30 56 C46 54 56 44 56 30 C80 24 116 20 160 20 Z`,
}
const SHIRT =
  'M-28 -78 C-14 -66 14 -66 28 -78 L58 -66 C74 -58 82 -40 90 -6 L60 6 L54 -14 L57 104 L-57 104 L-54 -14 L-60 6 L-90 -6 C-82 -40 -74 -58 -58 -66 Z'

export interface CardFace {
  kind: CardKind
  ovr: number | null
  name: string
  position: string
  shirt?: number
  stats: { label: string; value: string }[]
  label: string
}

const show = (value: number | null) => (value == null ? '–' : String(value))

/** Face of a card earned in one match: the numbers are from that match. */
export function earnedFace(card: EarnedCard, lang: Lang, dict: Dict): CardFace {
  const lore = loreFor(card.gamertag)
  const row = card.stats
  return {
    kind: card.kind,
    ovr: card.ovr,
    name: shortName(card.gamertag, lang),
    position: dict.positions[lore.position],
    shirt: lore.shirt,
    label: dict.cards.kinds[card.kind].name,
    stats: [
      { label: dict.stats.gls, value: String(row.goals) },
      { label: dict.stats.ast, value: String(row.assists) },
      { label: dict.stats.rat, value: row.rating == null ? '–' : row.rating.toFixed(1) },
      { label: dict.stats.sho, value: String(row.shots) },
      { label: dict.stats.pas, value: String(row.passesmade) },
      { label: dict.stats.tkl, value: String(row.tacklesmade) },
    ],
  }
}

/** Face of a player's standing card: the numbers are from the whole archive. */
export function baseFace(player: PlayerStats, kind: BaseKind, lang: Lang, dict: Dict): CardFace {
  const lore = loreFor(player.gamertag)
  const face = faceStats(player)
  return {
    kind,
    ovr: computeOvr(player),
    name: shortName(player.gamertag, lang, player.name),
    position: dict.positions[lore.position],
    shirt: lore.shirt,
    label: dict.cards.base[kind],
    stats: [
      { label: dict.stats.gls, value: show(face.gls) },
      { label: dict.stats.ast, value: show(face.ast) },
      { label: dict.stats.rat, value: player.avg_rating == null ? '–' : player.avg_rating.toFixed(1) },
      { label: dict.stats.sho, value: show(face.sho) },
      { label: dict.stats.pas, value: show(face.pas) },
      { label: dict.stats.tkl, value: show(face.tkl) },
    ],
  }
}

/**
 * One card, one drawing, every size. `mini` keeps the shape and the material and drops
 * the small print, so a card in a list row is still recognisably the same object.
 */
export function FutCard({ face, mini = false, className = '' }: { face: CardFace; mini?: boolean; className?: string }) {
  const id = useId()
  const skin = SKINS[face.kind]
  const shape = SHAPES[skin.shape]
  const url = (name: string) => `url(#${id}${name})`
  const title = `${face.name}, ${face.label}${face.ovr == null ? '' : `, OVR ${face.ovr}`}`

  return (
    <svg viewBox={mini ? '24 4 272 436' : '0 0 320 448'} className={`fut-card block ${className}`} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skin.bg[0]} />
          <stop offset="0.55" stopColor={skin.bg[1]} />
          <stop offset="1" stopColor={skin.bg[2]} />
        </linearGradient>
        <linearGradient id={`${id}frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={skin.frame[0]} />
          <stop offset="0.5" stopColor={skin.frame[1]} />
          <stop offset="1" stopColor={skin.frame[2]} />
        </linearGradient>
        <linearGradient id={`${id}plate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skin.bg[2]} stopOpacity="0" />
          <stop offset="0.42" stopColor={skin.bg[2]} stopOpacity="0.94" />
          <stop offset="1" stopColor={skin.bg[2]} />
        </linearGradient>
        <linearGradient id={`${id}cloth`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b3d42" />
          <stop offset="0.45" stopColor="#17181b" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}fadeout`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.62" stopColor="#fff" />
          <stop offset="0.97" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}fade`} maskUnits="userSpaceOnUse" x="-100" y="-90" width="200" height="200">
          <rect x="-100" y="-90" width="200" height="190" fill={url('fadeout')} />
        </mask>
        <clipPath id={`${id}clip`}>
          <path d={shape} />
        </clipPath>
      </defs>

      {skin.wings && !mini ? (
        <g fill={url('frame')}>
          <path d="M30 104 L15 122 L15 214 L30 232 Z M290 104 L305 122 L305 214 L290 232 Z" />
          <path d="M30 246 L19 258 L19 304 L30 316 Z M290 246 L301 258 L301 304 L290 316 Z" />
          <path d="M30 326 L8 300 C6 352 24 392 72 408 L56 392 Z M290 326 L312 300 C314 352 296 392 248 408 L264 392 Z" />
        </g>
      ) : null}

      <g clipPath={url('clip')}>
        <rect width="320" height="448" fill={url('bg')} />
        <CardArt kind={face.kind} skin={skin} />
        {mini ? null : (
          <>
            {face.kind === 'ballon' ? (
              <svg x="98" y="68" width="168" height="168" viewBox="0 0 168 168">
                <clipPath id={`${id}rat`}>
                  <circle cx="84" cy="84" r="82" />
                </clipPath>
                <image href="/lore/rat-portrait.webp" x="0" y="-6" width="290" clipPath={url('rat')} />
              </svg>
            ) : (
              <g transform="translate(192 170) scale(0.92)" opacity={face.kind === 'ghost' ? 0.55 : 1} mask={url('fade')}>
                <path d={SHIRT} fill={url('cloth')} stroke={skin.frame[0]} strokeOpacity="0.75" strokeWidth="1.6" />
                <path d="M-28 -78 C-14 -66 14 -66 28 -78" fill="none" stroke="#f2b90f" strokeWidth="5" />
                <path d="M-90 -6 L-60 6 M90 -6 L60 6" stroke="#f2b90f" strokeWidth="5" />
                <text y="26" textAnchor="middle" fontSize="92" fill="#f2b90f">
                  {face.shirt ?? 'Z'}
                </text>
              </g>
            )}
            <rect y="216" width="320" height="232" fill={url('plate')} />
          </>
        )}
        <rect className="fut-sheen" x="-60" y="-40" width="150" height="540" fill={url('sheen')} />
      </g>

      <path d={shape} fill="none" stroke={url('frame')} strokeWidth={mini ? 14 : 6} strokeLinejoin="round" />
      {mini ? null : (
        <path
          d={shape}
          fill="none"
          stroke={url('frame')}
          strokeWidth="1.6"
          transform="translate(160 224) scale(0.945 0.96) translate(-160 -224)"
        />
      )}

      {mini ? face.ovr == null ? null : (
        <text x="160" y="272" textAnchor="middle" fontSize="172" fill={skin.text} stroke={skin.bg[2]} strokeWidth="16" paintOrder="stroke">
          {face.ovr}
        </text>
      ) : (
        <g fill={skin.text} textAnchor="middle">
          <g stroke={skin.bg[0]} strokeWidth="5" strokeOpacity="0.55" paintOrder="stroke">
            <text x="76" y="122" fontSize="66">
              {face.ovr ?? '–'}
            </text>
            <text x="76" y="146" fontSize="25">
              {face.position}
            </text>
          </g>
          <text x="160" y="299" fontSize={face.name.length > 9 ? 32 : 40}>
            {face.name}
          </text>
          <path d="M62 309 H258" stroke={skin.text} strokeOpacity="0.35" />
          {face.stats.map((stat, i) => (
            <g key={stat.label} transform={`translate(${62 + i * 39.2} 0)`}>
              <text y="327" fontSize="15" opacity="0.82">
                {stat.label}
              </text>
              <text y="354" fontSize="28">
                {stat.value}
              </text>
            </g>
          ))}
          <text x="160" y="384" fontSize="19" letterSpacing="0.6">
            {face.label}
          </text>
        </g>
      )}
    </svg>
  )
}
