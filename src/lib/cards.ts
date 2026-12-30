import type { ClubData, Match, MatchPlayer } from '../types'
import { ballonWinnerTag } from './load.ts'
import { computeOvr } from './ovr.ts'

/** Cards earned in a match, strongest first. A player gets at most one per match. */
export const EARNED_KINDS = [
  'perfect10',
  'hattrick',
  'saviour',
  'maestro',
  'wall',
  'motm',
  'inform',
  'redmist',
  'runaway',
  'ghost',
] as const

export type EarnedKind = (typeof EARNED_KINDS)[number]
export type BaseKind = 'ballon' | 'gold' | 'silver' | 'bronze' | 'blank'
export type CardKind = EarnedKind | BaseKind

const SHAME: EarnedKind[] = ['redmist', 'runaway', 'ghost']

/** Added to the player's club OVR to get the number printed on the card. */
const BOOST: Record<EarnedKind, number> = {
  perfect10: 10,
  hattrick: 7,
  saviour: 6,
  maestro: 4,
  wall: 4,
  motm: 3,
  inform: 2,
  redmist: -8,
  runaway: -12,
  ghost: -15,
}

/** How many of a player's own latest matches a good card stays on their profile. */
export const CARD_LIFETIME = 3

export interface EarnedCard {
  id: string
  kind: EarnedKind
  /** Every rule the performance met, `kind` first. */
  feats: EarnedKind[]
  gamertag: string
  ovr: number
  match: Match
  stats: MatchPlayer
}

export function isShame(kind: CardKind): boolean {
  return (SHAME as CardKind[]).includes(kind)
}

export function realScore(match: Match): [number, number] {
  return match.actual_score ?? match.ea_score
}

function played(row: MatchPlayer): boolean {
  return row.source !== 'did_not_play' && row.secondsPlayed > 0
}

function best(rows: MatchPlayer[], value: (row: MatchPlayer) => number): MatchPlayer | undefined {
  return rows.slice().sort((a, b) => value(b) - value(a) || (b.rating ?? 0) - (a.rating ?? 0))[0]
}

/** The one player who dragged a tight match over the line, if there was one. */
function saviourOf(match: Match, rows: MatchPlayer[]): string | undefined {
  const top = best(rows, (row) => row.goals + row.assists)
  if (!top) return undefined
  if (match.events?.some((event) => event.kind === 'comeback')) return top.gamertag
  const [gf, ga] = realScore(match)
  const tight = (match.result === 'win' && gf - ga === 1) || match.result === 'draw'
  const share = top.goals + top.assists
  return tight && share >= 2 && share >= gf / 2 ? top.gamertag : undefined
}

function wallOf(match: Match, rows: MatchPlayer[]): string | undefined {
  const top = best(rows, (row) => row.tacklesmade)
  if (!top) return undefined
  const cleanSheet = match.events?.some((event) => event.kind === 'clean_sheet')
  const lost = match.result === 'loss' || match.result === 'dnf_loss'
  return (cleanSheet && top.tacklesmade >= 2) || (!lost && top.tacklesmade >= 10) ? top.gamertag : undefined
}

export function cardsForMatch(data: ClubData, match: Match): EarnedCard[] {
  const rows = match.players.filter(played)
  const saviour = saviourOf(match, rows)
  const wall = wallOf(match, rows)

  return rows
    .flatMap((row): EarnedCard[] => {
      const has = (kind: string) =>
        match.events?.some((event) => event.kind === kind && event.player === row.gamertag) ?? false
      const rating = row.rating ?? 0
      const met: Record<EarnedKind, boolean> = {
        perfect10: has('perfect_10') || rating >= 10,
        hattrick: has('hat_trick') || row.goals >= 3,
        saviour: saviour === row.gamertag,
        maestro: row.assists >= 3,
        wall: wall === row.gamertag,
        motm: has('motm') || row.mom > 0,
        inform: has('brace') || rating >= 8.5,
        redmist: has('red_card') || row.redcards > 0,
        runaway: has('left_early'),
        // Recovered ratings are estimates, too shaky to shame anyone with.
        ghost: row.source === 'ea' && row.rating != null && row.rating < 6,
      }
      const feats = EARNED_KINDS.filter((kind) => met[kind])
      const kind = feats[0]
      if (!kind) return []
      const player = data.report.players_all.find((item) => item.gamertag === row.gamertag)
      const base = (player && computeOvr(player)) ?? 60
      const extra = kind === 'hattrick' ? Math.max(0, row.goals - 3) : 0
      return [
        {
          id: `${match.matchId}~${row.gamertag}`,
          kind,
          feats,
          gamertag: row.gamertag,
          ovr: Math.max(40, Math.min(99, base + BOOST[kind] + extra)),
          match,
          stats: row,
        },
      ]
    })
    .sort((a, b) => EARNED_KINDS.indexOf(a.kind) - EARNED_KINDS.indexOf(b.kind) || b.ovr - a.ovr)
}

/** Every card ever earned, newest match first. */
export function allCards(data: ClubData): EarnedCard[] {
  return data.report.matches.flatMap((match) => cardsForMatch(data, match))
}

/**
 * The card a player is wearing right now: the strongest good card from their last few
 * matches, or a shame card if their very last match earned one.
 */
export function currentCard(data: ClubData, cards: EarnedCard[], gamertag: string): EarnedCard | null {
  const recent = data.report.matches
    .filter((match) => match.players.some((row) => row.gamertag === gamertag && played(row)))
    .slice(0, CARD_LIFETIME)
    .map((match) => match.matchId)
  const mine = cards.filter((card) => card.gamertag === gamertag && recent.includes(card.match.matchId))
  const good = mine
    .filter((card) => !isShame(card.kind))
    .sort((a, b) => EARNED_KINDS.indexOf(a.kind) - EARNED_KINDS.indexOf(b.kind))
  return good[0] ?? mine.find((card) => card.match.matchId === recent[0]) ?? null
}

/** Base cards follow the squad ranking: top third gold, bottom third bronze, the rest silver. */
export function baseKind(data: ClubData, gamertag: string): BaseKind {
  if (gamertag === ballonWinnerTag(data)) return 'ballon'
  const ranked = data.report.players_all
    .map((player) => ({ tag: player.gamertag, ovr: computeOvr(player) }))
    .filter((row) => row.ovr != null)
    .sort((a, b) => (b.ovr ?? 0) - (a.ovr ?? 0))
  const index = ranked.findIndex((row) => row.tag === gamertag)
  if (index < 0) return 'blank'
  if (index < Math.ceil(ranked.length / 3)) return 'gold'
  return index >= ranked.length - Math.floor(ranked.length / 3) ? 'bronze' : 'silver'
}
