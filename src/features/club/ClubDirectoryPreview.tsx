import { useState } from 'react'
import { LinkButton } from '../../components/ui/Button'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { BRAND_PROSPECTS, type BrandProspect } from '../../data/brands'
import { BrandDetailModal } from '../directory/BrandDetailModal'
import { BrandProspectCard } from '../directory/BrandProspectCard'

// Pick 6 balanced prospects spanning all 5 categories for the overview preview
const PREVIEW_IDS = new Set([
  'boat',
  'sleepy-owl',
  'the-souled-store',
  'unstop',
  'superyou',
  'razorpay',
])

const PREVIEW_BRANDS = BRAND_PROSPECTS.filter((item) => PREVIEW_IDS.has(item.id))

export function ClubDirectoryPreview() {
  const [selectedBrand, setSelectedBrand] = useState<BrandProspect | null>(null)

  const handleApplyClick = () => {
    const joinEl = document.getElementById('join')
    joinEl?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="discover-preview"
      aria-labelledby="discover-preview-heading"
      className="cf-section border-b border-[rgba(16,20,38,0.1)] bg-[#ECE8DF]/40"
    >
      <div className="cf-container">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              kicker="02 / Brand Discovery"
              headingId="discover-preview-heading"
              title={
                <>
                  Explore potential brand{' '}
                  <span className="italic">collaborations</span>
                </>
              }
              description="Directory entries are illustrative prospects and are not confirmed partners."
              portal="club"
            />

            <LinkButton
              to="/club/discover"
              variant="secondary"
              portal="club"
              withArrow
              className="shrink-0"
            >
              Browse the full directory
            </LinkButton>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PREVIEW_BRANDS.map((brand, idx) => (
            <Reveal key={brand.id} delay={idx * 0.04} className="h-full">
              <BrandProspectCard
                brand={brand}
                onViewDetails={setSelectedBrand}
              />
            </Reveal>
          ))}
        </div>
      </div>

      <BrandDetailModal
        brand={selectedBrand}
        onClose={() => setSelectedBrand(null)}
        onApplyClick={handleApplyClick}
      />
    </section>
  )
}
