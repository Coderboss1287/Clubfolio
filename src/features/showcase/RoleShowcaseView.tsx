import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/ui/Logo'
import { HoverExpand_001 } from '../../components/ui/skiper-ui/skiper52'
import {
  PARTNER_BRAND_PANELS,
  TIED_UP_CLUB_PANELS,
} from '../../data/showcase'
import type { AudienceSide } from '../../hooks/useAudience'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

export interface RoleShowcaseViewProps {
  role: AudienceSide
  onSwitchRole: (role: AudienceSide) => void
  onBackToSelect: () => void
}

export function RoleShowcaseView({
  role,
  onSwitchRole,
  onBackToSelect,
}: RoleShowcaseViewProps) {
  const reduced = useReducedMotion()
  const isClub = role === 'club'

  useDocumentMeta({
    title: isClub
      ? 'Partner Brands — ClubFolio'
      : 'Tied-Up College Clubs — ClubFolio',
    description: isClub
      ? 'Brands actively sponsoring college events & clubs on ClubFolio.'
      : 'Verified student communities & campus chapters tied up with ClubFolio.',
    themeColor: isClub ? '#F6F4EF' : '#101426',
  })

  const activePanels = isClub ? PARTNER_BRAND_PANELS : TIED_UP_CLUB_PANELS

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] flex-col transition-colors duration-300',
        isClub
          ? 'bg-[#F6F4EF] text-[#101426]'
          : 'bg-[#101426] text-[#F6F4EF]',
      )}
    >
      {/* Top Header with Floating Pill Toggle + Back to Role Select */}
      <header
        className={cn(
          'sticky top-0 z-40 border-b px-4 py-3 sm:px-8',
          isClub
            ? 'border-[rgba(16,20,38,0.1)] bg-[#F6F4EF]/95'
            : 'border-[rgba(246,244,239,0.1)] bg-[#101426]/95',
        )}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToSelect}
            aria-label="Back to ClubFolio role selection"
            className="inline-flex min-h-[44px] items-center rounded-[8px] cursor-pointer"
          >
            <Logo variant={isClub ? 'light' : 'dark'} size="sm" decorative />
          </button>

          {/* Sleek Floating Pill Role Toggle */}
          <div
            role="group"
            aria-label="Switch showcase view"
            className={cn(
              'order-3 mx-auto flex w-full max-w-xs items-center rounded-full border p-1 sm:order-2 sm:mx-0 sm:w-auto sm:max-w-none',
              isClub
                ? 'border-[rgba(16,20,38,0.14)] bg-[#ECE8DF]'
                : 'border-[rgba(246,244,239,0.14)] bg-[#202231]',
            )}
          >
            <button
              type="button"
              onClick={() => onSwitchRole('club')}
              aria-pressed={isClub}
              className={cn(
                'relative flex-1 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer sm:flex-initial sm:text-[13px]',
                isClub
                  ? 'text-[#101426]'
                  : 'text-[#B5B3AC] hover:text-[#F6F4EF]',
              )}
            >
              {isClub && (
                <motion.span
                  layoutId="role-switcher-pill"
                  transition={{ duration: reduced ? 0.1 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[#F6F4EF] shadow-xs border border-[rgba(16,20,38,0.12)]"
                />
              )}
              <span className="relative z-10 whitespace-nowrap">
                College Club View
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchRole('brand')}
              aria-pressed={!isClub}
              className={cn(
                'relative flex-1 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer sm:flex-initial sm:text-[13px]',
                !isClub
                  ? 'text-[#101426]'
                  : 'text-[#4A4E62] hover:text-[#101426]',
              )}
            >
              {!isClub && (
                <motion.span
                  layoutId="role-switcher-pill"
                  transition={{ duration: reduced ? 0.1 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[#F2B84B]"
                />
              )}
              <span className="relative z-10 whitespace-nowrap">
                Brand View
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onBackToSelect}
            className={cn(
              'order-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:order-3',
              isClub
                ? 'border-[rgba(16,20,38,0.16)] text-[#101426] hover:bg-[#ECE8DF]'
                : 'border-[rgba(246,244,239,0.18)] text-[#F6F4EF] hover:bg-[#202231]',
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Role Select</span>
          </button>
        </div>
      </header>

      {/* Main Conditional Showcase */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduced ? 0.14 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            {/* Page Header */}
            <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
              <p
                className={cn(
                  'cf-mono-label text-[11px]',
                  isClub ? 'text-[#4A4E62]' : 'text-[#B5B3AC]',
                )}
              >
                {isClub
                  ? 'For College Clubs & Organisers'
                  : 'For Brands & Marketing Teams'}
              </p>

              <h1
                className={cn(
                  'mt-3 font-serif text-4xl leading-tight tracking-[-0.02em] sm:text-5xl md:text-6xl',
                  isClub ? 'text-[#101426]' : 'text-[#F6F4EF]',
                )}
              >
                {isClub ? 'Partner Brands' : 'Tied-Up College Clubs'}
              </h1>

              <p
                className={cn(
                  'mt-3 text-base leading-relaxed sm:text-lg',
                  isClub ? 'text-[#4A4E62]' : 'text-[#B5B3AC]',
                )}
              >
                {isClub
                  ? 'Brands actively sponsoring college events & clubs'
                  : 'Verified student communities & campus chapters'}
              </p>
            </div>

            {/* Skiper52 ExpandOnHover Gallery */}
            <HoverExpand_001
              key={`gallery-${role}`}
              images={activePanels}
              className="px-0 sm:px-2"
            />

            {/* Helpful Portal Action Bar below Gallery */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-center sm:mt-10">
              <p
                className={cn(
                  'text-xs sm:text-sm',
                  isClub ? 'text-[#4A4E62]' : 'text-[#B5B3AC]',
                )}
              >
                Hover or tap any panel to expand details.
              </p>

              <Link
                to={isClub ? '/club' : '/brand'}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  isClub
                    ? 'bg-[#E8553D] text-[#101426] hover:bg-[#DC4830]'
                    : 'bg-[#F2B84B] text-[#101426] hover:bg-[#E7AC3B]',
                )}
              >
                <span>
                  {isClub
                    ? 'Open Full Club Portal & Application'
                    : 'Open Full Brand Portal & Inquiry'}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
