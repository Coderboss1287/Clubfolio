import { cn } from '../lib/cn'

interface MarqueeBrandItem {
  readonly id: string
  readonly name: string
  readonly wordmarkClass: string
}

/**
 * Canonical #01–#10 partner brand display names only.
 * Privacy invariant: strictly plain non-clickable wordmarks — zero URLs,
 * domains, logos, pricing, locations, or contact details.
 */
const MARQUEE_BRANDS: readonly MarqueeBrandItem[] = [
  { id: 'dominos-pizza', name: "Domino's Pizza", wordmarkClass: 'cf-wm-display' },
  { id: 'wow-momo', name: 'Wow! Momo', wordmarkClass: 'cf-wm-rounded' },
  { id: 'wow-china', name: 'WOW! China', wordmarkClass: 'cf-wm-caps-heavy' },
  { id: 'astra', name: 'Astra', wordmarkClass: 'cf-wm-serif-caps' },
  { id: 'advent-outdoor', name: 'Advent Outdoor', wordmarkClass: 'cf-wm-caps-tight' },
  { id: 'curioventors', name: 'CurioVentors', wordmarkClass: 'cf-wm-editorial' },
  { id: 'mr-popmomo', name: 'Mr. PopMomo', wordmarkClass: 'cf-wm-serif-italic' },
  { id: 'sip-eat-up', name: 'SIP EAT UP', wordmarkClass: 'cf-wm-mono-caps' },
  { id: 'town-of-momos', name: 'TOWN OF MOMOS', wordmarkClass: 'cf-wm-wide-caps' },
  { id: 'trinity-fashion', name: 'Trinity Fashion', wordmarkClass: 'cf-wm-serif' },
] as const

function BrandWordmarkGroup({
  ariaHidden,
  extraClassName,
}: {
  ariaHidden?: boolean
  extraClassName?: string
}) {
  return (
    <div
      aria-hidden={ariaHidden ? true : undefined}
      className={cn(
        'cf-marquee-group flex shrink-0 items-center gap-10 pr-10 text-[13px] leading-none sm:gap-14 sm:pr-14 sm:text-[15px]',
        extraClassName,
      )}
    >
      {MARQUEE_BRANDS.map((brand) => (
        <span
          key={brand.id}
          className={cn(
            'select-none whitespace-nowrap text-[#7A7A7A] transition-colors duration-200 hover:text-[#404040]',
            brand.wordmarkClass,
          )}
        >
          {brand.name}
        </span>
      ))}
    </div>
  )
}

export function BrandMarquee() {
  return (
    <div
      role="region"
      aria-label="Brands on Clubfolio"
      className="cf-marquee relative z-20 w-full shrink-0 border-t border-neutral-100 bg-[#FFFFFF] py-2.5 sm:py-3"
    >
      <div className="relative w-full overflow-hidden">
        {/* Left & right pure gradient edge fades matching exact hero background (#FFFFFF) */}
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FFFFFF] to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="cf-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FFFFFF] to-transparent sm:w-24"
        />

        {/* Two identical 50% halves; two 10-brand copies per half guarantee zero gap up to 2560px+ */}
        <div className="cf-marquee-track flex w-max items-center will-change-transform">
          <div className="cf-marquee-half flex shrink-0 items-center">
            <BrandWordmarkGroup />
            <BrandWordmarkGroup ariaHidden extraClassName="cf-marquee-dup" />
          </div>
          <div
            aria-hidden="true"
            className="cf-marquee-half cf-marquee-dup flex shrink-0 items-center"
          >
            <BrandWordmarkGroup />
            <BrandWordmarkGroup />
          </div>
        </div>
      </div>
    </div>
  )
}
