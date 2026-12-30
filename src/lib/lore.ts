import type { Lang, Localized } from '../types'

export type Position = 'CAM' | 'CM' | 'ST' | 'CDM' | 'SUB'

export interface LoreProfile {
  position: Position
  shirt?: number
  nickname: { en: string; ru: string }
  /** One word, for the back of the shirt. */
  short: { en: string; ru: string }
  subject: string
}

/** Positions and nicknames are club lore, not stats. Numbers always come from JSON. */
export const LORE: Record<string, LoreProfile> = {
  talismanvik: {
    position: 'CAM',
    nickname: { en: 'PESSI', ru: 'PESSI' },
    short: { en: 'Pessi', ru: 'Песси' },
    subject: 'pessi',
  },
  X_BlackHorse_X: {
    position: 'CM',
    nickname: { en: 'Coach', ru: 'Тренер' },
    short: { en: 'Rauf', ru: 'Рауф' },
    subject: 'rauf',
  },
  baha_363636: {
    position: 'ST',
    nickname: { en: 'L. Gryaznulka', ru: 'L. Gryaznulka' },
    short: { en: 'Baha', ru: 'Баха' },
    subject: 'baha',
  },
  Farhad_22M: {
    position: 'CAM',
    shirt: 10,
    nickname: { en: 'Ghost of the Pitch', ru: 'Призрак поля' },
    short: { en: 'Farhad', ru: 'Фархад' },
    subject: 'farhad',
  },
  endy_koala: {
    position: 'CDM',
    nickname: { en: 'Tomáš Toman', ru: 'Томаш Томан' },
    short: { en: 'Toman', ru: 'Томан' },
    subject: 'toman',
  },
  timondr333: {
    position: 'SUB',
    nickname: { en: 'Guest', ru: 'Гость' },
    short: { en: 'Tima', ru: 'Тима' },
    subject: 'tima',
  },
  el10mar313: {
    position: 'SUB',
    nickname: { en: 'Guest', ru: 'Гость' },
    short: { en: 'Elmar', ru: 'Эльмар' },
    subject: 'elmar',
  },
}

export function loreFor(gamertag: string): LoreProfile {
  return (
    LORE[gamertag] ?? {
      position: 'SUB',
      nickname: { en: gamertag, ru: gamertag },
      short: { en: gamertag, ru: gamertag },
      subject: 'club',
    }
  )
}

/** Short name for cards and tight rows. Players new to the club fall back to their JSON name. */
export function shortName(gamertag: string, lang: Lang, name?: Localized): string {
  const known = LORE[gamertag]
  if (known) return known.short[lang]
  return (name?.[lang] ?? gamertag).replace(/\s*\(.*\)\s*$/, '')
}
