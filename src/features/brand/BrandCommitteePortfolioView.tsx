import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { clubfolioService } from '../../services/api'
import type { ClubPortfolio } from '../../types/portfolio'
import { BrandNetworkForm } from './BrandNetworkForm'

export interface BrandCommitteePortfolioViewProps {
  collegeSlug: string
  committeeSlug: string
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
  const collegeName =
    selectedPortfolio?.collegeName ??
    portfolios[0]?.collegeName ??
    collegeSlug.replace(/-/g, ' ')
  const collegeLocation = selectedPortfolio?.city ?? portfolios[0]?.city ?? ''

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
    <div className="min-h-[85svh] bg-[#FFFFFF] py-10 text-[#0A0A0A] sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Context Header */}
        <div className="border-b border-[#E5E5E5] pb-6">
          <Link
            to={`/?role=brand&campus=${encodeURIComponent(collegeSlug)}`}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-sf-rounded text-xs font-semibold text-[#525252] transition-colors hover:text-[#0A0A0A]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Back to Tied-Up College Clubs</span>
          </Link>

          <p className="mt-4 font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            {collegeName}
            {collegeLocation ? ` · ${collegeLocation}` : ''}
          </p>
          <h1 className="mt-1 font-sf-display text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-4xl">
            {clubDisplayName}
          </h1>
        </div>

        {/* Loading State */}
        {loading && portfolios.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-8 text-sm text-[#525252]">
            Checking published club portfolios...
          </div>
        ) : portfolios.length === 0 ? (
          /* Empty State: Zero pre-filled fake stats or generic sponsorship tiers */
          <div className="mt-8 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-8 sm:p-10">
            <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
              {collegeName}
            </p>
            <h2 className="mt-2 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
              No club portfolio has been published for {collegeName} yet.
            </h2>
            <p className="mt-2 max-w-xl font-sf-text text-sm leading-relaxed text-[#525252]">
              Event metrics, student footfall, and ₹ sponsorship tiers will
              appear here as soon as a student lead from {collegeName}{' '}
              publishes their club portfolio.
            </p>
          </div>
        ) : (
          /* Populated State: Strictly hide internal portfolio details; show club summary + sponsor inquiry */
          <>
            <div className="mt-8 space-y-6">
              {portfolios.map((portfolio) => (
                <article
                  key={portfolio.id}
                  className="isolate rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                          {collegeName}
                        </p>
                        {portfolio.domainTag && (
                          <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-0.5 font-sf-rounded text-xs font-bold uppercase tracking-wider text-[#525252]">
                            {portfolio.domainTag}
                          </span>
                        )}
                      </div>
                      <h2 className="cf-wrap-anywhere mt-1.5 font-sf-display text-2xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
                        {portfolio.clubName}
                      </h2>
                      <p className="mt-1.5 text-sm text-[#525252]">
                        Registered club committee on Clubfolio. Submit a
                        sponsorship inquiry below.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSponsorClick(portfolio)}
                      className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#1D4ED8] px-5 py-2 font-sf-rounded text-sm font-bold text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] transition-colors hover:bg-[#1E40AF]"
                    >
                      <span>Connect / Apply to Sponsor</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Targeted Sponsorship Inquiry Form tied to the Selected Committee Portfolio */}
            <div className="mt-10 border-t border-[#E5E5E5] pt-10">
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
