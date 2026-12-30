import type { ReactNode } from 'react'

function Icon({ children, className = 'h-6 w-6' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  )
}

export const NAV_ICONS = {
  home: <Icon><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z" /></Icon>,
  matches: <Icon><circle cx="12" cy="12" r="8.5" /><path d="m12 8 3.6 2.6-1.4 4.3H9.8l-1.4-4.3ZM12 8V3.6M15.6 10.6l4.3-1M14.2 14.9l2.6 3.8M9.8 14.9l-2.6 3.8M8.4 10.6l-4.3-1" /></Icon>,
  cards: <Icon><path d="M12 3c.6 1.2 1.4 1.6 2.6 1.3C16.5 4.7 18 5.5 19 6.300V17c0 2-4.5 1.7-7 4-2.5-2.3-7-2-7-4V6.300c1-.8 2.5-1.6 4.4-2 1.2.3 2-.1 2.6-1.300Z" /><path d="M9 14h6" /></Icon>,
  squad: <Icon><path d="m8.5 4 3.5 2 3.5-2 5 3-2 4.5-2.5-1V20h-8v-9.500l-2.5 1L3.5 7Z" /></Icon>,
  club: <Icon><path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4c0 3 1.2 4.5 3.4 4.800M17 6h3c0 3-1.2 4.5-3.4 4.800M12 14v3M8 20h8M9.5 20c0-2 1-3 2.5-3s2.5 1 2.5 3" /></Icon>,
}

export const BackIcon = () => <Icon><path d="M20 12H4m7-7-7 7 7 7" /></Icon>
export const ChevronIcon = () => <Icon className="h-4 w-4"><path d="m9 5 7 7-7 7" /></Icon>
export const CloseIcon = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>

const ball = <><circle cx="12" cy="12" r="8.5" /><path d="m12 8 3.6 2.6-1.4 4.300H9.800l-1.4-4.300Z" fill="currentColor" /></>
const star = <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.900L3.5 9.700l5.9-.8Z" fill="currentColor" />
const up = <path d="M4 17 10 11l4 4 6-8M15 7h5v5" />
const down = <path d="M4 7l6 6 4-4 6 8M15 17h5v-5" />
const out = <path d="M10 4H5v16h5M13 8l4 4-4 4M17 12H9" />

const EVENTS: Record<string, { tone: string; path: ReactNode }> = {
  hat_trick: { tone: 'text-win', path: ball },
  brace: { tone: 'text-win', path: ball },
  perfect_10: { tone: 'text-gold', path: star },
  motm: { tone: 'text-gold', path: star },
  red_card: { tone: 'text-loss', path: <rect x="7" y="4" width="10" height="16" rx="1.5" fill="currentColor" /> },
  clean_sheet: { tone: 'text-win', path: <path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6ZM9 12l2 2 4-4" /> },
  biggest_win: { tone: 'text-win', path: up },
  biggest_loss: { tone: 'text-loss', path: down },
  opponent_quit: { tone: 'text-mute', path: out },
  we_quit: { tone: 'text-loss', path: out },
  left_early: { tone: 'text-loss', path: out },
  late_join: { tone: 'text-mute', path: <path d="M14 4h5v16h-5M7 8l4 4-4 4M11 12H3" /> },
  scoring_streak: { tone: 'text-gold', path: <path d="M12 21c-4 0-6.5-2.6-6.5-6 0-4 3.5-5.5 3.5-10 3.5 1.5 4.5 4 4.5 6 1-.5 1.5-1.5 1.5-2.5 2 1.5 3.5 4 3.5 6.5 0 3.4-2.5 6-6.5 6Z" /> },
  losing_streak_broken: { tone: 'text-win', path: up },
  winning_streak_broken: { tone: 'text-loss', path: down },
  comeback: { tone: 'text-win', path: up },
}

/** Event kinds the site has never seen still get a neutral dot. */
export function EventIcon({ kind }: { kind: string }) {
  const event = EVENTS[kind]
  return (
    <span className={event?.tone ?? 'text-mute'}>
      <Icon className="h-5 w-5">{event?.path ?? <circle cx="12" cy="12" r="3" fill="currentColor" />}</Icon>
    </span>
  )
}
