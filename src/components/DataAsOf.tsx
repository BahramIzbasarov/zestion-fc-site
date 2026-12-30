import type { Dict } from '../i18n'
import { formatPragueStamp } from '../lib/format'
import type { Lang, Report } from '../types'

export function DataAsOf({ report, lang, dict }: { report: Report; lang: Lang; dict: Dict }) {
  const latest = report.latest_match
  return (
    <p className="pt-6 text-center text-xs leading-relaxed text-mute">
      {dict.dataAsOf} {formatPragueStamp(report.data_as_of ?? report.generated_at, lang)}
      {latest ? ` · ${dict.lastMatch}: ${latest.opponent} ${latest.score}` : ''}
    </p>
  )
}
