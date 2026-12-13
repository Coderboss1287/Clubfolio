import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { PortalShell, type NavItem } from '../../app/PortalShell'
import { useAudience } from '../../hooks/useAudience'
import { useAuthSession } from '../../hooks/useAuthSession'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useScrollSpy } from '../../hooks/useScrollSpy'
import { cn } from '../../lib/cn'
import { BrandAbout } from './BrandAbout'
import { BrandCommitteePortfolioView } from './BrandCommitteePortfolioView'
import { BrandHero } from './BrandHero'
import { BrandNetworkForm } from './BrandNetworkForm'
import { BrandTimeline } from './BrandTimeline'
import { CampusNetworkSection } from './CampusNetworkSection'
import { CollaborationMatrix } from './CollaborationMatrix'
import { WhyCampusSection } from './WhyCampusSection'

const BRAND_SECTION_IDS = [
  'overview',
  'why-campus',
  'opportunities',
  'campus-network',
  'how-it-works',
  'about',
  'join',
] as const

const BRAND_NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/brand#overview', sectionId: 'overview' },
  {
    label: 'Campus Network',
    to: '/brand#campus-network',
    sectionId: 'campus-network',
  },
  {
    label: 'Sponsorship Formats',
    to: '/brand#opportunities',
    sectionId: 'opportunities',
  },
  {
    label: 'How It Works',
    to: '/brand#how-it-works',
    sectionId: 'how-it-works',
  },
  { label: 'About Clubfolio', to: '/brand#about', sectionId: 'about' },
  { label: 'Join Network', to: '/brand#join', sectionId: 'join' },
]

const VERTICAL_INDEX = [
  { id: 'overview', num: '01', label: 'Overview' },
  { id: 'why-campus', num: '02', label: 'Why Campus' },
  { id: 'opportunities', num: '03', label: 'Sponsorship Formats' },
  { id: 'campus-network', num: '04', label: 'Campus Network' },
  { id: 'how-it-works', num: '05', label: 'How It Works' },
  { id: 'about', num: '06', label: 'About Clubfolio' },
  { id: 'join', num: '07', label: 'Join Network' },
] as const

export function BrandPortal() {
  const [searchParams] = useSearchParams()
  const reduced = useReducedMotion()
  const { audience, selectAudience } = useAudience()
  const { brandSession } = useAuthSession()

  const collegeParam = searchParams.get('college')
  const clubParam = searchParams.get('club')
  const isCommitteePortfolioView = Boolean(collegeParam && clubParam)

  const activeSectionId = useScrollSpy(
    BRAND_SECTION_IDS,
    !isCommitteePortfolioView,
  )
  const [expandedFormatId, setExpandedFormatId] = useState<string>('tech-fests')

  useEffect(() => {
    if (audience !== 'brand') {
      selectAudience('brand')
    }
  }, [audience, selectAudience])

  useDocumentMeta({
    title: 'Brand Portal — Clubfolio',
    description:
      'Browse Navi Mumbai, Mumbai & Pune campuses, review student club event decks, and book campus sponsorships on Clubfolio.',
    themeColor: isCommitteePortfolioView ? '#FFFFFF' : '#101426',
  })

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id)
    el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  if (isCommitteePortfolioView && collegeParam && clubParam) {
    if (!brandSession) {
      return (
        <Navigate
          to={`/brand/login?campus=${encodeURIComponent(collegeParam)}`}
          replace
        />
      )
    }
    return (
      <PortalShell portal="brand" navItems={BRAND_NAV_ITEMS} lightHeader>
        <BrandCommitteePortfolioView
          collegeSlug={collegeParam}
          committeeSlug={clubParam}
        />
      </PortalShell>
    )
  }

  return (
    <PortalShell
      portal="brand"
      navItems={BRAND_NAV_ITEMS}
      activeSectionId={activeSectionId}
    >
      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="cf-container"
      >
        {/* Distinct B2B editorial layout rhythm: sticky left-aligned vertical section index on desktop */}
        <div className="lg:grid lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-14">
          <aside
            aria-label="Section index"
            className="hidden lg:block lg:border-r lg:border-[rgba(246,244,239,0.1)] lg:pr-6 lg:pt-14"
          >
            <div className="sticky top-28 space-y-6">
              <p className="cf-mono-label text-[10px] text-[#B5B3AC]">
                Section Index
              </p>
              <nav aria-label="On this page">
                <ul className="space-y-1.5">
                  {VERTICAL_INDEX.map((item) => {
                    const isActive = activeSectionId === item.id
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => jumpToSection(item.id)}
                          aria-current={isActive ? 'location' : undefined}
                          className={cn(
                            'flex min-h-[38px] w-full items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer',
                            isActive
                              ? 'bg-[rgba(183,172,255,0.08)] text-[#F6F4EF] font-medium'
                              : 'text-[#B5B3AC] hover:text-[#F6F4EF]',
                          )}
                        >
                          <span
                            className={cn(
                              'font-mono text-[11px]',
                              isActive ? 'text-[#F2B84B]' : 'text-[#B5B3AC]/70',
                            )}
                          >
                            {item.num}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          <div className="min-w-0">
            <BrandHero onSelectFormat={setExpandedFormatId} />
            <WhyCampusSection />
            <CollaborationMatrix
              expandedId={expandedFormatId}
              onToggleId={setExpandedFormatId}
            />
            <CampusNetworkSection />
            <BrandTimeline />
            <BrandAbout />
            <BrandNetworkForm />
          </div>
        </div>
      </motion.div>
    </PortalShell>
  )
}
