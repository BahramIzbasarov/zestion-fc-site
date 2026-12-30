import type { Dict } from '../i18n'
import { formatPragueStamp } from '../lib/format'
import type { Lang, Report } from '../types'

export function DataAsOf({ report, lang, dict }: { report: Report; lang: Lang; dict: Dict }) {
  const asOf = report.data_as_of ?? report.generated_at
  const latest = report.latest_match
  const stamp = formatPragueStamp(asOf, lang)
  const last = latest ? `${latest.opponent} ${latest.score}` : null

  return (
    <p className="mb-3 text-center text-[11px] leading-relaxed text-mute">
      {dict.dataAsOf} {stamp}
      {last ? ` · ${dict.lastMatch}: ${last}` : ''}
    </p>
  )
}
