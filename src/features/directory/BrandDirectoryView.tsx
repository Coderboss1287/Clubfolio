import { AnimatePresence, LayoutGroup } from 'framer-motion'
import { ArrowLeft, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, LinkButton } from '../../components/ui/Button'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { BRAND_PROSPECTS, type BrandProspect } from '../../data/brands'
import {
  DIRECTORY_CATEGORIES,
  type DirectoryCategory,
} from '../../data/categories'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { cn } from '../../lib/cn'
import { BrandDetailModal } from './BrandDetailModal'
import { BrandProspectCard } from './BrandProspectCard'

export function BrandDirectoryView() {
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedCategory, setSelectedCategory] =
    useState<DirectoryCategory>('All')
  const [activeBrand, setActiveBrand] = useState<BrandProspect | null>(null)

  useDocumentMeta({
    title: 'Discover Brands — Clubfolio',
    description:
      'Browse illustrative brand prospects across technology, food & beverage, lifestyle, education, and fitness on Clubfolio.',
    themeColor: '#F6F4EF',
  })

  // Debounce text search for calm filtering without layout thrashing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase())
    }, 200)
    return () => window.clearTimeout(timer)
  }, [searchInput])

  const filteredBrands = useMemo(() => {
    return BRAND_PROSPECTS.filter((brand) => {
      const categoryMatches =
        selectedCategory === 'All' || brand.category === selectedCategory
      if (!categoryMatches) return false
      if (!debouncedQuery) return true

      const haystack = `${brand.name} ${brand.category} ${brand.shortDescription} ${brand.potentialIdea}`.toLowerCase()
      return haystack.includes(debouncedQuery)
    })
  }, [debouncedQuery, selectedCategory])

  const handleReset = () => {
    setSearchInput('')
    setDebouncedQuery('')
    setSelectedCategory('All')
  }

  const handleApplyRedirect = () => {
    navigate('/club#join')
  }

  return (
    <div className="cf-section pt-10 md:pt-14">
      <div className="cf-container">
        <div className="mb-8">
          <LinkButton
            to="/club"
            variant="ghost"
            portal="club"
            className="px-0 text-sm text-[#4A4E62]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Club Overview</span>
          </LinkButton>
        </div>

        <div className="border-b border-[rgba(16,20,38,0.12)] pb-10">
          <SectionHeading
            kicker="Brand Discovery Directory"
            title={
              <>
                Explore <span className="italic">illustrative</span> brand
                prospects
              </>
            }
            description="Browse examples of companies across categories that align with college festivals, hackathons, workshops, and campus activities."
            portal="club"
          />
          <p className="mt-4 inline-block border-l-2 border-[#E8553D] pl-3 text-sm font-medium text-[#101426]">
            Directory entries are illustrative prospects and are not confirmed
            partners.
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div className="mt-8 flex flex-col gap-5 border-b border-[rgba(16,20,38,0.12)] pb-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <label
                htmlFor="directory-search"
                className="mb-1.5 block text-sm font-medium text-[#101426]"
              >
                Search brand prospects
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A4E62]"
                  aria-hidden="true"
                />
                <input
                  id="directory-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name, category, or event idea"
                  className="min-h-[44px] w-full rounded-[8px] border border-[rgba(16,20,38,0.18)] bg-[#F6F4EF] pl-10 pr-10 py-2.5 text-[15px] text-[#101426] placeholder:text-[#4A4E62]/65 hover:border-[rgba(16,20,38,0.34)]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('')
                      setDebouncedQuery('')
                    }}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#4A4E62] hover:bg-[#ECE8DF] hover:text-[#101426] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-2 lg:items-end">
              <span className="cf-mono-label text-[#4A4E62]">
                Filter by category
              </span>
              <div
                role="tablist"
                aria-label="Brand categories"
                className="flex flex-wrap gap-2"
              >
                {DIRECTORY_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={cn(
                        'min-h-[44px] rounded-[8px] border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm',
                        isActive
                          ? 'border-[#101426] bg-[#101426] text-[#F6F4EF]'
                          : 'border-[rgba(16,20,38,0.16)] bg-[#F6F4EF] text-[#101426] hover:bg-[#ECE8DF]',
                      )}
                    >
                      {category}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="cf-mono-label text-[#4A4E62]" aria-live="polite">
              Showing {filteredBrands.length} of {BRAND_PROSPECTS.length}{' '}
              illustrative prospects
            </p>
            {(selectedCategory !== 'All' || debouncedQuery) && (
              <button
                type="button"
                onClick={handleReset}
                className="cf-link-underline text-xs font-medium text-[#101426] cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Directory Results */}
        <div className="mt-10">
          {filteredBrands.length > 0 ? (
            <LayoutGroup>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filteredBrands.map((brand) => (
                    <BrandProspectCard
                      key={brand.id}
                      brand={brand}
                      layoutAnimated
                      onViewDetails={setActiveBrand}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </LayoutGroup>
          ) : (
            <div className="rounded-[12px] border border-[rgba(16,20,38,0.14)] bg-[#ECE8DF]/55 px-6 py-14 text-center">
              <p className="cf-mono-label text-[#4A4E62]">Empty Result</p>
              <h3 className="mt-2 font-sf-display text-3xl font-bold tracking-[-0.02em] text-[#101426]">
                No brands match that search
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4A4E62]">
                Try clearing your search terms or switching back to all
                categories to view the full set of illustrative prospects.
              </p>
              <div className="mt-6">
                <Button variant="secondary" portal="club" onClick={handleReset}>
                  Reset search and filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <BrandDetailModal
        brand={activeBrand}
        onClose={() => setActiveBrand(null)}
        onApplyClick={handleApplyRedirect}
      />
    </div>
  )
}
