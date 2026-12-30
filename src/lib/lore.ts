export type Position = 'CAM' | 'CM' | 'ST' | 'CDM' | 'SUB'

export interface LoreProfile {
  position: Position
  shirt?: number
  nickname: { en: string; ru: string }
  subject: string
}

/** Positions and nicknames are club lore, not stats. Numbers always come from JSON. */
export const LORE: Record<string, LoreProfile> = {
  talismanvik: {
    position: 'CAM',
    nickname: { en: 'PESSI', ru: 'PESSI' },
    subject: 'pessi',
  },
  X_BlackHorse_X: {
    position: 'CM',
    nickname: { en: 'Coach', ru: 'Тренер' },
    subject: 'rauf',
  },
  baha_363636: {
    position: 'ST',
    nickname: { en: 'L. Gryaznulka', ru: 'L. Gryaznulka' },
    subject: 'baha',
  },
  Farhad_22M: {
    position: 'CAM',
    shirt: 10,
    nickname: { en: 'Ghost of the Pitch', ru: 'Призрак поля' },
    subject: 'farhad',
  },
  endy_koala: {
    position: 'CDM',
    nickname: { en: 'Tomáš Toman', ru: 'Томаш Томан' },
    subject: 'toman',
  },
  timondr333: {
    position: 'SUB',
    nickname: { en: 'Guest', ru: 'Гость' },
    subject: 'tima',
  },
  el10mar313: {
    position: 'SUB',
    nickname: { en: 'Guest', ru: 'Гость' },
    subject: 'elmar',
  },
}

export function loreFor(gamertag: string): LoreProfile {
  return (
    LORE[gamertag] ?? {
      position: 'SUB',
      nickname: { en: gamertag, ru: gamertag },
      subject: 'club',
    }
  )
}
