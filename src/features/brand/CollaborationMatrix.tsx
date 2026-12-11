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
      className="cf-section border-b border-[rgba(246,244,239,0.1)]"
    >
      <Reveal>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="02 / Campus Collaboration Opportunities"
            headingId="brand-opps-heading"
            title={
              <>
                Six ways brands can{' '}
                <span className="italic">show up on campus</span>
              </>
            }
            description="Select any format below to see typical activations, event setup, and audience fit."
            portal="brand"
          />
          <span className="self-start rounded-[4px] border border-[rgba(246,244,239,0.2)] px-2.5 py-1 cf-mono-label text-[11px] text-[#B5B3AC] sm:self-end shrink-0">
            Example formats
          </span>
        </div>
      </Reveal>

      <div className="mt-12 border-t border-[rgba(246,244,239,0.14)]">
        {COLLABORATION_FORMATS.map((item) => {
          const isOpen = expandedId === item.id
          const panelId = `collab-panel-${item.id}`

          return (
            <div
              key={item.id}
              className="border-b border-[rgba(246,244,239,0.14)]"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => onToggleId(isOpen ? '' : item.id)}
                className="group flex min-h-[68px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:bg-[rgba(246,244,239,0.03)] px-2 -mx-2 rounded-[6px] cursor-pointer"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-xs text-[#B5B3AC]">
                    {item.number}
                  </span>
                  <div>
                    <span className="font-sf-display text-2xl font-bold tracking-[-0.015em] text-[#F6F4EF] sm:text-3xl">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm text-[#B5B3AC] sm:mt-0 sm:ml-4 sm:inline">
                      {item.summary}
                    </span>
                  </div>
                </div>

                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-[#B5B3AC] transition-transform duration-200',
                    isOpen && 'rotate-180 text-[#F2B84B]',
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
                      duration: reduced ? 0.14 : 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="overflow-hidden"
                  >
                    <div className="mb-6 grid grid-cols-1 gap-6 rounded-[10px] border border-[rgba(246,244,239,0.12)] bg-[#202231] p-5 sm:p-6 md:grid-cols-3">
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#B5B3AC]">
                          What a brand could do
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]">
                          {item.whatBrandCanDo}
                        </p>
                      </div>
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#B5B3AC]">
                          Typical format
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]">
                          {item.typicalFormat}
                        </p>
                      </div>
                      <div>
                        <p className="cf-mono-label text-[10px] text-[#B5B3AC]">
                          Best suited audience
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#F6F4EF]">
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
