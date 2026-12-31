import type { ClubSection } from '../tabs/ClubTab'

export type Tab = 'home' | 'matches' | 'cards' | 'squad' | 'club'

export const TABS: Tab[] = ['home', 'matches', 'cards', 'squad', 'club']
const SECTIONS: ClubSection[] = ['awards', 'opponents', 'rage']

export interface Route {
  tab: Tab
  section: ClubSection
  player?: string
  match?: string
  /** `report` opens a match on the Rat's report. */
  view?: string
  /** `<matchId>~<gamertag>`, an earned card open on top of the page. */
  card?: string
}

export function parseHash(): Route {
  const [path, query] = window.location.hash.replace(/^#\/?/, '').split('?')
  const [head, id] = path.split('/')
  const params = new URLSearchParams(query)
  const route: Route = {
    tab: 'home',
    section: 'awards',
    card: params.get('card') ?? undefined,
    player: params.get('player') ?? undefined,
    view: params.get('view') ?? undefined,
  }
  if (SECTIONS.includes(head as ClubSection)) return { ...route, tab: 'club', section: head as ClubSection }
  if (head === 'squad') return { ...route, tab: 'squad', player: id || route.player }
  if (head === 'matches') return { ...route, tab: 'matches', match: id || undefined }
  if (TABS.includes(head as Tab)) return { ...route, tab: head as Tab }
  return route
}

type Overlay = 'player' | 'card'

/** The current hash with sheets and cards added or taken away. The page under them stays the same. */
function hashWith(changes: Partial<Record<Overlay, string | null>>): string {
  const [path, query] = (window.location.hash || '#/home').split('?')
  const params = new URLSearchParams(query)
  let page = path
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value)
    else params.delete(key)
    // `#/squad/<gamertag>` is the other spelling of an open player sheet.
    if (key === 'player') page = page.replace(/^(#\/squad)\/.*$/, '$1')
  }
  const rest = params.toString()
  return rest ? `${page}?${rest}` : page
}

/**
 * Entries this app pushed are marked, so closing something can step back over them.
 * On a link opened from outside there is nothing to step back to.
 */
const pushedHere = () => Boolean((window.history.state as { app?: boolean } | null)?.app)

// Stepping back takes a moment. A second tap on the same button must not step back twice.
let leaving = false
window.addEventListener('popstate', () => (leaving = false))
function stepBack() {
  if (leaving) return
  leaving = true
  window.history.back()
}

const announce = () => window.dispatchEvent(new HashChangeEvent('hashchange'))

export function go(path: string) {
  const hash = `#/${path}`
  if (hash === window.location.hash) return
  window.history.pushState({ app: true }, '', hash)
  announce()
}

export function openOverlay(kind: Overlay, id: string) {
  window.history.pushState({ app: true }, '', hashWith({ [kind]: id }))
  announce()
}

/** Swaps an open card for a player sheet, so closing the sheet lands on the page and not on the card. */
export function swapCardForPlayer(gamertag: string) {
  window.history.replaceState(window.history.state, '', hashWith({ card: null, player: gamertag }))
  announce()
}

export function closeOverlay(kind: Overlay) {
  if (!parseHash()[kind]) return
  if (pushedHere()) return stepBack()
  window.history.replaceState(null, '', hashWith({ [kind]: null }))
  announce()
}

export function goBack(fallback: string) {
  if (pushedHere()) stepBack()
  else go(fallback)
}
