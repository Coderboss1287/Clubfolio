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
        <div>
          <div className="flex items-center gap-3.5 pr-10">
            <MonogramTile monogram={brand.monogram} size="md" />
            <div>
              <p className="cf-mono-label text-[11px] text-[#2563EB]">
                {brand.category} · Illustrative Prospect
              </p>
              <h3
                id={titleId}
                className="mt-0.5 font-sf-display text-2xl font-bold leading-tight tracking-[-0.025em] text-[#0F172A]"
              >
                {brand.name}
              </h3>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            {brand.shortDescription}
          </p>

          <div className="mt-4 border-t border-[#E2E8F0] pt-4">
            <p className="cf-mono-label text-[11px] text-[#475569]">
              Sponsorship Formats
            </p>
            <ol className="mt-2 divide-y divide-[#E2E8F0]">
              {brand.collaborationIdeas.map((idea, index) => (
                <li
                  key={idea}
                  className="flex items-start gap-3 py-2.5 text-sm leading-relaxed text-[#0F172A]"
                >
                  <span className="cf-mono-label mt-0.5 shrink-0 tabular-nums text-[#475569]">
                    0{index + 1}
                  </span>
                  <span>{idea}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-4 border-t border-[#E2E8F0] pt-4">
            <p className="cf-mono-label text-[11px] text-[#475569]">
              Target Campus Events
            </p>
            <p className="mt-1.5 text-sm text-[#0F172A]">
              {brand.bestSuitedEvents.join(' · ')}
            </p>
          </div>

          <p className="mt-4 border-t border-[#E2E8F0] pt-3.5 text-xs leading-relaxed text-[#475569]">
            Illustrative prospect entry. Not a confirmed Clubfolio partner; no
            endorsement or active sponsorship is implied.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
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
