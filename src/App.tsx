import { useEffect, useMemo, useState } from 'react'
import { DataAsOf } from './components/DataAsOf'
import { PlayerSheet } from './components/Sheets'
import { t } from './i18n'
import { loadClubData } from './lib/load'
import { AwardsTab } from './tabs/AwardsTab'
import { HomeTab } from './tabs/HomeTab'
import { MatchPage } from './tabs/MatchPage'
import { MatchesTab } from './tabs/MatchesTab'
import { OpponentsTab } from './tabs/OpponentsTab'
import { RageTab } from './tabs/RageTab'
import { SquadTab } from './tabs/SquadTab'
import type { ClubData, Lang } from './types'

type Tab = 'home' | 'squad' | 'matches' | 'rage' | 'opponents' | 'awards'

const TABS: Tab[] = ['home', 'squad', 'matches', 'rage', 'opponents', 'awards']

function parseHash(): { tab: Tab; player?: string; match?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [tab, id] = raw.split('/')
  if (tab === 'squad' && id) return { tab: 'squad', player: id }
  if (tab === 'matches' && id) return { tab: 'matches', match: id }
  if (TABS.includes(tab as Tab)) return { tab: tab as Tab }
  return { tab: 'home' }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('zestion-lang') === 'ru' ? 'ru' : 'en'))
  const [data, setData] = useState<ClubData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [route, setRoute] = useState(parseHash)
  const dict = t(lang)

  const load = (showError: boolean) => {
    if (showError) setError(null)
    loadClubData()
      .then((next) => {
        setData(next)
        setError(null)
      })
      .catch((err: unknown) => {
        if (showError) setError(err instanceof Error ? err.message : 'error')
      })
  }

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
  }, [])

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    localStorage.setItem('zestion-lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  const go = (tab: Tab, id?: string) => {
    window.location.hash = id ? `#/${tab}/${id}` : `#/${tab}`
  }

  const tabLabel = useMemo(() => dict.tabs, [dict])

  if (error) {
    return (
      <main className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <p className="text-mute">{dict.loadError}</p>
          <p className="mt-2 text-xs text-mute">{error}</p>
          <button type="button" onClick={() => load(true)} className="mt-4 rounded-full bg-cyan px-4 py-2 font-display text-navy">
            {dict.retry}
          </button>
        </div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="grid min-h-svh place-items-center">
        <p className="font-display text-2xl uppercase tracking-[0.2em] text-cyan">{dict.loading}</p>
      </main>
    )
  }

  return (
    <div className="mx-auto min-h-svh max-w-5xl">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#070b14]/85 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => go('home')} className="flex items-center gap-2 text-left">
            <img src="/lore/crest.webp" alt="" className="h-10 w-10 rounded-lg object-cover" />
            <span>
              <span className="block font-display text-2xl uppercase leading-none tracking-wide">{dict.club}</span>
              <span className="text-[11px] text-mute">{dict.motto}</span>
            </span>
          </button>
          <div className="flex rounded-full border border-white/15 p-0.5">
            {(['en', 'ru'] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-2.5 py-1 font-display text-sm ${lang === code ? 'bg-cyan text-navy' : 'text-mute'}`}
              >
                {code === 'en' ? dict.langEn : dict.langRu}
              </button>
            ))}
          </div>
        </div>
        <nav className="mt-3 hidden gap-1 md:flex" aria-label="Primary">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => go(tab)}
              className={`rounded-full px-3 py-1.5 font-display text-sm uppercase tracking-wider ${
                route.tab === tab ? 'bg-white/10 text-cyan' : 'text-mute'
              }`}
            >
              {tabLabel[tab]}
            </button>
          ))}
        </nav>
      </header>

      <main className="safe-bottom px-4 pt-4">
        <DataAsOf report={data.report} lang={lang} dict={dict} />
        {route.match ? (
          <MatchPage data={data} matchId={route.match} lang={lang} dict={dict} onBack={() => go('matches')} />
        ) : null}
        {!route.match && route.tab === 'home' ? (
          <HomeTab data={data} lang={lang} dict={dict} onOpenMatch={(id) => go('matches', id)} />
        ) : null}
        {!route.match && route.tab === 'squad' ? (
          <SquadTab data={data} lang={lang} dict={dict} onOpen={(id) => go('squad', id)} />
        ) : null}
        {!route.match && route.tab === 'matches' ? (
          <MatchesTab data={data} lang={lang} dict={dict} onOpen={(id) => go('matches', id)} />
        ) : null}
        {!route.match && route.tab === 'rage' ? <RageTab data={data} lang={lang} dict={dict} /> : null}
        {!route.match && route.tab === 'opponents' ? <OpponentsTab data={data} lang={lang} dict={dict} /> : null}
        {!route.match && route.tab === 'awards' ? <AwardsTab data={data} lang={lang} dict={dict} /> : null}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#070b14]/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1 md:hidden"
        aria-label="Primary"
      >
        <div className="grid grid-cols-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => go(tab)}
              className={`flex flex-col items-center gap-0.5 px-0.5 py-2 text-center font-display text-[10px] uppercase leading-tight tracking-wide ${
                route.tab === tab ? 'text-cyan' : 'text-mute'
              }`}
            >
              <span className={`h-1 w-6 rounded-full ${route.tab === tab ? 'bg-cyan' : 'bg-transparent'}`} />
              {tabLabel[tab]}
            </button>
          ))}
        </div>
      </nav>

      {route.player ? (
        <PlayerSheet data={data} gamertag={route.player} lang={lang} dict={dict} onClose={() => go('squad')} />
      ) : null}
    </div>
  )
}
