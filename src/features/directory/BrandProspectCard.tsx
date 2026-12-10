import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { MonogramTile } from '../../components/ui/MonogramTile'
import type { BrandProspect } from '../../data/brands'
import { useReducedMotion } from '../../hooks/useReducedMotion'

export interface BrandProspectCardProps {
  brand: BrandProspect
  onViewDetails: (brand: BrandProspect) => void
  layoutAnimated?: boolean
}

export function BrandProspectCard({
  brand,
  onViewDetails,
  layoutAnimated = false,
}: BrandProspectCardProps) {
  const reduced = useReducedMotion()

  const cardBody = (
    <article className="flex h-full flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 transition-colors duration-150 hover:border-[#CBD5E1] sm:p-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <MonogramTile monogram={brand.monogram} size="md" />
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#475569]">
            {brand.category}
          </span>
        </div>

        <div className="mt-4">
          <h3 className="font-sf-display text-xl font-bold leading-tight tracking-[-0.02em] text-[#0F172A]">
            {brand.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
            {brand.shortDescription}
          </p>
        </div>

        <div className="mt-4 border-t border-[#E2E8F0] pt-4">
          <p className="cf-mono-label text-[10px] text-[#475569]">
            Activation Format
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
            {brand.potentialIdea}
          </p>
        </div>
      </div>

      <div className="mt-5 pt-2">
        <button
          type="button"
          onClick={() => onViewDetails(brand)}
          className="group inline-flex min-h-[40px] w-full items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 font-sf-rounded text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB] cursor-pointer"
        >
          <span>View Details</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  )

  if (layoutAnimated && !reduced) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
      >
        {cardBody}
      </motion.div>
    )
  }

  return cardBody
}
