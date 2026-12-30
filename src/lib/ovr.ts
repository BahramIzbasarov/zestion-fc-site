import type { PlayerStats } from '../types'

/**
 * Club OVR, 55–92.
 *
 * 52
 * + avg rating × 3.6
 * + goals per game × 7
 * + assists per game × 4.5
 * + (pass % − 70) × 0.10
 * + (tackle % − 25) × 0.06
 * + MOTM × 0.7
 * − red cards × 0.9
 * − 1.5 for each game short of 5
 *
 * Players with 0 games have no OVR.
 */
export const OVR_FORMULA =
  "52 + avg rating × 3.6 + goals/game × 7 + assists/game × 4.5 + (pass% − 70) × 0.10 + (tackle% − 25) × 0.06 + MOTM × 0.7 − red cards × 0.9 − 1.5 per missing game under 5. Clamped to 55–92. Zero games: no OVR."

export function computeOvr(player: PlayerStats): number | null {
  if (!player.games || player.avg_rating == null) return null
  const gpg = player.goals / player.games
  const apg = player.assists / player.games
  let raw =
    52 +
    player.avg_rating * 3.6 +
    gpg * 7 +
    apg * 4.5 +
    ((player.pass_pct ?? 70) - 70) * 0.1 +
    ((player.tackle_pct ?? 25) - 25) * 0.06 +
    player.motm * 0.7 -
    player.red_cards * 0.9
  if (player.games < 5) raw -= (5 - player.games) * 1.5
  return Math.max(55, Math.min(92, Math.round(raw)))
}

export function faceStats(player: PlayerStats) {
  return {
    gls: player.goals,
    ast: player.assists,
    rat: player.avg_rating == null ? null : Math.round(player.avg_rating * 10),
    pas: player.pass_pct == null ? null : Math.round(player.pass_pct),
    sho: player.shot_conversion_pct == null ? null : Math.round(player.shot_conversion_pct),
    tkl: player.tackle_pct == null ? null : Math.round(player.tackle_pct),
  }
}
