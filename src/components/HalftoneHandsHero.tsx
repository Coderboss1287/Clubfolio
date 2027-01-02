import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowRight, Briefcase, Users } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme } from '../context/themeContext'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { CapabilityTicker } from './CapabilityTicker'
import { ClubfolioLogo } from './ClubfolioLogo'
import {
  AcousticGuitarDoodle,
  BottomBridgeDoodle,
  BriefcaseDoodle,
  CameraDoodle,
  CampusClockTowerDoodle,
  CoffeeCupDoodle,
  CollabStudentsDoodle,
  DartboardDoodle,
  EventTentDoodle,
  GraduationCapDoodle,
  HandDrawnUnderline,
  HandshakeDoodle,
  LaptopChartDoodle,
  LightbulbDoodle,
  MegaphoneDoodle,
  MusicNotesDoodle,
  SparkleDoodle,
  SponsorSignpostDoodle,
  TrophyDoodle,
} from './HeroDoodles'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

const ROYAL_BLUE = '#0A47F5'

interface DoodleAnchorProps {
  springX: MotionValue<number>
  springY: MotionValue<number>
  depthX: number
  depthY: number
  floatDuration: number
  floatDelay: number
  floatY?: number
  floatRotate?: number
  reduced: boolean
  className: string
  children: ReactNode
}

function FloatingParallaxDoodle({
  springX,
  springY,
  depthX,
  depthY,
  floatDuration,
  floatDelay,
  floatY = 7,
  floatRotate = 1.6,
  reduced,
  className,
  children,
}: DoodleAnchorProps) {
  // Shifts smoothly opposite to cursor direction for liquid depth parallax.
  const px = useTransform(springX, (v) => (reduced ? 0 : -v * depthX))
  const py = useTransform(springY, (v) => (reduced ? 0 : -v * depthY))

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: px, y: py }}
      className={cn('pointer-events-none absolute select-none', className)}
    >
      <motion.div
        animate={
          reduced
            ? undefined
            : {
                y: [-floatY * 0.5, floatY * 0.5, -floatY * 0.5],
                rotate: [-floatRotate, floatRotate, -floatRotate],
              }
        }
        transition={{
          duration: floatDuration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: floatDelay,
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

interface LiquidGlassRoleCardProps {
  role: AudienceSide
  pillLabel: string
  title: string
  subtitle: string
  icon: ReactNode
  isActive: boolean
  disabled: boolean
  reduced: boolean
  onSelect: (e: React.MouseEvent<HTMLButtonElement>) => void
  onHoverChange: (role: AudienceSide | null) => void
}

function LiquidGlassRoleCard({
  role,
  pillLabel,
  title,
  subtitle,
  icon,
  isActive,
  disabled,
  reduced,
  isDark,
  onSelect,
  onHoverChange,
}: LiquidGlassRoleCardProps & { isDark: boolean }) {
  const [hovered, setHovered] = useState(false)

  const sheenXRaw = useMotionValue(50)
  const sheenYRaw = useMotionValue(35)
  const tiltXRaw = useMotionValue(0)
  const tiltYRaw = useMotionValue(0)
  const magXRaw = useMotionValue(0)
  const magYRaw = useMotionValue(0)

  const sheenX = useSpring(sheenXRaw, { stiffness: 240, damping: 28 })
  const sheenY = useSpring(sheenYRaw, { stiffness: 240, damping: 28 })
  const rotateX = useSpring(tiltXRaw, { stiffness: 260, damping: 26 })
  const rotateY = useSpring(tiltYRaw, { stiffness: 260, damping: 26 })
  const magX = useSpring(magXRaw, { stiffness: 240, damping: 26 })
  const magY = useSpring(magYRaw, { stiffness: 240, damping: 26 })

  const lightSheenBg = useMotionTemplate`radial-gradient(240px circle at ${sheenX}% ${sheenY}%, rgba(255, 255, 255, 0.94) 0%, rgba(219, 234, 254, 0.36) 36%, rgba(10, 71, 245, 0) 72%)`
  const darkSheenBg = useMotionTemplate`radial-gradient(240px circle at ${sheenX}% ${sheenY}%, rgba(59, 130, 246, 0.24) 0%, rgba(147, 197, 253, 0.08) 40%, rgba(11, 15, 23, 0) 72%)`

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    sheenXRaw.set(nx * 100)
    sheenYRaw.set(ny * 100)
    const cx = nx - 0.5
    const cy = ny - 0.5
    tiltXRaw.set(-cy * 9)
    tiltYRaw.set(cx * 10)
    magXRaw.set(cx * 5)
    magYRaw.set(cy * 4)
  }

  const resetCard = () => {
    setHovered(false)
    onHoverChange(null)
    sheenXRaw.set(50)
    sheenYRaw.set(35)
    tiltXRaw.set(0)
    tiltYRaw.set(0)
    magXRaw.set(0)
    magYRaw.set(0)
  }

  const highlighted = hovered || isActive

  return (
    <motion.div
      style={{
        perspective: 900,
        x: reduced ? 0 : magX,
        y: reduced ? 0 : magY,
      }}
      whileHover={reduced || disabled ? undefined : { y: -6 }}
      whileTap={reduced || disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <motion.button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerEnter={() => {
          if (!disabled) {
            setHovered(true)
            onHoverChange(role)
          }
        }}
        onPointerLeave={resetCard}
        onFocus={() => {
          if (!disabled) {
            setHovered(true)
            onHoverChange(role)
          }
        }}
        onBlur={resetCard}
        style={{
          rotateX: reduced ? 0 : rotateX,
          rotateY: reduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
          backgroundColor: isDark
            ? 'rgba(20, 27, 38, 0.65)'
            : 'rgba(255, 255, 255, 0.6)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          boxShadow: isDark
            ? highlighted
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 24px rgba(59, 130, 246, 0.16), 0 16px 40px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(59, 130, 246, 0.32)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 8px 32px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.08)'
            : highlighted
              ? 'inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 0 22px rgba(10, 71, 245, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.85), 0 16px 40px rgba(10, 71, 245, 0.16), 0 2px 8px rgba(15, 23, 42, 0.04)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(10, 71, 245, 0.06), inset 0 0 0 1px rgba(255, 255, 255, 0.78), 0 8px 32px rgba(10, 71, 245, 0.08), 0 2px 6px rgba(15, 23, 42, 0.03)',
        }}
        className={cn(
          'group relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-[26px] border px-5 py-6 text-center transition-[border-color,box-shadow,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A47F5] focus-visible:ring-offset-2 disabled:cursor-default dark:focus-visible:ring-[#3B82F6] dark:focus-visible:ring-offset-[#0B0F17] sm:px-7 sm:py-7',
          highlighted
            ? 'border-[#0A47F5]/35 dark:border-[#3B82F6]/45'
            : 'border-[#0A47F5]/14 dark:border-white/[0.12]',
        )}
      >
        {/* Cursor-reactive liquid radial sheen */}
        <motion.span
          aria-hidden="true"
          style={{ background: isDark ? darkSheenBg : lightSheenBg }}
          className={cn(
            'pointer-events-none absolute inset-0 rounded-[26px] transition-opacity duration-300',
            highlighted ? 'opacity-100' : 'opacity-40',
          )}
        />

        {/* Crisp inner top specular rim */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:via-white/35"
        />

        {/* Liquid Glass Pill Badge */}
        <span
          style={{
            backgroundColor: isDark
              ? 'rgba(20, 27, 38, 0.72)'
              : 'rgba(255, 255, 255, 0.65)',
            backdropFilter: 'blur(16px) saturate(180%)',
            WebkitBackdropFilter: 'blur(16px) saturate(180%)',
            boxShadow: isDark
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 4px 16px rgba(0, 0, 0, 0.28)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 4px 16px rgba(10, 71, 245, 0.08)',
          }}
          className="relative z-10 inline-flex items-center rounded-full border border-[#0A47F5]/16 px-3.5 py-1 font-sf-rounded text-[11px] font-semibold tracking-[0.01em] text-[#0A47F5] transition-colors duration-300 dark:border-white/[0.14] dark:text-[#60A5FA]"
        >
          {pillLabel}
        </span>

        {/* Center Icon + Title + Subtitle */}
        <div className="relative z-10 mt-5 flex flex-col items-center">
          <span
            style={{
              backgroundColor: isDark
                ? highlighted
                  ? 'rgba(59, 130, 246, 0.24)'
                  : 'rgba(59, 130, 246, 0.14)'
                : highlighted
                  ? 'rgba(10, 71, 245, 0.12)'
                  : 'rgba(219, 234, 254, 0.62)',
              boxShadow: isDark
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.12)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.88)',
            }}
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#0A47F5]/14 text-[#0A47F5] transition-colors duration-300 dark:border-[#3B82F6]/30 dark:text-[#60A5FA] sm:h-14 sm:w-14"
          >
            {icon}
          </span>

          <h2 className="mt-4 font-sf-display text-xl font-bold tracking-[-0.025em] text-[#0F172A] transition-colors duration-300 dark:text-[#F8FAFC] sm:text-[22px]">
            {title}
          </h2>

          <p className="mt-1.5 font-sf-text text-xs font-medium text-[#475569] transition-colors duration-300 dark:text-[#94A3B8] sm:text-[13px]">
            {subtitle}
          </p>
        </div>

        {/* Arrow CTA */}
        <div className="relative z-10 mt-5 inline-flex items-center gap-1.5 font-sf-rounded text-xs font-bold text-[#0A47F5] transition-colors duration-300 dark:text-[#60A5FA] sm:text-[13px]">
          <span>Continue</span>
          <ArrowRight
            className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1.5"
            aria-hidden="true"
          />
        </div>
      </motion.button>
    </motion.div>
  )
}

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const { isDark } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const isRoutingRef = useRef(false)
  const onHoverSideRef = useRef(onHoverSide)

  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  // Normalized pointer coordinates (-1..1) smoothed via spring for silky 60fps parallax.
  const cursorX = useMotionValue(0)
  const cursorY = useMotionValue(0)
  const springX = useSpring(cursorX, { stiffness: 110, damping: 24, mass: 0.65 })
  const springY = useSpring(cursorY, { stiffness: 110, damping: 24, mass: 0.65 })

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Fund college fests or sponsor Mumbai & Navi Mumbai campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    onHoverSideRef.current = onHoverSide
  }, [onHoverSide])

  useEffect(() => {
    onHoverSideRef.current?.(hoveredRole)
  }, [hoveredRole])

  const isConnecting = connectingRole !== null
  const activeRole = connectingRole ?? hoveredRole

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse' || !sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    cursorX.set(Math.max(-1, Math.min(1, nx)))
    cursorY.set(Math.max(-1, Math.min(1, ny)))
  }

  const handlePointerLeave = () => {
    cursorX.set(0)
    cursorY.set(0)
  }

  const handleSelect = (
    role: AudienceSide,
    event?: React.MouseEvent<HTMLButtonElement>,
    campusId?: string,
  ) => {
    if (event) event.preventDefault()
    if (isRoutingRef.current || !introReady) return
    isRoutingRef.current = true
    setConnectingRole(role)
    onSelectRole(role, campusId)
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Clubfolio Role Selection"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="cf-hero-section cf-safe-top relative flex min-h-[100svh] w-full flex-col overflow-x-clip bg-[#FFFFFF] text-[#0F172A] transition-colors duration-300 dark:bg-[#0B0F17] dark:text-[#F8FAFC] lg:h-[100svh] lg:min-h-[680px] lg:max-h-[1040px] lg:overflow-y-hidden"
    >
      {/* Pure white / obsidian stage containing framing SVG doodles + centered logo & liquid glass cards */}
      <div className="cf-doodle-canvas relative flex w-full flex-1 flex-col items-center justify-center px-4 pt-10 pb-24 sm:px-6 sm:pt-12 sm:pb-28 lg:py-0">
        {/* ══ LEFT CLUSTER: BRANDS (8 hand-drawn inline SVGs) ══ */}
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={22}
          depthY={18}
          floatDuration={5.8}
          floatDelay={0.2}
          floatY={8}
          floatRotate={2}
          reduced={reduced}
          className="left-[3.5%] top-[7%] z-0 hidden w-[64px] md:block lg:left-[4%] lg:top-[8%] lg:w-[76px]"
        >
          <LightbulbDoodle reduced={reduced} className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={13}
          depthY={12}
          floatDuration={6.4}
          floatDelay={1.1}
          floatY={6}
          floatRotate={1.5}
          reduced={reduced}
          className="left-[14.5%] top-[19%] z-0 hidden w-[68px] xl:block"
        >
          <DartboardDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={18}
          depthY={15}
          floatDuration={5.2}
          floatDelay={0.6}
          floatY={7}
          floatRotate={2.2}
          reduced={reduced}
          className="left-[2%] top-[33%] z-0 hidden w-[78px] lg:left-[3%] lg:top-[32%] lg:block"
        >
          <MegaphoneDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={15}
          depthY={11}
          floatDuration={4.6}
          floatDelay={0.9}
          floatY={5}
          floatRotate={1.2}
          reduced={reduced}
          className="left-[16%] top-[44%] z-0 hidden w-[66px] xl:block"
        >
          <CoffeeCupDoodle reduced={reduced} className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={20}
          depthY={14}
          floatDuration={6.1}
          floatDelay={1.4}
          floatY={7}
          floatRotate={1.3}
          reduced={reduced}
          className="left-[3%] top-[57%] z-0 hidden w-[82px] lg:left-[3.5%] lg:top-[56%] lg:block"
        >
          <LaptopChartDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={11}
          depthY={9}
          floatDuration={5.5}
          floatDelay={0.4}
          floatY={6}
          floatRotate={1.4}
          reduced={reduced}
          className="bottom-[13%] left-[14.5%] z-0 hidden w-[82px] lg:block"
        >
          <HandshakeDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={16}
          depthY={12}
          floatDuration={4.9}
          floatDelay={1.7}
          floatY={6}
          floatRotate={1.8}
          reduced={reduced}
          className="bottom-[14%] left-[2.5%] z-0 hidden w-[58px] md:block lg:bottom-[15%] lg:w-[68px]"
        >
          <BriefcaseDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={10}
          depthY={8}
          floatDuration={6.7}
          floatDelay={0.3}
          floatY={5}
          floatRotate={1.1}
          reduced={reduced}
          className="bottom-[13%] left-[25%] z-0 hidden w-[84px] xl:block"
        >
          <SponsorSignpostDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        {/* ══ RIGHT CLUSTER: COLLEGE CLUBS (8 hand-drawn inline SVGs) ══ */}
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={20}
          depthY={16}
          floatDuration={6.2}
          floatDelay={0.5}
          floatY={6}
          floatRotate={1}
          reduced={reduced}
          className="right-[3%] top-[6.5%] z-0 hidden w-[72px] md:block lg:right-[3.5%] lg:top-[7%] lg:w-[86px]"
        >
          <CampusClockTowerDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={14}
          depthY={11}
          floatDuration={5.4}
          floatDelay={1.2}
          floatY={7}
          floatRotate={1.7}
          reduced={reduced}
          className="right-[14.5%] top-[19%] z-0 hidden w-[74px] xl:block"
        >
          <GraduationCapDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={17}
          depthY={14}
          floatDuration={5.7}
          floatDelay={0.8}
          floatY={6}
          floatRotate={1.2}
          reduced={reduced}
          className="right-[2.5%] top-[33%] z-0 hidden w-[88px] lg:right-[3%] lg:top-[32%] lg:block"
        >
          <CollabStudentsDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={24}
          depthY={18}
          floatDuration={4.4}
          floatDelay={0.1}
          floatY={8}
          floatRotate={2}
          reduced={reduced}
          className="right-[15.5%] top-[44%] z-0 hidden w-[64px] xl:block"
        >
          <MusicNotesDoodle reduced={reduced} className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={13}
          depthY={10}
          floatDuration={6.5}
          floatDelay={1.5}
          floatY={6}
          floatRotate={1.1}
          reduced={reduced}
          className="right-[3%] top-[57%] z-0 hidden w-[82px] lg:right-[3.5%] lg:top-[56%] lg:block"
        >
          <EventTentDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={12}
          depthY={9}
          floatDuration={5.1}
          floatDelay={0.7}
          floatY={7}
          floatRotate={1.4}
          reduced={reduced}
          className="bottom-[13%] right-[14.5%] z-0 hidden w-[66px] lg:block"
        >
          <TrophyDoodle reduced={reduced} className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={19}
          depthY={15}
          floatDuration={6.8}
          floatDelay={1.0}
          floatY={7}
          floatRotate={2.1}
          reduced={reduced}
          className="bottom-[13.5%] right-[2.5%] z-0 hidden w-[56px] md:block lg:bottom-[14.5%] lg:w-[66px]"
        >
          <AcousticGuitarDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={11}
          depthY={8}
          floatDuration={4.8}
          floatDelay={1.9}
          floatY={5}
          floatRotate={1.5}
          reduced={reduced}
          className="bottom-[13%] right-[25%] z-0 hidden w-[68px] xl:block"
        >
          <CameraDoodle className="h-auto w-full" />
        </FloatingParallaxDoodle>

        {/* ══ Subtle Gold & Royal Blue Sparkles (including mobile corners) ══ */}
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={26}
          depthY={22}
          floatDuration={4.2}
          floatDelay={0.2}
          floatY={5}
          reduced={reduced}
          className="left-[7%] top-[6%] z-0 md:left-[22%] md:top-[12%]"
        >
          <SparkleDoodle reduced={reduced} size={14} delay={0.3} />
        </FloatingParallaxDoodle>
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={24}
          depthY={20}
          floatDuration={4.7}
          floatDelay={1.1}
          floatY={6}
          reduced={reduced}
          className="right-[8%] top-[8%] z-0 md:right-[23%] md:top-[13%]"
        >
          <SparkleDoodle reduced={reduced} color={ROYAL_BLUE} size={13} delay={1.2} />
        </FloatingParallaxDoodle>
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={18}
          depthY={14}
          floatDuration={5.0}
          floatDelay={0.8}
          floatY={5}
          reduced={reduced}
          className="bottom-[22%] left-[21%] z-0 hidden lg:block"
        >
          <SparkleDoodle reduced={reduced} color={ROYAL_BLUE} size={11} delay={1.8} />
        </FloatingParallaxDoodle>
        <FloatingParallaxDoodle
          springX={springX}
          springY={springY}
          depthX={18}
          depthY={14}
          floatDuration={4.5}
          floatDelay={1.5}
          floatY={5}
          reduced={reduced}
          className="bottom-[24%] right-[21%] z-0 hidden lg:block"
        >
          <SparkleDoodle reduced={reduced} size={12} delay={0.6} />
        </FloatingParallaxDoodle>

        {/* ══ CENTER FOREGROUND: Logo + Tagline + Heading + Liquid Glass Cards ══ */}
        <div className="relative z-10 mx-auto flex w-full max-w-[660px] flex-col items-center">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full justify-center"
          >
            {introReady ? (
              <motion.div
                layoutId="clubfolio-hero-logo"
                transition={{
                  layout: {
                    duration: reduced ? 0 : 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                className="mx-auto w-[clamp(200px,54vw,248px)] sm:w-[clamp(236px,26vw,292px)]"
              >
                <ClubfolioLogo
                  showTagline={true}
                  animateCArrow={false}
                  standaloneToggle={true}
                />
              </motion.div>
            ) : (
              <div
                aria-hidden="true"
                className="mx-auto aspect-[234/122] w-[clamp(200px,54vw,248px)] opacity-0 sm:w-[clamp(236px,26vw,292px)]"
              />
            )}
          </motion.div>

          <motion.div
            initial={
              reduced || !startedWithIntro
                ? { opacity: introReady ? 1 : 0, y: 0 }
                : { opacity: 0, y: 18 }
            }
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{
              duration: reduced ? 0.16 : 0.5,
              delay: !introReady || reduced ? 0 : startedWithIntro ? 0.48 : 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              'mt-6 flex w-full flex-col items-center sm:mt-8',
              (!introReady || isConnecting) && 'pointer-events-none',
            )}
          >
            <h1 className="text-center font-sf-display text-[clamp(1.25rem,3.1vw,1.9rem)] font-bold leading-[1.2] tracking-[-0.03em] text-[#0F172A] transition-colors duration-300 dark:text-[#F8FAFC]">
              Are you entering as a{' '}
              <span className="relative inline-block whitespace-nowrap">
                <span>Brand or a Club?</span>
                <HandDrawnUnderline reduced={reduced} />
              </span>
            </h1>

            {/* Side-by-side Apple-inspired Liquid Glass Cards */}
            <div className="mt-7 grid w-full max-w-[340px] grid-cols-1 gap-4 sm:mt-9 sm:max-w-[596px] sm:grid-cols-2 sm:gap-6">
              <LiquidGlassRoleCard
                role="brand"
                pillLabel="For Brands & Agencies"
                title="Brands"
                subtitle="Partner • Sponsor • Grow"
                icon={<Briefcase className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden="true" />}
                isActive={activeRole === 'brand'}
                disabled={isConnecting || !introReady}
                reduced={reduced}
                isDark={isDark}
                onSelect={(e) => handleSelect('brand', e)}
                onHoverChange={setHoveredRole}
              />

              <LiquidGlassRoleCard
                role="club"
                pillLabel="For Student Clubs"
                title="College Clubs"
                subtitle="Collaborate • Showcase • Grow"
                icon={<Users className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden="true" />}
                isActive={activeRole === 'club'}
                disabled={isConnecting || !introReady}
                reduced={reduced}
                isDark={isDark}
                onSelect={(e) => handleSelect('club', e)}
                onHoverChange={setHoveredRole}
              />
            </div>
          </motion.div>
        </div>

        {/* ══ BOTTOM BRIDGE: Animated dashed curve + high-fiving figures in center ══ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex w-full justify-center overflow-hidden"
        >
          <BottomBridgeDoodle
            reduced={reduced}
            className="h-[68px] w-[720px] shrink-0 sm:h-[86px] sm:w-full sm:max-w-[1440px] lg:h-[98px]"
          />
        </div>
      </div>

      {/* Full-width Liquid Glass Ticker Bar pinned flush at bottom of the hero */}
      <CapabilityTicker />
    </section>
  )
}
