import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  Mail,
  Phone,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { COLLEGES } from '../../data/colleges'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'
import { BrandNetworkForm } from './BrandNetworkForm'

export interface BrandCommitteePortfolioViewProps {
  collegeSlug: string
  committeeSlug: string
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

function filterMatchingPortfolios(
  items: ClubPortfolio[],
  clubParam: string,
): ClubPortfolio[] {
  return items.filter(
    (p) =>
      p.id === clubParam ||
      p.clubSlug === clubParam ||
      p.committeeSlug === clubParam,
  )
}

export function BrandCommitteePortfolioView({
  collegeSlug,
  committeeSlug,
}: BrandCommitteePortfolioViewProps) {
  const college = COLLEGES.find((c) => c.id === collegeSlug)
  const collegeName = college?.name ?? collegeSlug

  const currentScopeKey = `${collegeSlug}::${committeeSlug}`
  const [loadedScopeKey, setLoadedScopeKey] = useState<string | null>(null)
  const loading = loadedScopeKey !== currentScopeKey
  const [portfolios, setPortfolios] = useState<ClubPortfolio[]>(() =>
    filterMatchingPortfolios(
      clubfolioService.getCachedPortfolios({ collegeSlug }),
      committeeSlug,
    ),
  )
  const [selectedPortfolio, setSelectedPortfolio] =
    useState<ClubPortfolio | null>(null)

  const clubDisplayName =
    selectedPortfolio?.clubName ??
    portfolios[0]?.clubName ??
    committeeSlug.replace(/-/g, ' ')

  useDocumentMeta({
    title: `${clubDisplayName} at ${collegeName} — Clubfolio`,
    description: `Review published club portfolios and sponsorship tiers for ${clubDisplayName} at ${collegeName}.`,
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    let active = true

    const syncPortfolios = () => {
      void clubfolioService
        .listPortfolios({ collegeSlug })
        .then((items) => {
          if (!active) return
          const matched = filterMatchingPortfolios(items, committeeSlug)
          setPortfolios(matched)
          setSelectedPortfolio((prev) => {
            if (prev && matched.some((i) => i.id === prev.id)) return prev
            return matched[0] ?? null
          })
          setLoadedScopeKey(currentScopeKey)
        })
    }

    syncPortfolios()
    window.addEventListener('clubfolio:portfolios-updated', syncPortfolios)
    return () => {
      active = false
      window.removeEventListener('clubfolio:portfolios-updated', syncPortfolios)
    }
  }, [collegeSlug, committeeSlug, currentScopeKey])

  const handleSponsorClick = (portfolio: ClubPortfolio) => {
    setSelectedPortfolio(portfolio)
    const joinEl = document.getElementById('join')
    joinEl?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-[85vh] bg-[#FFFFFF] py-10 text-[#0F172A] sm:py-12">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {/* Top Context Header */}
        <div className="border-b border-[#E2E8F0] pb-6">
          <Link
            to={`/?role=brand&campus=${encodeURIComponent(collegeSlug)}`}
            className="inline-flex items-center gap-1.5 font-sf-rounded text-xs font-semibold text-[#475569] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Tied-Up College Clubs</span>
          </Link>

          <p className="mt-4 font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
            {collegeName}
            {college?.location ? ` · ${college.location}` : ''}
          </p>
          <h1 className="mt-1 font-sf-display text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl">
            {clubDisplayName}
          </h1>
        </div>

        {/* Loading State */}
        {loading && portfolios.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-sm text-[#475569]">
            Checking published club portfolios...
          </div>
        ) : portfolios.length === 0 ? (
          /* Empty State: Zero pre-filled fake stats or generic sponsorship tiers */
          <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-8 sm:p-10">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#475569]">
              {collegeName}
            </p>
            <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A]">
              No club portfolio has been published for {collegeName} yet.
            </h2>
            <p className="mt-2 max-w-xl font-sf-text text-sm leading-relaxed text-[#475569]">
              Event metrics, student footfall, and ₹ sponsorship tiers will
              appear here as soon as a student lead from {collegeName}{' '}
              publishes their club portfolio.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#E2E8F0] pt-5">
              <Link
                to={`/club/portfolio?college=${encodeURIComponent(collegeSlug)}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 font-sf-rounded text-sm font-semibold text-[#0047FF] transition-colors hover:border-[#0047FF] hover:bg-[#EDF2FF]"
              >
                <span>
                  Are you a club lead at {collegeName}? Add your club &amp;
                  portfolio
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          /* Populated State: Dynamically rendered real club portfolio(s) */
          <>
            <div className="mt-8 space-y-8">
              {portfolios.map((portfolio) => (
                <article
                  key={portfolio.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6">
                    <div>
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#0047FF]">
                        Published Club Portfolio · {collegeName}
                      </p>
                      <h2 className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0F172A] sm:text-3xl">
                        {portfolio.clubName}
                      </h2>
                      <p className="mt-1 font-sf-display text-lg font-bold tracking-[-0.015em] text-[#475569]">
                        Flagship Event: {portfolio.eventTitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {portfolio.deckUrl && (
                        <a
                          href={portfolio.deckUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 font-sf-rounded text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1]"
                        >
                          <span>View Brochure / Deck</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSponsorClick(portfolio)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0047FF] px-5 py-2 font-sf-rounded text-sm font-bold text-white transition-colors hover:bg-[#0039CC] cursor-pointer"
                      >
                        <span>Apply / Sponsor This Committee</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Key Event Facts */}
                  <div className="mt-6 grid grid-cols-1 gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:grid-cols-3">
                    <div>
                      <p className="flex items-center gap-1.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Event Dates</span>
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                        {portfolio.eventSchedule}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Expected Footfall</span>
                      </p>
                      <p className="mt-1.5 font-sf-rounded text-base font-bold tabular-nums text-[#0F172A]">
                        {portfolio.expectedFootfall.toLocaleString('en-IN')}{' '}
                        Students
                      </p>
                    </div>

                    <div>
                      <p className="font-sf-rounded text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        Target Audience
                      </p>
                      <p className="mt-1.5 text-sm text-[#0F172A]">
                        {portfolio.targetAudience}
                      </p>
                    </div>
                  </div>

                  {/* Sponsorship Tiers & Deliverables */}
                  <div className="mt-6">
                    <h3 className="font-sf-display text-lg font-bold tracking-[-0.015em] text-[#0F172A]">
                      Sponsorship Tiers &amp; Deliverables
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {portfolio.sponsorshipTiers.map((tier, idx) => (
                        <div
                          key={`${tier.tierName}-${idx}`}
                          className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                        >
                          <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-2.5">
                            <span className="font-sf-display text-base font-bold text-[#0F172A]">
                              {tier.tierName}
                            </span>
                            <span className="font-sf-rounded text-base font-bold tabular-nums text-[#0047FF]">
                              {formatInr(tier.amountInr)}
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                            {tier.deliverables}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track Record & Committee Contact */}
                  <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-6 sm:grid-cols-2">
                    <div>
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#475569]">
                        Past Sponsors &amp; Track Record
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                        {portfolio.pastTrackRecord ||
                          'No past sponsor notes listed yet.'}
                      </p>
                    </div>

                    <div>
                      <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#475569]">
                        Committee Point of Contact
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                        {portfolio.leadName}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-[#475569]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{portfolio.contactEmail}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{portfolio.contactPhone}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Targeted Sponsorship Inquiry Form tied to the Selected Committee Portfolio */}
            <div className="mt-10 border-t border-[#E2E8F0] pt-10">
              <BrandNetworkForm
                targetPortfolio={selectedPortfolio ?? portfolios[0]}
                lightSurface
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
