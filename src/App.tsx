import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CardViewer, type CardContext } from './components/CardViews'
import { DataAsOf } from './components/DataAsOf'
import { BackIcon, NAV_ICONS } from './components/icons'
import { PlayerSheet } from './components/Sheets'
import { useInk } from './components/Tabs'
import { Crest } from './components/ui'
import { t } from './i18n'
import { allCards, realScore } from './lib/cards'
import { loadClubData } from './lib/load'
import { gsap, motionOk, useGSAP } from './lib/motion'
import { CardsTab } from './tabs/CardsTab'
import { CLUB_SECTIONS, ClubTab, type ClubSection } from './tabs/ClubTab'
import { HomeTab } from './tabs/HomeTab'
import { MatchPage } from './tabs/MatchPage'
import { MatchesTab, type MatchFilter } from './tabs/MatchesTab'
import { SquadTab } from './tabs/SquadTab'
import type { ClubData, Lang } from './types'

type Tab = 'home' | 'matches' | 'cards' | 'squad' | 'club'

const TABS: Tab[] = ['home', 'matches', 'cards', 'squad', 'club']

interface Route {
  tab: Tab
  section: ClubSection
  player?: string
  match?: string
  /** `<matchId>~<gamertag>`, an earned card open on top of the page. */
  card?: string
}

function parseHash(): Route {
  const [path, query] = window.location.hash.replace(/^#\/?/, '').split('?')
  const [head, id] = path.split('/')
  const card = new URLSearchParams(query).get('card') ?? undefined
  const route: Route = { tab: 'home', section: 'awards', card }
  if (CLUB_SECTIONS.includes(head as ClubSection)) return { ...route, tab: 'club', section: head as ClubSection }
  if (head === 'squad') return { ...route, tab: 'squad', player: id || undefined }
  if (head === 'matches') return { ...route, tab: 'matches', match: id || undefined }
  if (TABS.includes(head as Tab)) return { ...route, tab: head as Tab }
  return route
}

const currentPath = () => window.location.hash.split('?')[0]

const go = (path: string) => {
  window.location.hash = `#/${path}`
}
const tabPath = (tab: Tab) => (tab === 'club' ? 'awards' : tab)

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('zestion-lang') === 'ru' ? 'ru' : 'en'))
  const [data, setData] = useState<ClubData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState(parseHash)
  const [filter, setFilter] = useState<MatchFilter>('all')
  const [scoreHidden, setScoreHidden] = useState(false)
  const dict = t(lang)

  const load = useCallback((showError: boolean) => {
    if (showError) setError(null)
    loadClubData()
      .then((next) => {
        setData(next)
        setError(null)
      })
      .catch((err: unknown) => {
        if (showError) setError(err instanceof Error ? err.message : 'error')
      })
  }, [])

  useEffect(() => {
    load(true)
    const id = window.setInterval(() => load(false), 5 * 60 * 1000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') load(false)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    localStorage.setItem('zestion-lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const cards = useMemo(() => (data ? allCards(data) : []), [data])

  // The page under any sheet or card. Moving between pages animates; opening a sheet does not.
  const page = route.match ? `match/${route.match}` : route.tab
  const main = useRef<HTMLDivElement>(null)
  const lastPage = useRef(page)
  const scrolls = useRef(new Map<string, number>())
  const cameFrom = useRef('matches')

  useEffect(() => {
    const save = () => scrolls.current.set(page, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [page])

  useLayoutEffect(() => {
    if (lastPage.current === page) return
    // Leaving a match returns you to where you were in the list.
    const back = lastPage.current.startsWith('match/') && !page.startsWith('match/')
    window.scrollTo(0, back ? (scrolls.current.get(page) ?? 0) : 0)
  }, [page])

  useGSAP(
    () => {
      const from = lastPage.current
      lastPage.current = page
      if (from === page || !motionOk()) return
      const rank = (value: string) => (value.startsWith('match/') ? TABS.length : TABS.indexOf(value as Tab))
      const deep = from.startsWith('match/') || page.startsWith('match/')
      const side = rank(page) >= rank(from) ? 1 : -1
      gsap.fromTo(
        main.current,
        { x: side * (deep ? 160 : 48), opacity: 0 },
        { x: 0, opacity: 1, duration: deep ? 0.5 : 0.4, ease: 'expo.out', overwrite: true, clearProps: 'transform,opacity' },
      )
    },
    { dependencies: [page] },
  )

  if (error) {
    return (
      <main className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <p>{dict.loadError}</p>
          <p className="mt-2 text-xs text-mute">{error}</p>
          <button type="button" onClick={() => load(true)} className="press mt-5 min-h-11 rounded-full bg-ink px-5 font-semibold text-black">
            {dict.retry}
          </button>
        </div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-5xl space-y-3 px-4 pt-[4.25rem]" aria-busy="true">
        <p className="sr-only">{dict.loading}</p>
        <div className="skeleton h-80 rounded-2xl" />
        <div className="skeleton h-40 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </main>
    )
  }

  const ctx: CardContext = { data, cards, lang, dict, onOpenCard: (id) => (window.location.hash = `${currentPath() || '#/home'}?card=${encodeURIComponent(id)}`) }
  const openMatch = (id: string) => {
    if (!route.match) cameFrom.current = route.tab === 'club' ? route.section : route.tab
    go(`matches/${id}`)
  }
  const openPlayer = (tag: string) => go(`squad/${tag}`)
  const closeCard = () => (window.location.hash = currentPath())
  const match = route.match ? data.report.matches.find((item) => item.matchId === route.match) : undefined
  const openCard = route.card ? cards.find((card) => card.id === route.card) : undefined

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-30 bg-page">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          {route.match ? (
            <>
              <button type="button" onClick={() => go(cameFrom.current)} aria-label={dict.matches.back} className="-ml-2 grid h-11 w-11 place-items-center">
                <BackIcon />
              </button>
              {match ? (
                <p
                  aria-hidden={!scoreHidden}
                  className={`flex min-w-0 flex-1 items-center justify-center gap-3 transition duration-300 motion-reduce:transition-none ${scoreHidden ? '' : 'translate-y-3 opacity-0'}`}
                >
                  <Crest className="h-7 w-7 rounded-md" />
                  <span className="font-display text-2xl tabular-nums">{realScore(match).join(':')}</span>
                  <span className="truncate text-sm font-semibold">{match.opponent}</span>
                </p>
              ) : null}
            </>
          ) : (
            <button type="button" onClick={() => go('home')} className="flex min-h-11 items-center gap-2.5 text-left">
              <Crest className="h-9 w-9 rounded-lg" />
              <span className="text-lg font-bold">{dict.club}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ru' : 'en')}
            aria-label={lang === 'en' ? 'Переключить на русский' : 'Switch to English'}
            className="press min-h-11 shrink-0 px-1 text-sm font-semibold text-mute"
          >
            <span className={lang === 'en' ? 'text-ink' : ''}>{dict.langEn}</span> / <span className={lang === 'ru' ? 'text-ink' : ''}>{dict.langRu}</span>
          </button>
        </div>
        <div className="mx-auto hidden max-w-5xl border-b border-line px-4 md:block">
          <MainNav tab={route.tab} labels={dict.tabs} variant="bar" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl overflow-x-clip px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-3 md:pb-10">
        <div ref={main}>
          {route.match ? (
            <MatchPage key={route.match} ctx={ctx} matchId={route.match} onScoreHidden={setScoreHidden} onOpenPlayer={openPlayer} />
          ) : route.tab === 'home' ? (
            <HomeTab ctx={ctx} onOpenMatch={openMatch} onOpenPlayer={openPlayer} onAllMatches={() => go('matches')} />
          ) : route.tab === 'matches' ? (
            <MatchesTab ctx={ctx} filter={filter} onFilter={setFilter} onOpen={openMatch} />
          ) : route.tab === 'cards' ? (
            <CardsTab ctx={ctx} />
          ) : route.tab === 'squad' ? (
            <SquadTab ctx={ctx} onOpen={openPlayer} />
          ) : (
            <ClubTab ctx={ctx} section={route.section} onSection={go} onOpenMatch={openMatch} onOpenPlayer={openPlayer} />
          )}
          <DataAsOf report={data.report} lang={lang} dict={dict} />
        </div>
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black to-transparent px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-8 md:hidden">
        <MainNav tab={route.tab} labels={dict.tabs} variant="pill" />
      </div>

      {route.player ? <PlayerSheet key={route.player} ctx={ctx} gamertag={route.player} onClose={() => go('squad')} /> : null}
      {openCard ? (
        <CardViewer
          key={openCard.id}
          ctx={ctx}
          card={openCard}
          onClose={closeCard}
          onOpenMatch={() => openMatch(openCard.match.matchId)}
          onOpenPlayer={() => openPlayer(openCard.gamertag)}
        />
      ) : null}
    </div>
  )
}

/** The same five tabs as a floating pill on phones and an underlined bar on wide screens. */
function MainNav({ tab, labels, variant }: { tab: Tab; labels: Record<Tab, string>; variant: 'pill' | 'bar' }) {
  const root = useRef<HTMLElement>(null)
  useInk(root, tab, TABS.map((id) => labels[id]).join())
  const pill = variant === 'pill'
  return (
    <nav
      ref={root}
      aria-label="Primary"
      className={pill ? 'pointer-events-auto relative mx-auto grid max-w-md grid-cols-5 rounded-full bg-raised/85 ring-1 ring-white/10 backdrop-blur-xl' : 'relative flex'}
    >
      <span className={`tab-ink absolute left-0 ${pill ? 'inset-y-1 rounded-full bg-black/55' : 'bottom-0 h-[3px] rounded-t bg-ink'}`} aria-hidden />
      {TABS.map((id) => (
        <button
          key={id}
          type="button"
          data-on={id === tab}
          aria-current={id === tab ? 'page' : undefined}
          onClick={() => go(tabPath(id))}
          className={
            pill
              ? 'press relative flex h-[3.75rem] min-w-0 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink transition-colors data-[on=true]:text-gold'
              : 'min-h-11 px-4 text-[15px] font-semibold text-mute transition-colors data-[on=true]:text-ink'
          }
        >
          {pill ? NAV_ICONS[id] : null}
          {labels[id]}
        </button>
      ))}
    </nav>
  )
}
