import { Kicker, Panel, ResultChip } from '../components/ui'
import type { Dict } from '../i18n'
import { loc } from '../i18n'
import { formatPragueStamp, num, scoreText } from '../lib/format'
import { renderMarkdown } from '../lib/markdown'
import type { ClubData, Lang, Match, MatchResult } from '../types'

function statusLabel(result: MatchResult, dict: Dict): string {
  if (result === 'dnf_loss') return dict.matches.statusWeQuit
  if (result === 'dnf_win') return dict.matches.statusTheyQuit
  return dict.matches.statusCompleted
}

function displayScore(match: Match): string {
  return scoreText(match.actual_score ?? match.ea_score)
}

export function MatchPage({
  data,
  matchId,
  lang,
  dict,
  onBack,
}: {
  data: ClubData
  matchId: string
  lang: Lang
  dict: Dict
  onBack: () => void
}) {
  const match = data.report.matches.find((item) => item.matchId === matchId)
  if (!match) {
    return (
      <div className="tab-enter space-y-4">
        <button type="button" onClick={onBack} className="text-sm text-cyan">
          {dict.matches.back}
        </button>
        <p className="text-mute">{dict.matches.missing}</p>
      </div>
    )
  }

  const names = new Map(data.report.players_all.map((player) => [player.gamertag, player.name]))
  const events = match.events ?? []
  const reaction = data.reactions[match.matchId]
  const reportText = reaction ? (lang === 'ru' ? reaction.ru || reaction.en : reaction.en || reaction.ru) : ''
  const played = match.played_at ?? match.date

  return (
    <div className="tab-enter space-y-4">
      <button type="button" onClick={onBack} className="text-sm text-cyan">
        {dict.matches.back}
      </button>

      <Panel>
        <Kicker>{dict.matches.vs}</Kicker>
        <div className="mt-1 font-display text-5xl leading-none">{displayScore(match)}</div>
        <h1 className="mt-2 font-display text-3xl uppercase leading-none">{match.opponent}</h1>
        <p className="mt-2 text-sm text-mute">
          {match.played_at ? formatPragueStamp(match.played_at, lang) : played}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ResultChip result={match.result} dict={dict} long />
          <span className="rounded-md border border-white/15 px-2 py-0.5 font-display text-sm tracking-wider text-mute">
            {statusLabel(match.result, dict)}
          </span>
        </div>
        {match.actual_score &&
        (match.actual_score[0] !== match.ea_score[0] || match.actual_score[1] !== match.ea_score[1]) ? (
          <p className="mt-2 text-xs text-mute">
            {dict.matches.eaScore} {scoreText(match.ea_score)} · {dict.matches.actual} {scoreText(match.actual_score)}
          </p>
        ) : null}
      </Panel>

      {events.length ? (
        <div className="flex flex-wrap gap-2">
          {events.map((event, index) => (
            <span
              key={`${event.kind}-${event.player ?? 'team'}-${index}`}
              className="rounded-full border border-white/12 bg-white/5 px-3 py-1 text-sm text-ink"
            >
              {lang === 'ru' ? event.ru || event.en : event.en || event.ru}
            </span>
          ))}
        </div>
      ) : null}

      <Panel className="overflow-x-auto px-3">
        <Kicker>{dict.matches.stats}</Kicker>
        <table className="mt-3 w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="uppercase tracking-wider text-mute">
              <th className="pb-2 pr-1 font-medium">{dict.matches.player}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.rat}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.gls}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.ast}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.sho}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.pas}</th>
              <th className="pb-2 pr-1 font-medium">{dict.stats.tkl}</th>
              <th className="pb-2 font-medium">{dict.matches.minutes}</th>
            </tr>
          </thead>
          <tbody>
            {match.players
              .slice()
              .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
              .map((player) => (
                <tr key={player.gamertag} className="border-t border-white/8">
                  <td className="py-2 pr-1">
                    <div className="max-w-[6.4rem] text-xs leading-tight">{loc(names.get(player.gamertag), lang) || player.gamertag}</div>
                    <div className="text-[10px] text-mute">
                      {player.mom ? dict.matches.motm : null}
                      {player.mom && player.redcards ? ' · ' : null}
                      {player.redcards ? `${dict.squad.reds} ${player.redcards}` : null}
                    </div>
                  </td>
                  <td className="py-2 pr-1 font-display text-base text-cyan">{num(player.rating, 1)}</td>
                  <td className="py-2 pr-1">{player.goals}</td>
                  <td className="py-2 pr-1">{player.assists}</td>
                  <td className="py-2 pr-1">{player.shots}</td>
                  <td className="py-2 pr-1">
                    {player.passesmade}/{player.passattempts}
                  </td>
                  <td className="py-2 pr-1">
                    {player.tacklesmade}/{player.tackleattempts}
                  </td>
                  <td className="py-2">{Math.round(player.secondsPlayed / 60)}'</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Panel>

      {reaction && reportText ? (
        <Panel>
          <Kicker>{dict.matches.ratReport}</Kicker>
          <p className="mt-1 text-xs text-mute">
            {dict.matches.writtenAt} {formatPragueStamp(reaction.written_at, lang)}
          </p>
          <div
            className="rat-report mt-3 space-y-3 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(reportText) }}
          />
        </Panel>
      ) : null}
    </div>
  )
}
