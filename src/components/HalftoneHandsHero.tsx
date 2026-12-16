import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ClubfolioLogo } from './ClubfolioLogo'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  onHoverSide?: (side: AudienceSide | null) => void
  introReady?: boolean
}

interface HalftoneDot {
  x: number
  y: number
  r: number
}

const GRID_STEP = 2.6
const ROW_STEP = GRID_STEP * 0.88
const MAX_DOT_RADIUS = 1.15
const WHITE_CUTOFF = 235

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function sampleLayerToHalftoneDots(
  img: HTMLImageElement,
  offCanvas: HTMLCanvasElement,
  offCtx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  bandTop: number,
  bandBottom: number,
  drawY: number,
  drawW: number,
  drawH: number,
  edgePadPx: number,
): HalftoneDot[] {
  const bandHeight = Math.max(1, bandBottom - bandTop)
  if (offCanvas.width !== cssW || offCanvas.height !== cssH) {
    offCanvas.width = cssW
    offCanvas.height = cssH
  }

  offCtx.fillStyle = '#FFFFFF'
  offCtx.fillRect(0, 0, cssW, cssH)
  offCtx.drawImage(
    img,
    -edgePadPx,
    drawY,
    drawW + edgePadPx * 2,
    drawH,
  )

  const imgPixels = offCtx.getImageData(0, bandTop, cssW, bandHeight).data
  const lumaBuffer = new Uint8Array(cssW * bandHeight)

  for (let i = 0; i < cssW * bandHeight; i += 1) {
    const pIdx = i * 4
    const alpha = imgPixels[pIdx + 3]
    if (alpha < 16) {
      lumaBuffer[i] = 255
      continue
    }
    const rawLuma =
      0.299 * imgPixels[pIdx] +
      0.587 * imgPixels[pIdx + 1] +
      0.114 * imgPixels[pIdx + 2]
    const normalized = clamp((rawLuma - 10) * (255 / 236), 0, 255)
    lumaBuffer[i] = Math.round(normalized)
  }

  const dots: HalftoneDot[] = []

  const firstGridY = Math.max(
    GRID_STEP * 0.5,
    Math.floor(bandTop / ROW_STEP) * ROW_STEP + GRID_STEP * 0.5,
  )
  let rowIndex = Math.round(firstGridY / ROW_STEP)

  for (let cssY = firstGridY; cssY < bandBottom; cssY += ROW_STEP) {
    const py = clamp(Math.round(cssY) - bandTop, 0, bandHeight - 1)
    const stagger = (rowIndex % 2) * (GRID_STEP * 0.5)

    for (let cssX = stagger; cssX < cssW; cssX += GRID_STEP) {
      const px = clamp(Math.round(cssX), 0, cssW - 1)
      const luma = lumaBuffer[py * cssW + px]
      if (luma > WHITE_CUTOFF) continue

      const darkness = clamp((WHITE_CUTOFF - luma) / 215, 0, 1)
      const r = Math.pow(darkness, 0.88) * MAX_DOT_RADIUS
      if (r < 0.14) continue

      dots.push({
        x: cssX,
        y: cssY,
        r,
      })
    }
    rowIndex += 1
  }

  return dots
}

export function HalftoneHandsHero({
  onSelectRole,
  onHoverSide,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const heroRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onHoverSideRef = useRef(onHoverSide)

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

  useEffect(() => {
    const heroEl = heroRef.current
    const displayCanvas = canvasRef.current
    if (!heroEl || !displayCanvas) return
    const ctx2d = displayCanvas.getContext('2d')
    if (!ctx2d) return

    const offscreenCanvas = document.createElement('canvas')
    const offscreenCtx = offscreenCanvas.getContext('2d', {
      willReadFrequently: true,
    })
    if (!offscreenCtx) return

    let leftOpenImg: HTMLImageElement | null = null
    let rightOpenImg: HTMLImageElement | null = null
    let disposed = false
    let lastDrawnKey = ''

    const renderStaticHands = () => {
      if (disposed || !leftOpenImg || !rightOpenImg) return

      const cssW = Math.max(320, Math.round(heroEl.clientWidth || window.innerWidth))
      const cssH = Math.max(540, Math.round(heroEl.clientHeight || window.innerHeight))
      const dpr = Math.max(1, window.devicePixelRatio || 1)
      const renderKey = `${cssW}x${cssH}@${dpr}`
      if (renderKey === lastDrawnKey) return
      lastDrawnKey = renderKey

      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)
      if (displayCanvas.width !== targetW || displayCanvas.height !== targetH) {
        displayCanvas.width = targetW
        displayCanvas.height = targetH
      }

      const imgAspect =
        leftOpenImg.naturalWidth > 0 && leftOpenImg.naturalHeight > 0
          ? leftOpenImg.naturalHeight / leftOpenImg.naturalWidth
          : 756 / 1344

      const drawW = cssW
      const drawH = Math.min(cssW * imgAspect, cssH * 0.78)
      const centerYTarget = cssH * 0.59
      const drawY = Math.round(centerYTarget - drawH * 0.52)

      const bandTop = Math.max(0, Math.floor(drawY))
      const bandBottom = Math.min(cssH, Math.ceil(drawY + drawH))

      const leftDots = sampleLayerToHalftoneDots(
        leftOpenImg,
        offscreenCanvas,
        offscreenCtx,
        cssW,
        cssH,
        bandTop,
        bandBottom,
        drawY,
        drawW,
        drawH,
        4,
      )
      const rightDots = sampleLayerToHalftoneDots(
        rightOpenImg,
        offscreenCanvas,
        offscreenCtx,
        cssW,
        cssH,
        bandTop,
        bandBottom,
        drawY,
        drawW,
        drawH,
        4,
      )

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)
      ctx2d.fillStyle = '#0A0A0A'

      const drawDotList = (dots: HalftoneDot[]) => {
        ctx2d.beginPath()
        for (let i = 0; i < dots.length; i += 1) {
          const dot = dots[i]
          ctx2d.moveTo(dot.x + dot.r, dot.y)
          ctx2d.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2)
        }
        ctx2d.fill()
      }

      drawDotList(leftDots)
      drawDotList(rightDots)
    }

    const loadImg = (
      fileName: string,
      assign: (el: HTMLImageElement) => void,
    ) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.src = `${import.meta.env.BASE_URL}${fileName}`
      img.onload = () => {
        const finalize = () => {
          if (disposed) return
          assign(img)
          lastDrawnKey = ''
          renderStaticHands()
        }
        if (typeof img.decode === 'function') {
          void img.decode().then(finalize, finalize)
        } else {
          finalize()
        }
      }
    }

    loadImg('hand-left-open.png', (el) => {
      leftOpenImg = el
    })
    loadImg('hand-right-open.png', (el) => {
      rightOpenImg = el
    })

    const onResize = () => {
      renderStaticHands()
    }
    window.addEventListener('resize', onResize)

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        renderStaticHands()
      })
      resizeObserver.observe(heroEl)
    }

    return () => {
      disposed = true
      window.removeEventListener('resize', onResize)
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <section
      ref={heroRef}
      aria-label="Clubfolio Role Selection"
      className="relative flex min-h-[calc(100dvh-52px)] flex-col justify-between overflow-x-clip bg-[#FFFFFF] text-[#0A0A0A]"
    >
      {/* Completely Static Halftone Hands Anchored Inside Hero Container */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        style={{ transform: 'none' }}
      />

      {/* Upper UI Layer Above Static Hands (relative z-10) */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-start pt-5 sm:pt-7 md:pt-8">
        {/* Step 1: ClubFolio Logo at Top-Center */}
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto flex w-full max-w-6xl shrink-0 justify-center px-3 text-center min-[375px]:px-4 md:px-6 lg:px-8 xl:max-w-7xl"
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
              className="mx-auto w-[156px] max-w-[58vw] sm:w-[205px] md:w-[225px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[156px] max-w-[58vw] opacity-0 sm:w-[205px] md:w-[225px]"
            />
          )}
        </motion.div>

        {/* Step 2: Role Prompt + Prominent Portal Buttons */}
        <motion.div
          initial={
            reduced || !startedWithIntro
              ? { opacity: introReady ? 1 : 0, y: 0 }
              : { opacity: 0, y: 20 }
          }
          animate={
            introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          transition={{
            duration: reduced ? 0.16 : 0.52,
            delay:
              !introReady || reduced
                ? 0
                : startedWithIntro
                  ? 0.56
                  : 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            'isolate mx-auto mt-5 w-full max-w-6xl shrink-0 px-3 min-[375px]:mt-6 min-[375px]:px-4 md:mt-8 md:px-6 lg:px-8 xl:max-w-7xl',
            !introReady && 'pointer-events-none',
          )}
        >
          <p className="mb-3 text-center font-sf-text text-sm font-semibold tracking-[-0.01em] text-[#0A0A0A] sm:mb-3.5 sm:text-base">
            Are you entering as a Brand or a Club?
          </p>

          <div className="mx-auto grid w-full max-w-md grid-cols-1 gap-4 px-4 md:max-w-xl md:grid-cols-2 md:gap-6 md:px-0">
            <button
              type="button"
              disabled={!introReady}
              onClick={() => onSelectRole('brand')}
              onMouseEnter={() => {
                if (introReady) setHoveredRole('brand')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (introReady) setHoveredRole('brand')
              }}
              onBlur={() => setHoveredRole(null)}
              className={cn(
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#0A0A0A] px-6 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
                hoveredRole === 'brand'
                  ? 'bg-[#171717] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(10,10,10,0.22)] ring-2 ring-[#1D4ED8]/35'
                  : 'bg-[#0A0A0A] text-[#FFFFFF] hover:bg-[#171717] hover:shadow-[0_10px_24px_-6px_rgba(10,10,10,0.18)]',
              )}
            >
              <span>Brand</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 shrink-0 transition-transform duration-200',
                  hoveredRole === 'brand' && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              disabled={!introReady}
              onClick={() => onSelectRole('club')}
              onMouseEnter={() => {
                if (introReady) setHoveredRole('club')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (introReady) setHoveredRole('club')
              }}
              onBlur={() => setHoveredRole(null)}
              className={cn(
                'group inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-2xl border-2 border-[#1D4ED8] px-6 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 md:min-h-[60px] md:px-10 md:py-4 disabled:cursor-default',
                hoveredRole === 'club'
                  ? 'bg-[#1E40AF] text-[#FFFFFF] shadow-[0_12px_28px_-6px_rgba(29,78,216,0.38)] ring-2 ring-[#1D4ED8]/30'
                  : 'bg-[#1D4ED8] text-[#FFFFFF] shadow-[0_10px_24px_-6px_rgba(29,78,216,0.30)] hover:bg-[#1E40AF]',
              )}
            >
              <span>Club</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 shrink-0 transition-transform duration-200',
                  hoveredRole === 'club' && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
