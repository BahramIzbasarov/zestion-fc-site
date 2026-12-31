import type { ClubData, Match, PowerRow, RecordItem, Report } from '../types'

export type RaceRow = {
  gamertag: string
  name: { en: string; ru: string }
  score: number
}

function matchScore(match: Match): [number, number] {
  return match.actual_score ?? match.ea_score
}

function recordFromMatch(match: Match, value: number): RecordItem {
  const [gf, ga] = matchScore(match)
  return {
    value,
    matchId: match.matchId,
    date: match.date,
    opponent: match.opponent,
    score: `${gf}:${ga}`,
  }
}

function computeBiggest(matches: Match[], kind: 'win' | 'loss'): RecordItem | null {
  let best: { match: Match; diff: number; goals: number } | null = null
  for (const match of matches) {
    const [gf, ga] = matchScore(match)
    const diff = kind === 'win' ? gf - ga : ga - gf
    if (diff <= 0) continue
    const goals = kind === 'win' ? gf : ga
    if (!best || diff > best.diff || (diff === best.diff && goals > best.goals)) {
      best = { match, diff, goals }
    }
  }
  return best ? recordFromMatch(best.match, best.diff) : null
}

export function biggestWin(report: Report): RecordItem | null {
  return report.narrative.records?.biggest_win ?? computeBiggest(report.matches, 'win')
}

export function biggestDefeat(report: Report): RecordItem | null {
  return report.narrative.records?.biggest_loss ?? computeBiggest(report.matches, 'loss')
}

export function recordScore(item: RecordItem): string {
  if (item.score) {
    // A rage-quit reads "0:3 (real 1:3)". The real score is the one we show first everywhere.
    const real = item.score.match(/real (\d+):(\d+)/)
    if (real) return `${real[1]}:${real[2]}`
    const found = item.score.match(/(\d+)\s*[:–-]\s*(\d+)/)
    if (found) return `${found[1]}:${found[2]}`
  }
  return String(item.value)
}

export function ballonRace(data: ClubData): RaceRow[] {
  const table = data.report.narrative.awards.ballon_drat?.table ?? []
  if (table.length) {
    return table.map((row) => ({ gamertag: row.gamertag, name: row.name, score: row.score }))
  }
  const holders = data.report.narrative.awards.ballon_drat?.holders ?? []
  return holders.map((row) => ({ gamertag: row.gamertag, name: row.name, score: row.score }))
}

export function weeklyPower(data: ClubData): { week: string; matches: number; table: PowerRow[] } {
  const current = data.report.narrative.power_rankings?.current
  if (current?.table?.length) {
    return { week: current.week, matches: current.matches, table: current.table }
  }
  const fallback = data.awards?.powerRankings ?? []
  return {
    week: data.awards?.rankingWeek?.week ?? current?.week ?? '',
    matches: data.awards?.rankingWeek?.matches ?? current?.matches ?? 0,
    table: fallback.map((row) => ({
      rank: row.rank,
      gamertag: row.name,
      name: { en: row.name, ru: row.name },
      score: row.score,
      games: row.games ?? 0,
      goals: row.goals ?? 0,
      assists: row.assists ?? 0,
      avg_rating: row.avgRating ?? 0,
      red_cards: 0,
      left_first: 0,
      prev_rank: row.previousRank ?? null,
      movement: null,
    })),
  }
}

export function movementLabel(movement: number | null | undefined): string {
  if (movement == null) return ''
  if (movement > 0) return `↑ ${movement}`
  if (movement < 0) return `↓ ${Math.abs(movement)}`
  return '—'
}
