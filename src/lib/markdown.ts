function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function inline(value: string): string {
  return value
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
}

/** The opening of a report as plain text, for a teaser. React escapes it. */
export function firstParagraph(source: string): string {
  const [first = ''] = source.replace(/\r\n/g, '\n').trim().split(/\n{2,}/)
  return first.replace(/[*`#]/g, '').replace(/\s+/g, ' ').trim()
}

/** Render a small Markdown subset. Source HTML is escaped and never passed through. */
export function renderMarkdown(source: string): string {
  const escaped = escapeHtml(source.replace(/\r\n/g, '\n').trim())
  if (!escaped) return ''
  return escaped
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n')
      if (lines.every((line) => /^[-*]\s+/.test(line))) {
        const items = lines.map((line) => `<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`).join('')
        return `<ul>${items}</ul>`
      }
      return `<p>${lines.map((line) => inline(line)).join('<br />')}</p>`
    })
    .join('')
}
