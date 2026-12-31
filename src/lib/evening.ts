import type { ClubData, Localized, Match, Report } from '../types'
import { realScore } from './cards'
import { isLoss, isWin } from './format'

type Session = Report['narrative']['sessions'][number]

export interface Evening {
  session: Session
  /** In the order they were played. */
  matches: Match[]
  wins: number
  draws: number
  losses: number
  scorers: { gamertag: string; name: Localized; goals: number }[]
  /** Best average rating over the evening, among players with at least half its matches. */
  best: { gamertag: string; rating: number } | null
}

function build(data: ClubData, session: Session): Evening | null {
  const ids = session.match_ids ?? []
  const matches = ids.flatMap((id) => data.report.matches.find((match) => match.matchId === id) ?? [])
  if (!matches.length) return null

  const ratings = new Map<string, number[]>()
  for (const match of matches) {
    for (const row of match.players) {
      if (row.rating == null || row.secondsPlayed <= 0) continue
      ratings.set(row.gamertag, [...(ratings.get(row.gamertag) ?? []), row.rating])
    }
  }
  const averages = [...ratings]
    .filter(([, list]) => list.length >= matches.length / 2)
    .map(([gamertag, list]) => ({ gamertag, rating: list.reduce((sum, value) => sum + value, 0) / list.length }))
    .sort((a, b) => b.rating - a.rating)

  const top = session.top_scorers ?? []
  const most = Math.max(0, ...top.map((row) => row.goals))
  return {
    session,
    matches,
    wins: matches.filter((match) => isWin(match.result)).length,
    draws: matches.filter((match) => match.result === 'draw').length,
    losses: matches.filter((match) => isLoss(match.result)).length,
    scorers: most ? top.filter((row) => row.goals === most) : [],
    best: averages[0] ?? null,
  }
}

/** Playing sessions, newest first. A match after midnight belongs to the evening it was part of. */
export function evenings(data: ClubData): Evening[] {
  return (data.report.narrative.sessions ?? [])
    .flatMap((session) => build(data, session) ?? [])
    .sort((a, b) => b.session.session.localeCompare(a.session.session))
}

export function goalsText(matches: Match[]): string {
  const total = matches.map(realScore).reduce(([gf, ga], [a, b]) => [gf + a, ga + b], [0, 0])
  return total.join(':')
}
