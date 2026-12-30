import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { gsap, motionOk, useGSAP } from '../lib/motion'

export interface TabItem<T extends string> {
  id: T
  label: string
}

/** Slides the `.tab-ink` marker under whichever child has `data-on="true"`. */
export function useInk(root: RefObject<HTMLElement | null>, active: string, labels: string) {
  const first = useRef(true)
  useGSAP(
    () => {
      const place = (animate: boolean) => {
        const on = root.current?.querySelector<HTMLElement>('[data-on="true"]')
        const ink = root.current?.querySelector<HTMLElement>('.tab-ink')
        if (!on || !ink) {
          if (ink) gsap.set(ink, { opacity: 0 })
          return
        }
        gsap.to(ink, {
          x: on.offsetLeft,
          width: on.offsetWidth,
          opacity: 1,
          duration: animate && motionOk() ? 0.42 : 0,
          ease: 'expo.out',
          overwrite: true,
        })
      }
      place(!first.current)
      first.current = false
      let ready = false
      const raf = requestAnimationFrame(() => {
        ready = true
      })
      const watch = new ResizeObserver(() => ready && place(false))
      if (root.current) watch.observe(root.current)
      return () => {
        watch.disconnect()
        cancelAnimationFrame(raf)
      }
    },
    { dependencies: [active, labels] },
  )
}

function arrowKeys<T extends string>(items: TabItem<T>[], active: T, onChange: (id: T) => void) {
  return (event: KeyboardEvent<HTMLElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = items[items.findIndex((item) => item.id === active) + step]
    if (!next) return
    onChange(next.id)
    event.currentTarget.querySelector<HTMLElement>(`[data-tab="${next.id}"]`)?.focus()
  }
}

interface TabsProps<T extends string> {
  items: TabItem<T>[]
  active: T
  onChange: (id: T) => void
  label: string
}

/** Scrolling text tabs with an underline that travels between them. */
export function UnderlineTabs<T extends string>({ items, active, onChange, label }: TabsProps<T>) {
  const root = useRef<HTMLDivElement>(null)
  useInk(root, active, items.map((item) => item.label).join())
  useEffect(() => {
    const strip = root.current
    const on = strip?.querySelector<HTMLElement>('[data-on="true"]')
    if (strip && on) {
      strip.scrollTo({ left: on.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2, behavior: motionOk() ? 'smooth' : 'auto' })
    }
  }, [active])
  return (
    <div ref={root} role="tablist" aria-label={label} onKeyDown={arrowKeys(items, active, onChange)} className="no-bar relative flex overflow-x-auto" data-hscroll>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          data-tab={item.id}
          data-on={item.id === active}
          aria-selected={item.id === active}
          tabIndex={item.id === active ? 0 : -1}
          onClick={() => onChange(item.id)}
          className="min-h-11 shrink-0 px-4 text-[15px] font-medium text-mute transition-colors data-[on=true]:text-ink"
        >
          {item.label}
        </button>
      ))}
      <span className="tab-ink absolute bottom-0 left-0 h-[3px] rounded-t bg-ink" aria-hidden />
    </div>
  )
}

/** Two to four equal choices in a pill. */
export function Segmented<T extends string>({ items, active, onChange, label }: TabsProps<T>) {
  const root = useRef<HTMLDivElement>(null)
  useInk(root, active, items.map((item) => item.label).join())
  return (
    <div
      ref={root}
      role="tablist"
      aria-label={label}
      onKeyDown={arrowKeys(items, active, onChange)}
      className="relative grid auto-cols-fr grid-flow-col rounded-full bg-panel"
    >
      <span className="tab-ink absolute inset-y-0 left-0 rounded-full bg-ink" aria-hidden />
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          data-tab={item.id}
          data-on={item.id === active}
          aria-selected={item.id === active}
          tabIndex={item.id === active ? 0 : -1}
          onClick={() => onChange(item.id)}
          className="relative min-h-11 px-1 text-[13px] font-semibold min-[360px]:text-sm text-mute transition-colors duration-200 data-[on=true]:text-black"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Shows one page of a tab set. The page follows the finger on a sideways swipe, and a
 * new page arrives from the side its tab is on.
 */
export function Pager<T extends string>({
  ids,
  active,
  onChange,
  children,
}: {
  ids: T[]
  active: T
  onChange: (id: T) => void
  children: ReactNode
}) {
  const page = useRef<HTMLDivElement>(null)
  const index = ids.indexOf(active)
  const last = useRef(index)
  const touch = useRef<{ x: number; y: number; lock: 'x' | 'y' | null } | null>(null)

  useGSAP(
    () => {
      const from = last.current
      last.current = index
      if (from === index || !motionOk()) {
        gsap.set(page.current, { clearProps: 'transform,opacity' })
        return
      }
      gsap.fromTo(
        page.current,
        { x: index > from ? 72 : -72, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.42, ease: 'expo.out', overwrite: true, clearProps: 'transform,opacity' },
      )
    },
    { dependencies: [index] },
  )

  const release = () => gsap.to(page.current, { x: 0, duration: 0.35, overwrite: true, clearProps: 'transform' })

  return (
    <div
      className="touch-pan-y"
      onTouchStart={(event) => {
        // Strips and tables that really scroll sideways keep the gesture for themselves.
        const strip = (event.target as HTMLElement).closest('[data-hscroll]')
        const inScroller = strip && strip.scrollWidth > strip.clientWidth + 1
        const point = event.touches[0]
        touch.current = inScroller || event.touches.length > 1 ? null : { x: point.clientX, y: point.clientY, lock: null }
      }}
      onTouchMove={(event) => {
        const start = touch.current
        if (!start) return
        const dx = event.touches[0].clientX - start.x
        const dy = event.touches[0].clientY - start.y
        if (!start.lock && Math.hypot(dx, dy) > 10) start.lock = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y'
        if (start.lock !== 'x') return
        const edge = (dx > 0 && index === 0) || (dx < 0 && index === ids.length - 1)
        gsap.set(page.current, { x: dx * (edge ? 0.15 : 0.6) })
      }}
      onTouchEnd={(event) => {
        const start = touch.current
        touch.current = null
        if (start?.lock !== 'x') return
        const dx = event.changedTouches[0].clientX - start.x
        const next = ids[index + (dx < 0 ? 1 : -1)]
        if (Math.abs(dx) > 64 && next) onChange(next)
        else release()
      }}
      onTouchCancel={() => {
        if (touch.current?.lock === 'x') release()
        touch.current = null
      }}
    >
      <div ref={page} role="tabpanel">
        {children}
      </div>
    </div>
  )
}
