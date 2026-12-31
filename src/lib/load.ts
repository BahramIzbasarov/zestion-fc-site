import type { ClubData, ClubPageAwards, JokesFile, ReactionsFile, Report } from '../types'

export const REMOTE_DATA_BASE = 'https://raw.githubusercontent.com/BahramIzbasarov/zestion-fc-data/main/data'
const LOCAL_DATA_BASE = '/data'
const FETCH_MS = 12_000

const DATA_FILES = [
  'report.json',
  'narrative.json',
  'opponents.json',
  'jokes.json',
  'club_page_awards.json',
  'report.en.md',
  'report.ru.md',
  'report.schema.json',
  'reactions.json',
] as const

type DataFile = (typeof DATA_FILES)[number]

type NarrativeFile = {
  current?: Report['narrative']
  storylines?: Report['narrative']['storylines']
}

async function fetchText(url: string): Promise<string> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), FETCH_MS)
  try {
    const res = await fetch(url, { cache: 'no-cache', signal: ctrl.signal })
    if (!res.ok) throw new Error(`${url} ${res.status}`)
    return await res.text()
  } finally {
    window.clearTimeout(timer)
  }
}

function parseJson<T>(text: string, label: string): T {
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(`${label} is not JSON`)
  }
}

async function readBundle(base: string): Promise<Bundle> {
  const entries = await Promise.all(
    DATA_FILES.map(async (name) => {
      const text = await fetchText(`${base}/${name}`)
      return [name, text] as const
    }),
  )
  return Object.fromEntries(entries) as Bundle
}

function assemble(files: Bundle, source: ClubData['source']): ClubData {
  const report = parseJson<Report>(files['report.json'], 'report.json')
  const jokes = parseJson<JokesFile>(files['jokes.json'], 'jokes.json')
  const narrative = parseJson<NarrativeFile>(files['narrative.json'], 'narrative.json')
  const opponents = parseJson<Report['opponents']>(files['opponents.json'], 'opponents.json')
  const awards = parseJson<ClubPageAwards>(files['club_page_awards.json'], 'club_page_awards.json')
  const reactions = parseJson<ReactionsFile>(files['reactions.json'], 'reactions.json')
  parseJson<unknown>(files['report.schema.json'], 'report.schema.json')

  if (!report.narrative && narrative.current) {
    report.narrative = narrative.current
  } else if (report.narrative && narrative.current) {
    if (!report.narrative.storylines?.length && narrative.storylines?.length) {
      report.narrative.storylines = narrative.storylines
    }
    if (!report.narrative.power_rankings?.current?.table?.length && narrative.current.power_rankings) {
      report.narrative.power_rankings = narrative.current.power_rankings
    }
    if (!report.narrative.momentum && narrative.current.momentum) {
      report.narrative.momentum = narrative.current.momentum
    }
    if (!report.narrative.records && narrative.current.records) {
      report.narrative.records = narrative.current.records
    }
    if (!report.narrative.awards?.ballon_drat && narrative.current.awards?.ballon_drat) {
      report.narrative.awards = { ...narrative.current.awards, ...report.narrative.awards }
    }
  }
  if (narrative.storylines?.length && report.narrative && !report.narrative.storylines?.length) {
    report.narrative.storylines = narrative.storylines
  }
  if ((!report.opponents || !report.opponents.matches) && opponents?.matches) {
    report.opponents = opponents
  }

  return {
    report,
    jokes,
    awards,
    reactions,
    reports: { en: files['report.en.md'], ru: files['report.ru.md'] },
    source,
  }
}

type Bundle = Record<DataFile, string>

const STORE = 'zestion-data'
const STORE_KEY = '/zestion-data-bundle'

/** The last good live files, kept on the device. Any failure here only means a slower start. */
async function readStored(): Promise<Bundle | null> {
  try {
    const hit = await (await caches.open(STORE)).match(STORE_KEY)
    return hit ? ((await hit.json()) as Bundle) : null
  } catch {
    return null
  }
}

async function store(files: Bundle): Promise<void> {
  try {
    await (await caches.open(STORE)).put(STORE_KEY, new Response(JSON.stringify(files)))
  } catch {
    // No Cache API here, for example over plain http.
  }
}

// Unchanged files give back the same object, so a quiet refresh redraws nothing.
let latest: { files: Bundle; data: ClubData } | null = null

function toData(files: Bundle, source: ClubData['source']): ClubData {
  const same = latest?.data.source === source && DATA_FILES.every((name) => latest?.files[name] === files[name])
  if (!latest || !same) latest = { files, data: assemble(files, source) }
  return latest.data
}

export async function cachedClubData(): Promise<ClubData | null> {
  const files = await readStored()
  try {
    // A live answer that came first wins.
    return files && !latest ? toData(files, 'remote') : null
  } catch {
    return null
  }
}

/** Live files from the watcher repo, then the copy from the last visit, then the bundled public/data. */
export async function loadClubData(): Promise<ClubData> {
  try {
    const files = await readBundle(REMOTE_DATA_BASE)
    const data = toData(files, 'remote')
    void store(files)
    return data
  } catch {
    if (latest) return latest.data
    return (await cachedClubData()) ?? toData(await readBundle(LOCAL_DATA_BASE), 'bundled')
  }
}

export function ballonWinnerName(data: ClubData): string | null {
  return data.awards?.ballonDRat?.winner ?? data.report.narrative.awards.ballon_drat?.holders[0]?.name.en ?? null
}

export function ballonWinnerTag(data: ClubData): string | null {
  const winner = ballonWinnerName(data)
  if (!winner) return null
  const player = data.report.players_all.find(
    (p) => p.name.en === winner || p.name.ru === winner || p.gamertag === winner,
  )
  return player?.gamertag ?? data.report.narrative.awards.ballon_drat?.holders[0]?.gamertag ?? null
}
