import type { EarnedCard } from './cards'
import type { ClubData } from '../types'

const ME = 'zestion-me'
const SEEN = 'zestion-seen'

/** Value for a visitor who said they are only watching. */
export const NOBODY = 'none'

/** The gamertag this visitor said is theirs, `NOBODY`, or null if they were never asked. */
export const readMe = (): string | null => localStorage.getItem(ME)

export function saveMe(gamertag: string | null) {
  if (gamertag) localStorage.setItem(ME, gamertag)
  else localStorage.removeItem(ME)
}

// Read once, so what was new on arrival stays marked for the whole visit.
const seenOnArrival = Number(localStorage.getItem(SEEN)) || null

const playedAt = (iso?: string) => (iso ? Date.parse(iso) || 0 : 0)

export function markSeen(data: ClubData) {
  const newest = Math.max(0, ...data.report.matches.map((match) => playedAt(match.played_at)))
  if (newest) localStorage.setItem(SEEN, String(newest))
}

/** Earned since the last visit. Nothing is new on the first one. */
export function isNewCard(card: EarnedCard): boolean {
  return seenOnArrival != null && playedAt(card.match.played_at) > seenOnArrival
}
