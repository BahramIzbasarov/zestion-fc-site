import type { CardContext } from '../components/CardViews'
import { Pager, UnderlineTabs } from '../components/Tabs'
import { AwardsTab } from './AwardsTab'
import { OpponentsTab } from './OpponentsTab'
import { RageTab } from './RageTab'

export type ClubSection = 'awards' | 'opponents' | 'rage'
export const CLUB_SECTIONS: ClubSection[] = ['awards', 'opponents', 'rage']

/** Awards, opponents and rage-quits share one tab; each keeps its own URL. */
export function ClubTab({
  ctx,
  section,
  onSection,
  onOpenMatch,
  onOpenPlayer,
}: {
  ctx: CardContext
  section: ClubSection
  onSection: (section: ClubSection) => void
  onOpenMatch: (id: string) => void
  onOpenPlayer: (tag: string) => void
}) {
  const { dict } = ctx
  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 -mt-3 border-b border-line bg-page md:top-[6.75rem]">
        <UnderlineTabs
          label={dict.tabs.club}
          items={CLUB_SECTIONS.map((id) => ({ id, label: dict.tabs[id] }))}
          active={section}
          onChange={onSection}
        />
      </div>
      <div className="pt-3">
        <Pager ids={CLUB_SECTIONS} active={section} onChange={onSection}>
          {section === 'awards' ? <AwardsTab ctx={ctx} onOpenMatch={onOpenMatch} onOpenPlayer={onOpenPlayer} /> : null}
          {section === 'opponents' ? <OpponentsTab ctx={ctx} onOpenMatch={onOpenMatch} /> : null}
          {section === 'rage' ? <RageTab ctx={ctx} onOpenMatch={onOpenMatch} onOpenPlayer={onOpenPlayer} /> : null}
        </Pager>
      </div>
    </div>
  )
}
