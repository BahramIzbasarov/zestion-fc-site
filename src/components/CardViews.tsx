import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import type { Dict } from '../i18n'
import { fill, loc } from '../i18n'
import { baseKind, currentCard, isShame, realScore, type EarnedCard } from '../lib/cards'
import { formatDate, formatPragueStamp, scoreText } from '../lib/format'
import { gsap, motionOk, useGSAP } from '../lib/motion'
import { isNewCard } from '../lib/me'
import { computeOvr } from '../lib/ovr'
import { cardImage, shareFile } from '../lib/share'
import type { ClubData, Lang } from '../types'
import { SKINS } from './CardArt'
import { baseFace, earnedFace, FutCard, type CardFace } from './FutCard'
import { ChevronIcon, CloseIcon } from './icons'

export interface CardContext {
  data: ClubData
  cards: EarnedCard[]
  lang: Lang
  dict: Dict
  /** The visitor's own gamertag, once they have picked it. */
  me: string | null
  onOpenCard: (id: string) => void
}

/** What a player wears right now: an earned card if one is live, otherwise their base card. */
export function wornFace(ctx: CardContext, gamertag: string): CardFace | null {
  const earned = currentCard(ctx.data, ctx.cards, gamertag)
  if (earned) return earnedFace(earned, ctx.lang, ctx.dict)
  const player = ctx.data.report.players_all.find((item) => item.gamertag === gamertag)
  return player ? baseFace(player, baseKind(ctx.data, gamertag), ctx.lang, ctx.dict) : null
}

/** The player's card at avatar size, for list rows. */
export function PlayerChip({ ctx, gamertag, className = 'w-8' }: { ctx: CardContext; gamertag: string; className?: string }) {
  const face = wornFace(ctx, gamertag)
  return face ? <FutCard face={face} mini className={`${className} shrink-0`} /> : null
}

/** Horizontal strip of earned cards. */
export function CardStrip({ ctx, cards, caption = false }: { ctx: CardContext; cards: EarnedCard[]; caption?: boolean }) {
  return (
    <div className="no-bar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1" data-hscroll>
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          onClick={() => ctx.onOpenCard(card.id)}
          className="press w-36 shrink-0 snap-start scroll-ml-4 text-center sm:w-40"
        >
          <FutCard face={earnedFace(card, ctx.lang, ctx.dict)} />
          {caption ? (
            <span className="mt-1 block truncate text-xs text-mute">
              {isNewCard(card) ? <span className="font-semibold text-gold">{ctx.dict.cards.fresh} </span> : null}
              {card.match.opponent} {scoreText(realScore(card.match))}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

/** Full-size card that leans toward the pointer and catches the light. */
export function TiltCard({ face, className = '' }: { face: CardFace; className?: string }) {
  const card = useRef<HTMLDivElement>(null)
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!motionOk() || !card.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - box.left) / box.width - 0.5
    const py = (event.clientY - box.top) / box.height - 0.5
    gsap.to(card.current, { rotationY: px * 28, rotationX: py * -22, '--sheen': px + 0.5, duration: 0.5, overwrite: 'auto' })
  }
  const rest = () => {
    if (card.current) gsap.to(card.current, { rotationY: 0, rotationX: 0, '--sheen': -0.4, duration: 0.9, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' })
  }
  return (
    <div className={`touch-none [perspective:900px] ${className}`} onPointerMove={move} onPointerLeave={rest} onPointerUp={rest} onPointerCancel={rest}>
      <div ref={card} className="will-change-transform" style={{ '--sheen': -0.4 } as CSSProperties}>
        <FutCard face={face} />
      </div>
    </div>
  )
}

/** One earned card, full screen: it spins in, then says what it was given for. */
export function CardViewer({
  ctx,
  card,
  onClose,
  onOpenMatch,
  onOpenPlayer,
}: {
  ctx: CardContext
  card: EarnedCard
  onClose: () => void
  onOpenMatch: () => void
  onOpenPlayer: () => void
}) {
  const { lang, dict } = ctx
  const root = useRef<HTMLDialogElement>(null)
  const skin = SKINS[card.kind]
  const player = ctx.data.report.players_all.find((item) => item.gamertag === card.gamertag)
  const base = player ? computeOvr(player) : null
  const boost = base == null ? 0 : card.ovr - base
  const [picture, setPicture] = useState<File | 'failed' | null>(null)
  const [saved, setSaved] = useState(false)
  const title = `${dict.club} ${scoreText(realScore(card.match))} ${card.match.opponent}`
  const note = card.match.played_at ? formatPragueStamp(card.match.played_at, lang) : formatDate(card.match.date, lang)

  // Drawn ahead of the tap: phones only open the share sheet straight from one.
  useEffect(() => {
    let live = true
    const timer = setTimeout(() => {
      const drawing = root.current?.querySelector<SVGSVGElement>('svg.fut-card')
      if (!drawing) return
      cardImage(drawing, skin.glow, title, note)
        .then((file) => live && setPicture(file))
        .catch(() => live && setPicture('failed'))
    }, 1300)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [skin.glow, title, note])

  const share = async () => {
    if (!(picture instanceof File)) return
    try {
      setSaved((await shareFile(picture)) === 'saved')
    } catch {
      setPicture('failed')
    }
  }

  useEffect(() => {
    const dialog = root.current
    if (dialog && !dialog.open) dialog.showModal()
    dialog?.focus()
    return () => dialog?.close()
  }, [])

  useGSAP(
    () => {
      if (!motionOk()) return
      const shame = isShame(card.kind)
      const timeline = gsap.timeline()
      timeline.from('.viewer-glow', { opacity: 0, scale: 0.4, duration: 0.7 }, 0)
      if (shame) {
        // A shame card just drops in and wobbles.
        timeline.from('.viewer-card', { y: -260, rotation: -14, opacity: 0, duration: 0.8, ease: 'bounce.out' }, 0)
      } else {
        timeline.from('.viewer-card', { rotationY: -200, transformPerspective: 1000, scale: 0.55, opacity: 0, duration: 1, ease: 'back.out(1.25)' }, 0)
        timeline.fromTo('.viewer-card', { '--sheen': -0.4 }, { '--sheen': 1.3, duration: 0.8, ease: 'power1.inOut' }, 0.85)
      }
      timeline.from('.viewer-line', { y: 18, opacity: 0, stagger: 0.06, duration: 0.4 }, 0.5)
    },
    { scope: root },
  )

  return (
    <dialog
      ref={root}
      tabIndex={-1}
      aria-label={`${loc(player?.name, lang) || card.gamertag}, ${dict.cards.kinds[card.kind].name}`}
      className="viewer"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="relative mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center px-5 py-16">
        <div
          className="viewer-glow pointer-events-none absolute left-1/2 top-[34%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2"
          style={{ background: `radial-gradient(closest-side, ${skin.glow}88, transparent)` }}
        />
        <button type="button" onClick={onClose} aria-label={dict.cards.close} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-raised">
          <CloseIcon />
        </button>
        <div className="viewer-card will-change-transform w-[min(68vw,42svh,290px)]">
          <TiltCard face={earnedFace(card, lang, dict)} />
        </div>
        <div className="relative mt-5 w-full rounded-2xl bg-panel p-4">
          <h2 className="viewer-line text-sm text-mute">{dict.cards.why}</h2>
          <ul className="mt-2 space-y-2">
            {card.feats.map((feat) => (
              <li key={feat} className="viewer-line flex items-start gap-3 text-sm leading-snug">
                <span className="mt-1 h-3 w-2.5 shrink-0 rounded-[3px]" style={{ background: SKINS[feat].glow }} />
                <span>
                  <span className="font-semibold">{dict.cards.kinds[feat].name}</span>
                  <span className="block text-mute">{dict.cards.kinds[feat].rule}</span>
                </span>
              </li>
            ))}
          </ul>
          {base == null ? null : (
            <p className="viewer-line mt-3 text-xs text-mute">
              {fill(dict.squad.cardOvr, { card: card.ovr, base, boost: boost < 0 ? `− ${-boost}` : `+ ${boost}`, kind: dict.cards.kinds[card.kind].name })}
            </p>
          )}
          <button
            type="button"
            onClick={share}
            disabled={!(picture instanceof File)}
            className="viewer-line press mt-4 min-h-12 w-full rounded-xl bg-gold px-3 text-sm font-bold text-black transition-colors disabled:bg-raised disabled:text-mute"
          >
            {picture === 'failed' ? dict.cards.shareFailed : saved ? dict.cards.saved : dict.cards.share}
          </button>
          <button type="button" onClick={onOpenMatch} className="viewer-line press mt-2 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-raised px-3 text-left">
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                {title}
              </span>
              <span className="text-xs text-mute">
                {dict.cards.openMatch}, {formatDate(card.match.date, lang)}
              </span>
            </span>
            <ChevronIcon />
          </button>
          <button type="button" onClick={onOpenPlayer} className="viewer-line press mt-2 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-raised px-3 text-left text-sm font-semibold">
            {dict.cards.openPlayer}
            <ChevronIcon />
          </button>
        </div>
      </div>
    </dialog>
  )
}
