import type { Dict } from '../i18n'
import { cardsForMatch, realScore } from '../lib/cards'
import { formatPragueClock, scoreText } from '../lib/format'
import type { Match } from '../types'
import { type CardContext } from './CardViews'
import { earnedFace, FutCard } from './FutCard'
import { ResultChip } from './ui'

export function matchClock(match: Match, ctx: CardContext): string {
  return match.played_at ? formatPragueClock(match.played_at, ctx.lang) : (match.date.split(' ')[1] ?? '')
}

export function sameScore(match: Match): boolean {
  const real = realScore(match)
  return real[0] === match.ea_score[0] && real[1] === match.ea_score[1]
}

function statusShort(match: Match, dict: Dict): string {
  return match.result === 'dnf_loss' || match.result === 'dnf_win' ? dict.matches.quit : dict.matches.fullTime
}

/** Two-line scoreboard row; the cards the match produced sit at the end of it. */
export function MatchRow({ match, ctx, onOpen }: { match: Match; ctx: CardContext; onOpen: () => void }) {
  const { dict, lang } = ctx
  const [gf, ga] = realScore(match)
  const cards = cardsForMatch(ctx.data, match)
  return (
    <button type="button" onClick={onOpen} className="press flex w-full items-center gap-3 px-4 py-2.5 text-left">
      <span className="w-10 shrink-0 text-center text-xs leading-5 text-mute">
        <span className="block tabular-nums">{matchClock(match, ctx)}</span>
        <span className="block">{statusShort(match, dict)}</span>
      </span>
      <span className="min-w-0 flex-1 text-[15px] leading-6">
        <span className={`flex justify-between gap-3 ${gf < ga ? 'text-mute' : 'font-semibold'}`}>
          <span className="truncate">Zestion</span>
          <span className="tabular-nums">{gf}</span>
        </span>
        <span className={`flex justify-between gap-3 ${ga < gf ? 'text-mute' : 'font-semibold'}`}>
          <span className="truncate">{match.opponent}</span>
          <span className="tabular-nums">{ga}</span>
        </span>
        {sameScore(match) ? null : (
          <span className="block text-xs text-mute">
            {dict.matches.eaScore} {scoreText(match.ea_score)}
          </span>
        )}
      </span>
      <span className="flex w-[4.6rem] shrink-0 justify-end">
        {cards.slice(0, 3).map((card, i) => (
          <FutCard key={card.id} face={earnedFace(card, lang, dict)} mini className={`w-7 ${i ? '-ml-1.5' : ''}`} />
        ))}
      </span>
      <ResultChip result={match.result} dict={dict} />
    </button>
  )
}
