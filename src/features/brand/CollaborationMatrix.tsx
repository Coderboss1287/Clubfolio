import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { COLLABORATION_FORMATS } from '../../data/opportunities'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

export interface CollaborationMatrixProps {
  expandedId: string
  onToggleId: (id: string) => void
}

export function CollaborationMatrix({
  expandedId,
  onToggleId,
}: CollaborationMatrixProps) {
  const reduced = useReducedMotion()

  return (
    <section
      id="opportunities"
      aria-labelledby="brand-opps-heading"
      className="cf-section border-b border-[#E2E8F0]"
    >
      <Reveal>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="02 / Sponsorship Formats"
            headingId="brand-opps-heading"
            title="Six campus sponsorship formats"
            description="Select any format below to review deliverables, event structure, and target student cohorts."
            portal="brand"
          />
          <span className="cf-mono-label text-[11px] tabular-nums text-[#475569] shrink-0">
            06 Formats
          </span>
        </div>
      </Reveal>

      <div className="mt-10 border-t border-[#E2E8F0]">
        {COLLABORATION_FORMATS.map((item) => {
          const isOpen = expandedId === item.id
          const panelId = `collab-panel-${item.id}`

          return (
            <div key={item.id} className="border-b border-[#E2E8F0]">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => onToggleId(isOpen ? '' : item.id)}
                className="group flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#F8FAFC] px-2 -mx-2 rounded-lg cursor-pointer"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-5">
                  <span className="font-mono text-xs tabular-nums text-[#475569]">
                    {item.number}
                  </span>
                  <div>
                    <span className="font-sans text-lg font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-xl">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-[#475569] sm:mt-0 sm:ml-4 sm:inline">
                      {item.summary}
                    </span>
                  </div>
                </div>

                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-[#475569] transition-transform duration-150',
                    isOpen && 'rotate-180 text-[#2563EB]',
                  )}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    animate={
                      reduced
                        ? { opacity: 1 }
                        : { opacity: 1, height: 'auto' }
                    }
                    exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{
                      duration: reduced ? 0.12 : 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mb-5 grid grid-cols-1 gap-6 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 md:grid-cols-3">
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#475569]">
                          Sponsor Deliverables
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">
                          {item.whatBrandCanDo}
                        </p>
                      </div>
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#475569]">
                          Event Structure
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">
                          {item.typicalFormat}
                        </p>
                      </div>
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#475569]">
                          Student Cohort
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">
                          {item.suitedAudience}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
