import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { BriefcaseTag } from '../../components/illustrations/BriefcaseTag'
import { CampusBuilding } from '../../components/illustrations/CampusBuilding'
import { Logo } from '../../components/ui/Logo'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { AudienceSide } from '../../hooks/useAudience'

export interface RoleSelectorScreenProps {
  onSelectRole: (role: AudienceSide) => void
}

export function RoleSelectorScreen({ onSelectRole }: RoleSelectorScreenProps) {
  const reduced = useReducedMotion()

  useDocumentMeta({
    title: 'Welcome to ClubFolio — Select Your Role',
    description:
      'Choose your role on ClubFolio: explore sponsor brands as a college club, or discover tied-up student communities as a brand.',
    themeColor: '#101426',
  })

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between bg-[#101426] text-[#F6F4EF]">
      {/* Header */}
      <header className="border-b border-[rgba(246,244,239,0.1)] px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="dark" size="sm" />
          <span className="cf-mono-label text-[11px] text-[#B5B3AC]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Role Selection */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="cf-mono-label text-[#B5B3AC]">
            Role-Based Showcase
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-[1.05] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl md:text-6xl">
            Welcome to ClubFolio{' '}
            <span className="italic text-[#B7ACFF]">— Select Your Role</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#B5B3AC] sm:text-base">
            Choose your perspective to explore curated campus partnerships in our interactive showcase.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {/* Card 1: I am a College Club */}
          <motion.button
            type="button"
            onClick={() => onSelectRole('club')}
            whileHover={reduced ? undefined : { scale: 1.015 }}
            whileTap={reduced ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="group relative flex flex-col justify-between rounded-[16px] border border-[rgba(246,244,239,0.16)] bg-[#F6F4EF] p-7 text-left text-[#101426] transition-all duration-300 hover:border-[#E8553D] hover:shadow-[0_0_32px_rgba(232,85,61,0.22)] sm:p-9 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="cf-mono-label text-[#4A4E62]">
                01 / Student Organisers
              </span>
              <CampusBuilding
                size={56}
                accentColor="#E8553D"
                strokeColor="#101426"
              />
            </div>

            <div className="my-8">
              <h2 className="font-serif text-3xl leading-tight tracking-[-0.02em] text-[#101426] sm:text-4xl">
                I am a <span className="italic">College Club</span>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A4E62]">
                Discover sponsor brands ready for campus partnerships
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[rgba(16,20,38,0.12)] pt-5">
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#101426]">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#E8553D]"
                  aria-hidden="true"
                />
                <span>View Partner Brands</span>
              </span>
              <ArrowRight
                className="h-4 w-4 text-[#101426] transition-transform duration-200 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </div>
          </motion.button>

          {/* Card 2: I am a Brand */}
          <motion.button
            type="button"
            onClick={() => onSelectRole('brand')}
            whileHover={reduced ? undefined : { scale: 1.015 }}
            whileTap={reduced ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="group relative flex flex-col justify-between rounded-[16px] border border-[rgba(246,244,239,0.18)] bg-[#202231] p-7 text-left text-[#F6F4EF] transition-all duration-300 hover:border-[#F2B84B] hover:shadow-[0_0_32px_rgba(242,184,75,0.22)] sm:p-9 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="cf-mono-label text-[#B5B3AC]">
                02 / Marketing &amp; Brand Teams
              </span>
              <BriefcaseTag
                size={56}
                accentColor="#F2B84B"
                strokeColor="#F6F4EF"
              />
            </div>

            <div className="my-8">
              <h2 className="font-serif text-3xl leading-tight tracking-[-0.02em] text-[#F6F4EF] sm:text-4xl">
                I am a <span className="italic">Brand</span>
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#B5B3AC]">
                Explore tied-up college clubs and campus communities
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[rgba(246,244,239,0.12)] pt-5">
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#F6F4EF]">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-[2px] bg-[#F2B84B]"
                  aria-hidden="true"
                />
                <span>View Tied-Up College Clubs</span>
              </span>
              <ArrowRight
                className="h-4 w-4 text-[#F6F4EF] transition-transform duration-200 group-hover:translate-x-1.5"
                aria-hidden="true"
              />
            </div>
          </motion.button>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-[rgba(246,244,239,0.1)] px-5 py-4 text-center sm:px-8">
        <p className="text-xs text-[#B5B3AC]">
          ClubFolio — Interactive Campus &amp; Brand Partnership Showcase
        </p>
      </footer>
    </div>
  )
}
