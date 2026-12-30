import type { CardKind } from '../lib/cards'

export interface Skin {
  /** Background, top to bottom. */
  bg: [string, string, string]
  /** Facet shades, dark to light. */
  shades: string[]
  line: string
  frame: [string, string, string]
  text: string
  /** Colour the card lends to the interface around it. */
  glow: string
  shape: 'shield' | 'plain'
  wings?: boolean
}

export const SKINS: Record<CardKind, Skin> = {
  perfect10: {
    bg: ['#fbf8f0', '#e9e3d5', '#cfc6b2'],
    shades: ['#8a6a1f', '#c79a35', '#f0d27a', '#fff3c4', '#e2b64a'],
    line: '#b88a2a', frame: ['#fff0b8', '#b88a2a', '#f3d684'], text: '#4a3508', glow: '#e9cf87', shape: 'shield', wings: true,
  },
  hattrick: {
    bg: ['#0b1c86', '#0a1258', '#060a34'],
    shades: ['#0d1f9a', '#1d47e0', '#3f7bff', '#f0cd72', '#122abb'],
    line: '#f3d684', frame: ['#fff0b8', '#c1922f', '#f3d684'], text: '#ffe7a3', glow: '#3463f5', shape: 'shield', wings: true,
  },
  saviour: {
    bg: ['#060a33', '#1732c9', '#3d0566'],
    shades: ['#0b1040', '#1b2fd0', '#13c8e6', '#b512f0', '#2a0c8f'],
    line: '#5f8bff', frame: ['#22e0ee', '#5a53ff', '#ee2be0'], text: '#ffffff', glow: '#7a45ff', shape: 'shield', wings: true,
  },
  maestro: {
    bg: ['#1a0a20', '#2b0b38', '#0e0612'],
    shades: ['#4a0f63', '#8b1fb5', '#d56bf2', '#c9bdd0', '#6a1789'],
    line: '#ea8dff', frame: ['#f3b6ff', '#a62bd0', '#e27bff'], text: '#fbe4ff', glow: '#b435dc', shape: 'plain',
  },
  wall: {
    bg: ['#0a1c19', '#0c2b25', '#050f0d'],
    shades: ['#0c4a3d', '#13806a', '#3fd6b0', '#c4d6d0', '#0f6352'],
    line: '#7af0d0', frame: ['#bafbe8', '#1f9d82', '#6be3c4'], text: '#dcfff4', glow: '#1fae8e', shape: 'plain',
  },
  motm: {
    bg: ['#c25a06', '#f39a1c', '#ee8f1a'],
    shades: ['#a83f00', '#e87600', '#ffab2e', '#ffd071', '#d45d00'],
    line: '#ffe08a', frame: ['#ffe9a6', '#f0a01e', '#ffd25c'], text: '#2e1100', glow: '#ff8c14', shape: 'shield',
  },
  inform: {
    bg: ['#26241f', '#12110f', '#050505'],
    shades: ['#6a5118', '#b48a2c', '#ecc968', '#fff1bd', '#87671f'],
    line: '#d9b04a', frame: ['#f6dd92', '#8f6d20', '#e2bb55'], text: '#f4d888', glow: '#c79d3a', shape: 'shield',
  },
  redmist: {
    bg: ['#5c0610', '#b30d1c', '#23030a'],
    shades: ['#5a0510', '#a80d1e', '#e62a38', '#ff7a76', '#7a0916'],
    line: '#ff9a92', frame: ['#ff9d95', '#8e0c1a', '#f04450'], text: '#ffe6e2', glow: '#d81f31', shape: 'plain',
  },
  runaway: {
    bg: ['#3a3d40', '#26282a', '#141516'],
    shades: ['#1c1d1e', '#34373a', '#f5c518', '#8f9499', '#2a2c2e'],
    line: '#f5c518', frame: ['#c6cace', '#5d6165', '#9a9fa4'], text: '#f3f3ef', glow: '#8f8a5c', shape: 'plain',
  },
  ghost: {
    bg: ['#8fa6bd', '#566b82', '#1f2a38'],
    shades: ['#5b7087', '#8ba3ba', '#c3d6e6', '#eef7ff', '#6d8298'],
    line: '#e4f3ff', frame: ['#eaf6ff', '#7d94ab', '#c0d6e8'], text: '#f4faff', glow: '#7f9cb8', shape: 'plain',
  },
  ballon: {
    bg: ['#2c2008', '#130e05', '#050402'],
    shades: ['#6b4c0f', '#b8862a', '#ffd76a', '#fff0b4', '#8f6717'],
    line: '#ffd76a', frame: ['#fff0b4', '#b8862a', '#ffd76a'], text: '#ffe08a', glow: '#e0a92e', shape: 'shield', wings: true,
  },
  gold: {
    bg: ['#f7e3a0', '#dcb558', '#b1842c'],
    shades: ['#c79b3e', '#dfba62', '#f1d78e', '#fbecb9', '#d1a74a'],
    line: '#fff0bd', frame: ['#fff6d2', '#a87a24', '#f3d684'], text: '#3f2c06', glow: '#d9ae4c', shape: 'plain',
  },
  silver: {
    bg: ['#eef1f4', '#b9c1c9', '#838d97'],
    shades: ['#99a3ad', '#b8c1c9', '#d5dbe0', '#edf0f3', '#a8b1ba'],
    line: '#ffffff', frame: ['#ffffff', '#7d8791', '#d9dfe4'], text: '#20262c', glow: '#aab4be', shape: 'plain',
  },
  bronze: {
    bg: ['#dfa77c', '#a8683d', '#6a3c1e'],
    shades: ['#8f5530', '#ab6c41', '#c98a5c', '#e2ad84', '#9c6038'],
    line: '#f3c8a4', frame: ['#f6cfae', '#7a4522', '#d99b6d'], text: '#2b1405', glow: '#b8733f', shape: 'plain',
  },
  blank: {
    bg: ['#3a4148', '#2a3036', '#1b1f24'],
    shades: ['#2b3137', '#333a41', '#3c444c', '#464f58', '#30373d'],
    line: '#59636d', frame: ['#6b7580', '#3a424a', '#59636d'], text: '#b4bdc6', glow: '#3a424a', shape: 'plain',
  },
}

const CRYSTAL: [string, number][] = [
  ['30,200 128,150 30,262', 2],
  ['30,262 128,150 112,300', 1],
  ['128,150 214,92 188,186', 3],
  ['128,150 188,186 112,300', 0],
  ['214,92 290,36 290,128', 4],
  ['214,92 290,128 188,186', 2],
  ['188,186 290,128 290,214', 1],
  ['188,186 290,214 236,300', 3],
  ['112,300 188,186 236,300', 4],
  ['236,300 290,214 290,300', 0],
]

const SHARDS: [string, number][] = [
  ['30,58 128,40 92,136', 1],
  ['124,118 284,58 258,204', 3],
  ['258,204 284,58 290,190', 2],
  ['46,150 134,176 66,256', 2],
  ['110,214 250,204 176,300', 1],
  ['214,22 290,52 236,86', 4],
  ['30,270 92,238 114,300', 0],
]

const LIGHTS = Array.from({ length: 58 }, (_, i) => {
  const t = i / 57
  return { x: 30 + t * 260, y: 206 - Math.sin(t * Math.PI) * -26 + ((i * 37) % 23) - 8, r: 0.7 + ((i * 13) % 5) * 0.28 }
})

function Facets({ skin, set, opacity = 1 }: { skin: Skin; set: [string, number][]; opacity?: number }) {
  return (
    <g stroke={skin.line} strokeWidth="1.1" strokeLinejoin="round" opacity={opacity}>
      {set.map(([points, shade]) => (
        <polygon key={points} points={points} fill={skin.shades[shade]} />
      ))}
    </g>
  )
}

/** The picture behind the player. Drawn in the card's 320 × 448 space. */
export function CardArt({ kind, skin }: { kind: CardKind; skin: Skin }) {
  switch (kind) {
    case 'hattrick':
    case 'maestro':
    case 'wall':
      return <Facets skin={skin} set={CRYSTAL} />
    case 'motm':
      return <Facets skin={skin} set={SHARDS} />
    case 'perfect10':
      return (
        <>
          <g fill="none" stroke="#b9ae96" strokeWidth="1.2" opacity="0.7">
            <path d="M30 120 C80 100 90 150 140 132 S210 70 290 92" />
            <path d="M30 230 C70 200 110 236 150 214 S240 220 290 178" />
            <path d="M96 20 C104 60 74 90 88 130 S60 210 74 300" />
            <path d="M250 30 C236 80 262 120 244 170" />
          </g>
          <Facets skin={skin} set={[CRYSTAL[2], CRYSTAL[5], CRYSTAL[6], CRYSTAL[7], CRYSTAL[8]]} />
        </>
      )
    case 'inform':
      return (
        <>
          <polygon points="150,120 226,82 276,134 262,226 184,244 138,190" fill={skin.shades[1]} />
          <polygon points="150,120 226,82 206,162" fill={skin.shades[3]} />
          <polygon points="226,82 276,134 206,162" fill={skin.shades[2]} />
          <polygon points="206,162 262,226 184,244" fill={skin.shades[0]} />
          <polygon points="150,120 206,162 138,190" fill={skin.shades[4]} />
          <g fill="none" stroke={skin.line} strokeWidth="3" strokeLinejoin="round">
            <path d="M104 146 L196 52 L290 96 L290 230 L196 282 L112 238 Z" />
            <path d="M196 52 L206 162 L112 238 M206 162 L290 96 M104 146 L206 162 L196 282" strokeWidth="1.6" />
          </g>
          {['104,146', '196,52', '112,238', '196,282', '206,162'].map((point) => {
            const [x, y] = point.split(',')
            return <circle key={point} cx={x} cy={y} r="4.5" fill={skin.shades[2]} />
          })}
        </>
      )
    case 'saviour':
      return (
        <>
          <path d="M30 120 L90 150 L30 210 Z" fill="#13c8e6" opacity="0.85" />
          <path d="M290 120 L230 150 L290 210 Z" fill="#b512f0" opacity="0.9" />
          <g fill="#070a35" fillOpacity="0.82" stroke={skin.line} strokeWidth="1.1">
            <path d="M160 142 L128 96 L74 100 L52 146 L84 192 L136 190 Z" />
            <path d="M160 142 L192 96 L246 100 L268 146 L236 192 L184 190 Z" />
            <path d="M30 40 L112 58 L74 100 L30 116 Z M290 40 L208 58 L246 100 L290 116 Z" />
          </g>
          <path d="M30 186 Q160 236 290 186 L290 262 L30 262 Z" fill="#0a1450" />
          {LIGHTS.map((light, i) => (
            <circle key={i} cx={light.x} cy={light.y} r={light.r} fill="#d6ecff" opacity={0.55 + (i % 4) * 0.12} />
          ))}
          <ellipse cx="160" cy="270" rx="150" ry="24" fill="#2f8f3f" />
          <ellipse cx="160" cy="270" rx="34" ry="6" fill="none" stroke="#c8ffd0" strokeWidth="1.2" />
        </>
      )
    case 'redmist':
      return (
        <>
          <Facets skin={skin} set={SHARDS} opacity={0.55} />
          <g fill="none" stroke={skin.line} strokeWidth="1.6" strokeLinejoin="bevel">
            <path d="M206 140 L170 96 L176 58 L148 20 M206 140 L250 104 L290 100 M206 140 L240 190 L232 236 L262 300" />
            <path d="M206 140 L150 160 L112 146 L60 180 L30 176 M206 140 L170 200 L136 226 L120 300 M170 96 L130 90 L96 60" />
          </g>
          <rect x="222" y="40" width="42" height="58" rx="5" fill="#ff3b45" stroke="#ffd0cc" strokeWidth="2" transform="rotate(14 243 69)" />
        </>
      )
    case 'runaway':
      return (
        <>
          <g fill={skin.shades[2]} transform="rotate(-14 160 160)">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${-30 + i * 36} 196 l18 0 l-22 40 l-18 0 Z`} />
            ))}
          </g>
          <g fill="none" stroke={skin.shades[3]} strokeWidth="9" opacity="0.4">
            {[70, 110, 150, 190, 230].map((x) => (
              <path key={x} d={`M${x} 60 l28 34 l-28 34`} />
            ))}
          </g>
        </>
      )
    case 'ghost':
      return (
        <>
          <g fill={skin.shades[3]}>
            <ellipse cx="190" cy="120" rx="92" ry="70" opacity="0.2" />
            <ellipse cx="150" cy="210" rx="120" ry="46" opacity="0.18" />
            <ellipse cx="226" cy="190" rx="70" ry="84" opacity="0.16" />
          </g>
          <g fill="none" stroke={skin.line} strokeWidth="1.8" strokeLinejoin="bevel" opacity="0.85">
            <path d="M96 24 L112 70 L92 92 L118 150 L100 176 L114 236" />
            <path d="M270 30 L252 84 L276 112 L258 168 L280 206 L266 262" />
            <path d="M112 70 L140 86 M258 168 L236 184" strokeWidth="1.1" />
          </g>
        </>
      )
    case 'ballon':
      return (
        <>
          <g fill={skin.shades[1]} opacity="0.28">
            {Array.from({ length: 16 }, (_, i) => (
              <path key={i} d="M176 150 L170 -90 L182 -90 Z" transform={`rotate(${i * 22.5} 176 150)`} />
            ))}
          </g>
          <circle cx="182" cy="152" r="86" fill="#0c0904" stroke={skin.line} strokeWidth="2.5" />
        </>
      )
    default:
      return <Facets skin={skin} set={CRYSTAL} opacity={0.5} />
  }
}
