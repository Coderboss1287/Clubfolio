import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { AudienceSide } from '../hooks/useAudience'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import {
  createArticulatedHandRig,
  updateArticulatedHandAnimation,
} from './three/anatomicalHandMesh'
import { Logo } from './ui/Logo'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide) => void
}

const DOT_SPACING = 4
const MIN_DOT_RADIUS = 0.3
const MAX_DOT_RADIUS = 2.1
const CONTOUR_STEP = 3

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Reads blended effective luminance (background treated as 1.0 white) and raw alpha
 * from bottom-up WebGL readRenderTargetPixels buffer at sample coords (sx, sy).
 */
function sampleWebGLPixel(
  buf: Uint8Array,
  sampleW: number,
  sampleH: number,
  sx: number,
  sy: number,
): [number, number] {
  const cx = sx < 0 ? 0 : sx >= sampleW ? sampleW - 1 : sx
  const cy = sy < 0 ? 0 : sy >= sampleH ? sampleH - 1 : sy
  const glY = sampleH - 1 - cy
  const idx = (glY * sampleW + cx) * 4
  const a = buf[idx + 3] / 255
  if (a < 0.02) return [1, 0]
  const lum =
    (buf[idx] * 0.299 + buf[idx + 1] * 0.587 + buf[idx + 2] * 0.114) / 255
  const effLum = 1 - a * (1 - lum)
  return [effLum, a]
}

/**
 * Computes 3x3 Sobel gradient magnitude combining luminance & silhouette alpha
 * so both internal skin/nail creases and bright top outer silhouettes trace crisply.
 */
function computeSobelEdge(
  buf: Uint8Array,
  sampleW: number,
  sampleH: number,
  sx: number,
  sy: number,
): number {
  const [l00, a00] = sampleWebGLPixel(buf, sampleW, sampleH, sx - 1, sy - 1)
  const [l10, a10] = sampleWebGLPixel(buf, sampleW, sampleH, sx, sy - 1)
  const [l20, a20] = sampleWebGLPixel(buf, sampleW, sampleH, sx + 1, sy - 1)
  const [l01, a01] = sampleWebGLPixel(buf, sampleW, sampleH, sx - 1, sy)
  const [l21, a21] = sampleWebGLPixel(buf, sampleW, sampleH, sx + 1, sy)
  const [l02, a02] = sampleWebGLPixel(buf, sampleW, sampleH, sx - 1, sy + 1)
  const [l12, a12] = sampleWebGLPixel(buf, sampleW, sampleH, sx, sy + 1)
  const [l22, a22] = sampleWebGLPixel(buf, sampleW, sampleH, sx + 1, sy + 1)

  const gxLum = -l00 - 2 * l01 - l02 + l20 + 2 * l21 + l22
  const gyLum = -l00 - 2 * l10 - l20 + l02 + 2 * l12 + l22
  const lumEdge = Math.hypot(gxLum, gyLum) * 0.45

  const gxAlpha = -a00 - 2 * a01 - a02 + a20 + 2 * a21 + a22
  const gyAlpha = -a00 - 2 * a10 - a20 + a02 + 2 * a12 + a22
  const alphaEdge = Math.hypot(gxAlpha, gyAlpha) * 0.34

  return Math.max(lumEdge, alphaEdge)
}

export function HalftoneHandsHero({ onSelectRole }: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef<AudienceSide | null>(null)

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Choose your side on ClubFolio: connect brands with college clubs and student communities.',
    themeColor: '#FAF9F6',
  })

  useEffect(() => {
    hoveredRef.current = hoveredRole
  }, [hoveredRole])

  useEffect(() => {
    const displayCanvas = canvasRef.current
    if (!displayCanvas) return
    const ctx2d = displayCanvas.getContext('2d')
    if (!ctx2d) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      ctx2d.clearRect(0, 0, displayCanvas.width, displayCanvas.height)
      return
    }

    renderer.setPixelRatio(1)
    renderer.setClearColor(0xffffff, 0)
    renderer.toneMapping = THREE.NoToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(26, 3, 0.1, 50)

    // Sculptural matte plaster material so key-lit top planes hit clean white and shadows shade rich mid-to-dark grey
    const handMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
    })

    // High-contrast top-front key light for sculptural skin highlights + real palm/finger cast shadows
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
    keyLight.position.set(-0.6, 4.9, 4.6)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.near = 0.5
    keyLight.shadow.camera.far = 18
    keyLight.shadow.camera.left = -5.6
    keyLight.shadow.camera.right = 5.6
    keyLight.shadow.camera.top = 3.5
    keyLight.shadow.camera.bottom = -3.5
    keyLight.shadow.bias = -0.0008
    keyLight.shadow.normalBias = 0.025
    scene.add(keyLight)

    // Soft rim light to pick out dorsal knuckles, fingernail edges, and cuff folds
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9)
    rimLight.position.set(1.2, 2.8, -3.6)
    scene.add(rimLight)

    // Subtle cool-neutral bounce so deep undersides read velvety halftone charcoal rather than flat black
    const hemiLight = new THREE.HemisphereLight(0xf6f6f6, 0x1e1e1e, 0.45)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.14)
    scene.add(hemiLight, ambientLight)

    // Create 3D articulated Left ("Brands") and Right ("Clubs") human hands
    const leftRig = createArticulatedHandRig('left', handMaterial)
    const rightRig = createArticulatedHandRig('right', handMaterial)

    // Wrapper roll groups inside aim groups so wrists angle cleanly in screen space before forearm axial roll
    const leftAimGroup = new THREE.Group()
    const leftRollGroup = new THREE.Group()
    leftRollGroup.rotation.y = (-108 * Math.PI) / 180
    leftRollGroup.add(leftRig.root)
    leftAimGroup.add(leftRollGroup)
    leftAimGroup.rotation.z = (-115 * Math.PI) / 180 // ~25 deg downward-right
    scene.add(leftAimGroup)

    const rightAimGroup = new THREE.Group()
    const rightRollGroup = new THREE.Group()
    rightRollGroup.rotation.y = (54 * Math.PI) / 180
    rightRollGroup.add(rightRig.root)
    rightAimGroup.add(rightRollGroup)
    rightAimGroup.rotation.z = (72 * Math.PI) / 180 // ~18 deg upward-left (CCW from +Y: 90 - 18)
    scene.add(rightAimGroup)

    let renderTarget: THREE.WebGLRenderTarget | null = null
    let pixelBuffer = new Uint8Array(0)
    let sampleW = 0
    let sampleH = 0

    let animId = 0
    let leftHoverVal = 0
    let rightHoverVal = 0
    const startTime = performance.now()

    const renderFrame = (now: number) => {
      const rect = displayCanvas.getBoundingClientRect()
      const cssW = Math.max(320, Math.round(rect.width))
      const cssH = Math.max(220, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const displayW = Math.round(cssW * dpr)
      const displayH = Math.round(cssH * dpr)
      if (displayCanvas.width !== displayW || displayCanvas.height !== displayH) {
        displayCanvas.width = displayW
        displayCanvas.height = displayH
      }

      // Compute offscreen WebGL sampling resolution (~0.5x on desktop/tablet, 1x on compact mobile)
      const sampleScale = cssW < 560 ? 1 : 0.5
      const nextSampleW = Math.max(240, Math.round(cssW * sampleScale))
      const nextSampleH = Math.max(140, Math.round(cssH * sampleScale))

      if (nextSampleW !== sampleW || nextSampleH !== sampleH || !renderTarget) {
        sampleW = nextSampleW
        sampleH = nextSampleH
        renderTarget?.dispose()
        renderTarget = new THREE.WebGLRenderTarget(sampleW, sampleH, {
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          format: THREE.RGBAFormat,
          type: THREE.UnsignedByteType,
          depthBuffer: true,
        })
        pixelBuffer = new Uint8Array(sampleW * sampleH * 4)
        renderer.setSize(sampleW, sampleH, false)
      }

      // Update adaptive camera framing so both arms/hands always fit cleanly across 375..1536 widths
      const aspect = cssW / cssH
      camera.aspect = aspect
      const neededHeight = Math.max(3.6, 7.65 / aspect)
      camera.position.set(
        0,
        0,
        (neededHeight * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)),
      )
      camera.updateProjectionMatrix()

      const currentHover = hoveredRef.current
      const targetLeft = currentHover === 'brand' ? 1 : 0
      const targetRight = currentHover === 'club' ? 1 : 0
      leftHoverVal += (targetLeft - leftHoverVal) * 0.12
      rightHoverVal += (targetRight - rightHoverVal) * 0.12

      const t = reduced ? 0 : (now - startTime) * 0.001

      // Autonomous continuous reaching drift + subtle wrist tilt + articulated finger-joint motion
      const leftDriftX = Math.sin(t * 0.85) * 0.08 + leftHoverVal * 0.17
      const leftDriftY =
        Math.sin(t * 0.72 + 0.4) * 0.045 - leftHoverVal * 0.045
      leftAimGroup.position.set(-1.9 + leftDriftX, 0.58 + leftDriftY, 0)
      leftAimGroup.rotation.z =
        (-115 * Math.PI) / 180 + (reduced ? 0 : Math.sin(t * 0.64) * 0.025)
      leftRig.wristPivot.rotation.x = reduced ? 0 : Math.sin(t * 0.9) * 0.035
      updateArticulatedHandAnimation(leftRig, t, leftHoverVal, reduced)

      const rightDriftX = -Math.sin(t * 0.85 + 1.35) * 0.08 - rightHoverVal * 0.17
      const rightDriftY =
        Math.sin(t * 0.72 + 1.95) * 0.045 + rightHoverVal * 0.04
      rightAimGroup.position.set(1.92 + rightDriftX, -0.44 + rightDriftY, 0)
      rightAimGroup.rotation.z =
        (72 * Math.PI) / 180 + (reduced ? 0 : Math.sin(t * 0.64 + 1.1) * 0.025)
      rightRig.wristPivot.rotation.x = reduced
        ? 0
        : Math.sin(t * 0.9 + 1.1) * 0.035
      updateArticulatedHandAnimation(rightRig, t, rightHoverVal, reduced)

      // Render 3D sculptural scene into offscreen WebGLRenderTarget and read luminance/alpha buffer
      renderer.setRenderTarget(renderTarget)
      renderer.clear()
      renderer.render(scene, camera)
      renderer.readRenderTargetPixels(
        renderTarget,
        0,
        0,
        sampleW,
        sampleH,
        pixelBuffer,
      )

      // Rasterize 4px halftone dot-matrix + Sobel micro-dot contour onto crisp DPR 2D canvas
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const gridStep = DOT_SPACING
      const rowStep = gridStep * 0.88
      const edgeZone = cssW * 0.165
      const minXFade = cssW * 0.025
      const maxXFade = cssW * 0.975
      const leftAlpha = currentHover === 'club' ? 0.6 : 0.93 + leftHoverVal * 0.07
      const rightAlpha = currentHover === 'brand' ? 0.6 : 0.93 + rightHoverVal * 0.07
      const splitX = cssW * 0.5

      const drawSideHalftoneAndContour = (
        side: 'left' | 'right',
        sideAlpha: number,
        hoverFactor: number,
      ) => {
        ctx2d.fillStyle = `rgba(17, 17, 17, ${sideAlpha.toFixed(3)})`
        ctx2d.beginPath()

        const startX = side === 'left' ? gridStep * 0.5 : splitX
        const endX = side === 'left' ? splitX : cssW - 1

        // 1. Halftone shading dots on 4px staggered matrix (dark shadows = large dots up to 2.1px)
        let rowIndex = 0
        for (let cssY = gridStep * 0.5; cssY < cssH - 1; cssY += rowStep) {
          const sy = Math.round((cssY / cssH) * (sampleH - 1))
          const stagger = (rowIndex % 2) * (gridStep * 0.5)
          const rowStart =
            side === 'left'
              ? gridStep * 0.5 + stagger
              : Math.ceil((splitX - stagger) / gridStep) * gridStep + stagger

          for (let cssX = Math.max(startX, rowStart); cssX < endX; cssX += gridStep) {
            const sx = Math.round((cssX / cssW) * (sampleW - 1))
            const [effLum, alpha] = sampleWebGLPixel(
              pixelBuffer,
              sampleW,
              sampleH,
              sx,
              sy,
            )
            if (alpha < 0.08 || effLum >= 0.91) continue

            const fadeLeft = smoothstep(minXFade, edgeZone, cssX)
            const fadeRight = smoothstep(maxXFade, cssW - edgeZone, cssX)
            const fadeVert =
              smoothstep(0, 14, cssY) * smoothstep(cssH, cssH - 14, cssY)
            const edgeFade = fadeLeft * fadeRight * fadeVert
            if (edgeFade <= 0.03) continue

            const darkness = clamp((0.91 - effLum) / 0.91, 0, 1)
            const shimmer = reduced
              ? 1
              : 0.94 + 0.08 * Math.sin(t * 2.1 - (cssX * 0.02 + cssY * 0.015))
            const radius =
              (MIN_DOT_RADIUS +
                Math.pow(darkness, 0.84) * (MAX_DOT_RADIUS - MIN_DOT_RADIUS)) *
              (1 + hoverFactor * 0.08) *
              shimmer *
              edgeFade

            if (radius >= 0.28) {
              ctx2d.moveTo(cssX + radius, cssY)
              ctx2d.arc(cssX, cssY, radius, 0, Math.PI * 2)
            }
          }
          rowIndex++
        }

        // 2. Fine stippled Sobel edge contour micro-dots around sunlit fingers, knuckles, and nails
        const contourStartX = side === 'left' ? 2 : Math.ceil(splitX / CONTOUR_STEP) * CONTOUR_STEP
        for (let cssY = 2; cssY < cssH - 2; cssY += CONTOUR_STEP) {
          const sy = Math.round((cssY / cssH) * (sampleH - 1))
          for (let cssX = contourStartX; cssX < endX; cssX += CONTOUR_STEP) {
            const sx = Math.round((cssX / cssW) * (sampleW - 1))
            const edge = computeSobelEdge(pixelBuffer, sampleW, sampleH, sx, sy)
            if (edge < 0.24) continue

            const fadeLeft = smoothstep(minXFade, edgeZone, cssX)
            const fadeRight = smoothstep(maxXFade, cssW - edgeZone, cssX)
            const fadeVert =
              smoothstep(0, 14, cssY) * smoothstep(cssH, cssH - 14, cssY)
            const edgeFade = fadeLeft * fadeRight * fadeVert
            if (edgeFade <= 0.06) continue

            const microRadius =
              (0.42 + clamp(edge - 0.24, 0, 0.76) * 0.45) * edgeFade
            if (microRadius >= 0.3) {
              ctx2d.moveTo(cssX + microRadius, cssY)
              ctx2d.arc(cssX, cssY, microRadius, 0, Math.PI * 2)
            }
          }
        }

        ctx2d.fill()
      }

      drawSideHalftoneAndContour('left', leftAlpha, leftHoverVal)
      drawSideHalftoneAndContour('right', rightAlpha, rightHoverVal)

      if (!reduced) {
        animId = window.requestAnimationFrame(renderFrame)
      }
    }

    animId = window.requestAnimationFrame(renderFrame)

    const onResize = () => {
      if (reduced) {
        window.requestAnimationFrame(renderFrame)
      }
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      renderTarget?.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
        }
      })
      handMaterial.dispose()
      renderer.dispose()
    }
  }, [reduced])

  const isBrandHovered = hoveredRole === 'brand'
  const isClubHovered = hoveredRole === 'club'

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-[#FAF9F6] text-[#111111]">
      {/* Minimal Editorial Top Header */}
      <header className="px-5 py-5 sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="light" size="sm" />
          <span className="cf-mono-label whitespace-nowrap text-[10px] tracking-[0.14em] text-[#4A4E62] sm:text-[11px] sm:tracking-[0.18em]">
            Where Brands Meet Campus.
          </span>
        </div>
      </header>

      {/* Main Editorial Centerpiece */}
      <main className="flex flex-1 flex-col justify-center py-3 sm:py-6">
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl px-5 text-center sm:px-8"
        >
          <p className="cf-mono-label text-[11px] text-[#4A4E62]">
            CAMPUS PARTNERSHIP NETWORK
          </p>

          <h1
            className="mt-2.5 font-serif font-normal uppercase tracking-[-0.025em] text-[#111111]"
            style={{
              fontSize: 'clamp(3.35rem, 8.8vw, 7.25rem)',
              lineHeight: 0.94,
            }}
          >
            CLUBFOLIO
          </h1>

          <p className="mt-3 font-serif text-2xl italic tracking-[-0.01em] text-[#111111] sm:text-3xl md:text-[34px]">
            Make the connection stronger.
          </p>
        </motion.div>

        {/* 3D Articulated Halftone Dot-Matrix Canvas Stage */}
        <section
          aria-label="Choose Brands or Clubs"
          className="relative mx-auto mt-3 w-full max-w-[1440px] sm:mt-5"
        >
          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[240px] w-full sm:h-[330px] md:h-[380px] lg:h-[420px]"
            />

            {/* Direct interactive hit zones over Left (Brands) & Right (Clubs) hands */}
            <div className="absolute inset-0 grid grid-cols-2">
              <button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Explore as Brands"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
              />
              <button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                aria-label="Explore as Clubs"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#7565F5] focus-visible:outline-offset-[-4px]"
              />
            </div>
          </div>

          {/* Minimal Editorial Pill Controls beneath Left (Brands) & Right (Clubs) Hands */}
          <div className="mx-auto mt-3 grid max-w-4xl grid-cols-2 gap-4 px-5 sm:mt-4 sm:gap-10 sm:px-8">
            <div className="flex justify-center sm:justify-end sm:pr-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('brand')}
                onMouseEnter={() => setHoveredRole('brand')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('brand')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isBrandHovered
                    ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] shadow-[0_8px_24px_rgba(17,17,17,0.16)]'
                    : 'border-[rgba(17,17,17,0.22)] bg-[#FAF9F6] text-[#111111] hover:border-[#111111]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#F2B84B]"
                  aria-hidden="true"
                />
                <span>Brands</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isBrandHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>

            <div className="flex justify-center sm:justify-start sm:pl-8">
              <motion.button
                type="button"
                onClick={() => onSelectRole('club')}
                onMouseEnter={() => setHoveredRole('club')}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => setHoveredRole('club')}
                onBlur={() => setHoveredRole(null)}
                whileHover={reduced ? undefined : { y: -2 }}
                whileTap={reduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-6 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer sm:px-7 sm:text-[15px]',
                  isClubHovered
                    ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] shadow-[0_8px_24px_rgba(17,17,17,0.16)]'
                    : 'border-[rgba(17,17,17,0.22)] bg-[#FAF9F6] text-[#111111] hover:border-[#111111]',
                )}
              >
                <span
                  className="h-2 w-2 rounded-full bg-[#E8553D]"
                  aria-hidden="true"
                />
                <span>Clubs</span>
                <ArrowRight
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isClubHovered && 'translate-x-0.5',
                  )}
                  aria-hidden="true"
                />
              </motion.button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[rgba(17,17,17,0.08)] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center text-xs text-[#4A4E62] sm:flex-row">
          <p>Select Brands or Clubs to open the interactive showcase.</p>
          <p className="cf-mono-label text-[10px] text-[#4A4E62]">
            Where Brands Meet Campus
          </p>
        </div>
      </footer>
    </div>
  )
}
