import { useId } from 'react'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { MonogramTile } from '../../components/ui/MonogramTile'
import type { BrandProspect } from '../../data/brands'

export interface BrandDetailModalProps {
  brand: BrandProspect | null
  onClose: () => void
  onApplyClick: () => void
}

export function BrandDetailModal({
  brand,
  onClose,
  onApplyClick,
}: BrandDetailModalProps) {
  const titleId = useId()

  return (
    <Modal
      open={Boolean(brand)}
      onClose={onClose}
      titleId={titleId}
      surface="paper"
    >
      {brand && (
        <div className="pr-2">
          <div className="flex flex-wrap items-center gap-4 pr-10">
            <MonogramTile monogram={brand.monogram} surface="paper" size="lg" />
            <div>
              <span className="inline-block rounded-[4px] border border-[rgba(10,10,10,0.18)] px-2 py-0.5 font-mono text-xs uppercase tracking-[0.11em] text-[#525252]">
                Potential Brand Prospect
              </span>
              <p className="cf-mono-label mt-2 text-xs text-[#525252]">
                {brand.category}
              </p>
              <h3
                id={titleId}
                className="font-sf-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[#0A0A0A] sm:text-4xl"
              >
                {brand.name}
              </h3>
              {brand.founder?.trim() ? (
                <p className="mt-1 text-xs font-medium text-[#525252]">
                  Founded by {brand.founder.trim()}
                </p>
              ) : null}
            </div>
          </div>

          <p className="mt-5 text-base leading-relaxed text-[#525252]">
            {brand.shortDescription}
          </p>

          {/* 3 collaboration ideas */}
          <div className="mt-6 border-t border-[rgba(16,20,38,0.12)] pt-5">
            <p className="cf-mono-label text-[#4A4E62]">
              Illustrative collaboration ideas
            </p>
            <ol className="mt-3 divide-y divide-[rgba(16,20,38,0.08)]">
              {brand.collaborationIdeas.map((idea, index) => (
                <li
                  key={idea}
                  className="flex items-start gap-3.5 py-3 text-sm leading-relaxed text-[#101426]"
                >
                  <span className="cf-mono-label mt-0.5 shrink-0 text-[#4A4E62]">
                    0{index + 1}
                  </span>
                  <span>{idea}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Best suited event types */}
          <div className="mt-5 border-t border-[rgba(16,20,38,0.12)] pt-5">
            <p className="cf-mono-label text-[#4A4E62]">
              Best suited event types
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {brand.bestSuitedEvents.map((eventType) => (
                <li
                  key={eventType}
                  className="rounded-[6px] border border-[rgba(16,20,38,0.14)] bg-[#ECE8DF]/75 px-3 py-1.5 text-xs font-medium text-[#101426]"
                >
                  {eventType}
                </li>
              ))}
            </ul>
          </div>

          {/* Mandatory illustrative disclaimer */}
          <div className="mt-6 rounded-[8px] border border-[rgba(16,20,38,0.18)] bg-[#ECE8DF] p-4">
            <p className="text-xs leading-relaxed text-[#101426]">
              This is an illustrative brand prospect. Not a confirmed Clubfolio
              partner. No relationship, endorsement or partnership with this
              brand is implied.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Button variant="secondary" portal="club" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              portal="club"
              withArrow
              onClick={() => {
                onClose()
                onApplyClick()
              }}
            >
              Apply as Associate Club
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
