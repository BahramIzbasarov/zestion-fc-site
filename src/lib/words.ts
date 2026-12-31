import type { Dict } from '../i18n'
import type { Award, AwardHolder, ClubData, Lang } from '../types'
import { OVR_FORMULA } from './ovr'

/**
 * The data files give formulas in English only. These are translations of the exact
 * published text: if a formula changes there, the new English text shows until it is
 * translated here, so the site never explains an old rule.
 */
const FORMULAS_RU: Record<string, string> = {
  [OVR_FORMULA]:
    '52 + средний рейтинг × 3,6 + голы за матч × 7 + передачи за матч × 4,5 + (точность паса − 70) × 0,10 + (успешные отборы − 25) × 0,06 + MVP × 0,7 − красные × 0,9 − 1,5 за каждый матч, которого не хватает до 5. Итог от 55 до 92. Без матчей OVR нет.',
  'per game: (3*goals + 2*assists + 2*MOTM + 2*avg rating - 3*red cards - 2*left-first) / games; min 3 games; all matches incl. DNF with recovered stats':
    '(3 × голы + 2 × передачи + 2 × MVP + 2 × средний рейтинг − 3 × красные − 2 × первым ушёл) / матчи. Минимум 3 матча. Считаются все матчи, включая ливы.',
  'avg rating + 0.5*goals per game + 0.3*assists per game + 0.3*MOTM per game - 0.5*red cards per game - 0.3*first-to-leave per game; players with at least 1 game that week; weeks are ISO weeks of the session date (06:00 boundary)':
    'Средний рейтинг + 0,5 × голы за матч + 0,3 × передачи за матч + 0,3 × MVP за матч − 0,5 × красные за матч − 0,3 × первым ушёл за матч. Нужен хотя бы один матч за неделю. Игровой день заканчивается в 6 утра.',
}

export function formulaText(source: string | undefined, lang: Lang): string {
  if (!source) return ''
  return lang === 'ru' ? (FORMULAS_RU[source] ?? source) : source
}

/** What an award was given for, built from the numbers so it reads in both languages. */
export function awardDetail(key: string, holder: AwardHolder, data: ClubData, dict: Dict): string {
  const player = data.report.players_all.find((item) => item.gamertag === holder.gamertag)
  if (!player) return holder.detail
  const { squad } = dict
  const fact = (label: string, value: string | number) => `${label}: ${value}`
  const games = fact(squad.games, player.games)
  const facts: Record<string, string[]> = {
    ballon_drat: [
      fact(squad.goals, player.goals),
      fact(squad.assists, player.assists),
      fact(squad.rating, player.avg_rating?.toFixed(2) ?? '–'),
      games,
    ],
    rage_quitter: [fact(dict.rage.leftFirst, holder.score)],
    ghost: [fact(squad.goals, player.goals), fact(squad.assists, player.assists), games],
    golden_mustard: [fact(dict.awards.yellows, holder.score), games],
    iron_man: [fact(dict.matches.minutes, Math.floor(holder.score)), games],
    sniper: [fact(squad.goals, player.goals), fact(squad.shots, `${Math.round(holder.score * 100)}%`)],
    playmaker: [fact(squad.assists, player.assists), games],
    red_menace: [fact(squad.reds, player.red_cards), games],
  }
  return facts[key]?.join(' · ') ?? holder.detail
}

/** Splits "Sniper (best conversion)" into the name and what it is for. */
export function awardTitle(award: Award, lang: Lang): { name: string; rule: string } {
  const title = award.title[lang] || award.title.en
  const found = title.match(/^(.*?)\s*\((.*)\)\s*$/)
  return found ? { name: found[1], rule: found[2] } : { name: title, rule: '' }
}

/** `2026-W53` as the days it covers, Monday to Sunday. */
export function weekDays(week: string, lang: Lang): string {
  const found = week.match(/^(\d{4})-W(\d{2})$/)
  if (!found) return week
  // 4 January is always in ISO week 1.
  const start = new Date(Date.UTC(Number(found[1]), 0, 4))
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7) + (Number(found[2]) - 1) * 7)
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 6)
  const day = new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' })
  return `${day.format(start)} – ${day.format(end)}`
}
