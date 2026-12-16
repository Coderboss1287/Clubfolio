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
    <article
      className="flex h-full flex-col justify-between rounded-[12px] border border-[rgba(16,20,38,0.12)] bg-[#F6F4EF] p-5 transition-colors duration-200 hover:border-[rgba(16,20,38,0.28)] sm:p-6"
      style={{ boxShadow: 'var(--cf-shadow)' }}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <MonogramTile monogram={brand.monogram} surface="paper" size="md" />
          <span className="rounded-[4px] border border-[rgba(10,10,10,0.18)] px-2 py-0.5 font-mono text-xs uppercase tracking-[0.11em] text-[#525252]">
            Potential Brand Prospect
          </span>
        </div>

        <div className="mt-5">
          <p className="cf-mono-label text-xs text-[#525252]">
            {brand.category}
          </p>
          <h3 className="mt-1 font-sf-display text-2xl font-bold leading-tight tracking-[-0.015em] text-[#0A0A0A]">
            {brand.name}
          </h3>
          {brand.founder?.trim() ? (
            <p className="mt-1 text-xs font-medium text-[#525252]">
              Founded by {brand.founder.trim()}
            </p>
          ) : null}
          <p className="mt-2 text-sm leading-relaxed text-[#4A4E62]">
            {brand.shortDescription}
          </p>
        </div>

        <div className="mt-5 border-t border-[rgba(16,20,38,0.1)] pt-4">
          <p className="cf-mono-label text-xs text-[#525252]">
            Potential campus collaboration idea
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#101426]">
            {brand.potentialIdea}
          </p>
        </div>
      </div>

      <div className="mt-6 pt-2">
        <button
          type="button"
          onClick={() => onViewDetails(brand)}
          className="group inline-flex min-h-[44px] w-full items-center justify-between rounded-[8px] border border-[rgba(16,20,38,0.16)] bg-[#ECE8DF]/55 px-4 py-2.5 text-sm font-medium text-[#101426] transition-colors duration-150 hover:border-[#101426] hover:bg-[#ECE8DF] cursor-pointer"
        >
          <span>View Details</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="h-full"
      >
        {cardBody}
      </motion.div>
    )
  }

  return cardBody
}
