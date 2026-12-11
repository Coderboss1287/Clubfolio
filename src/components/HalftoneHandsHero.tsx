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
  onSelectRole: (role: AudienceSide, campusId?: string) => void
}

const CAMPUS_PILLS = [
  { id: 'sies-gst', label: 'SIES GST', committees: 6 },
  { id: 'vjti-mumbai', label: 'VJTI Mumbai', committees: 6 },
  { id: 'nmims-mumbai', label: 'NMIMS', committees: 6 },
  { id: 'dy-patil', label: 'DY Patil', committees: 6 },
  { id: 'pillai-college', label: 'Pillai College', committees: 6 },
  { id: 'bharati-vidyapeeth', label: 'Bharati Vidyapeeth', committees: 6 },
] as const

const SPONSOR_CHIPS = [
  { id: 'red-bull', label: 'Red Bull', category: 'Energy & Campus Drops' },
  { id: 'notion', label: 'Notion', category: 'Productivity & Club Grants' },
  { id: 'spotify', label: 'Spotify', category: 'Audio & Festival Stages' },
  { id: 'github', label: 'GitHub', category: 'Hackathons & Tech' },
  { id: 'boat', label: 'boAt', category: 'Audio Gear & Cultural Fests' },
  { id: 'monster-energy', label: 'Monster', category: 'Esports & Sports Meets' },
] as const

const DOT_SPACING = 4
const MIN_DOT_RADIUS = 0.3
const MAX_DOT_RADIUS = 2.1
const CONTOUR_STEP = 3

const REACH_DURATION_MS = 550
const RIPPLE_START_MS = 530
const RIPPLE_DURATION_MS = 550
const ZOOM_START_MS = 750
const ZOOM_DURATION_MS = 400

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function easeOutCubic(x: number): number {
  const t = clamp(x, 0, 1)
  return 1 - Math.pow(1 - t, 3)
}

function easeInOutCubic(x: number): number {
  const t = clamp(x, 0, 1)
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

interface IdlePoseSnapshot {
  leftX: number
  leftY: number
  leftRotZ: number
  leftWristX: number
  rightX: number
  rightY: number
  rightRotZ: number
  rightWristX: number
  hoverL: number
  hoverR: number
}

const INITIAL_IDLE_POSE: IdlePoseSnapshot = {
  leftX: -1.9,
  leftY: 0.58,
  leftRotZ: (-115 * Math.PI) / 180,
  leftWristX: 0,
  rightX: 1.92,
  rightY: -0.44,
  rightRotZ: (72 * Math.PI) / 180,
  rightWristX: 0,
  hoverL: 0,
  hoverR: 0,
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
  const [flankHovered, setFlankHovered] = useState(false)
  const [hoveredCampusId, setHoveredCampusId] = useState<string | null>(null)
  const [hoveredSponsorId, setHoveredSponsorId] = useState<string | null>(null)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef<AudienceSide | null>(null)
  const hoverTargetRef = useRef<{ left: boolean; right: boolean; both: boolean }>({
    left: false,
    right: false,
    both: false,
  })
  const onSelectRoleRef = useRef(onSelectRole)

  const liveIdlePoseRef = useRef<IdlePoseSnapshot>({ ...INITIAL_IDLE_POSE })

  const connectRef = useRef<{
    active: boolean
    role: AudienceSide | null
    campusId: string | null
    startTime: number
    didCommit: boolean
    snap: IdlePoseSnapshot
  }>({
    active: false,
    role: null,
    campusId: null,
    startTime: 0,
    didCommit: false,
    snap: { ...INITIAL_IDLE_POSE },
  })

  useDocumentMeta({
    title: 'CLUBFOLIO — Make the connection stronger.',
    description:
      'Choose your side on ClubFolio: connect brands with college clubs and student communities.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    hoveredRef.current = hoveredRole
    hoverTargetRef.current = {
      left: flankHovered || hoveredRole === 'brand',
      right: flankHovered || hoveredRole === 'club',
      both: flankHovered,
    }
  }, [hoveredRole, flankHovered])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  const triggerConnect = (role: AudienceSide, campusId?: string) => {
    if (connectRef.current.active) return

    setConnectingRole(role)
    if (reduced) {
      onSelectRoleRef.current(role, campusId)
      return
    }

    connectRef.current = {
      active: true,
      role,
      campusId: campusId ?? null,
      startTime: performance.now(),
      didCommit: false,
      snap: { ...liveIdlePoseRef.current },
    }
  }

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

    const handMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
    })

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

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.9)
    rimLight.position.set(1.2, 2.8, -3.6)
    scene.add(rimLight)

    const hemiLight = new THREE.HemisphereLight(0xf6f6f6, 0x1e1e1e, 0.45)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.14)
    scene.add(hemiLight, ambientLight)

    const leftRig = createArticulatedHandRig('left', handMaterial)
    const rightRig = createArticulatedHandRig('right', handMaterial)

    const leftAimGroup = new THREE.Group()
    const leftRollGroup = new THREE.Group()
    leftRollGroup.rotation.y = (-108 * Math.PI) / 180
    leftRollGroup.add(leftRig.root)
    leftAimGroup.add(leftRollGroup)
    leftAimGroup.rotation.z = (-115 * Math.PI) / 180
    scene.add(leftAimGroup)

    const rightAimGroup = new THREE.Group()
    const rightRollGroup = new THREE.Group()
    rightRollGroup.rotation.y = (54 * Math.PI) / 180
    rightRollGroup.add(rightRig.root)
    rightAimGroup.add(rightRollGroup)
    rightAimGroup.rotation.z = (72 * Math.PI) / 180
    scene.add(rightAimGroup)

    const tmpLeftTip = new THREE.Vector3()
    const tmpRightTip = new THREE.Vector3()
    const contactPoint = new THREE.Vector3(0, 0.04, 0.24)
    const leftContactTarget = new THREE.Vector3(-0.014, 0.04, 0.24)
    const rightContactTarget = new THREE.Vector3(0.014, 0.04, 0.24)
    const contactProjected = new THREE.Vector3()

    let renderTarget: THREE.WebGLRenderTarget | null = null
    let pixelBuffer = new Uint8Array(0)
    let sampleW = 0
    let sampleH = 0

    let animId = 0
    let leftHoverVal = 0
    let rightHoverVal = 0
    const startTime = performance.now()
    let disposed = false

    const renderFrame = (now: number) => {
      if (disposed) return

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

      const aspect = cssW / cssH
      camera.aspect = aspect
      const neededHeight = Math.max(3.6, 7.65 / aspect)
      const baseCamZ =
        (neededHeight * 0.5) /
        Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))

      const t = reduced ? 0 : (now - startTime) * 0.001
      const currentHover = hoveredRef.current
      const hoverTarget = hoverTargetRef.current
      const targetLeftHover = hoverTarget.left ? 1 : 0
      const targetRightHover = hoverTarget.right ? 1 : 0
      leftHoverVal += (targetLeftHover - leftHoverVal) * 0.12
      rightHoverVal += (targetRightHover - rightHoverVal) * 0.12

      let rippleProgress = 0
      let pZoom = 0
      let contactCssX = cssW * 0.5
      let contactCssY = cssH * 0.48
      const activeConnect = connectRef.current

      if (activeConnect.active) {
        const elapsed = now - activeConnect.startTime
        const pReach = easeOutCubic(elapsed / REACH_DURATION_MS)
        rippleProgress =
          elapsed >= RIPPLE_START_MS
            ? clamp((elapsed - RIPPLE_START_MS) / RIPPLE_DURATION_MS, 0, 1)
            : 0
        pZoom =
          elapsed >= ZOOM_START_MS
            ? easeInOutCubic((elapsed - ZOOM_START_MS) / ZOOM_DURATION_MS)
            : 0

        if (elapsed >= ZOOM_START_MS && !activeConnect.didCommit && activeConnect.role) {
          activeConnect.didCommit = true
          onSelectRoleRef.current(
            activeConnect.role,
            activeConnect.campusId ?? undefined,
          )
        }

        const { snap } = activeConnect

        // 1. Set poised fingertip extension pose from the snap moment
        leftAimGroup.rotation.z = lerp(
          snap.leftRotZ,
          (-113 * Math.PI) / 180,
          pReach,
        )
        leftRig.wristPivot.rotation.x = lerp(snap.leftWristX, 0.02, pReach)
        updateArticulatedHandAnimation(
          leftRig,
          t,
          lerp(snap.hoverL, 1, pReach),
          reduced,
          pReach,
        )

        rightAimGroup.rotation.z = lerp(
          snap.rightRotZ,
          (71 * Math.PI) / 180,
          pReach,
        )
        rightRig.wristPivot.rotation.x = lerp(snap.rightWristX, 0.02, pReach)
        updateArticulatedHandAnimation(
          rightRig,
          t,
          lerp(snap.hoverR, 1, pReach),
          reduced,
          pReach,
        )

        // 2. Solve exact world translation so extended index tips meet cleanly tip-to-tip
        leftAimGroup.position.set(snap.leftX, snap.leftY, 0)
        rightAimGroup.position.set(snap.rightX, snap.rightY, 0)
        scene.updateMatrixWorld(true)

        leftRig.fingers.index.tipMarker.getWorldPosition(tmpLeftTip)
        rightRig.fingers.index.tipMarker.getWorldPosition(tmpRightTip)

        const leftDxToTouch = leftContactTarget.x - tmpLeftTip.x
        const leftDyToTouch = leftContactTarget.y - tmpLeftTip.y
        const leftDzToTouch = leftContactTarget.z - tmpLeftTip.z

        const rightDxToTouch = rightContactTarget.x - tmpRightTip.x
        const rightDyToTouch = rightContactTarget.y - tmpRightTip.y
        const rightDzToTouch = rightContactTarget.z - tmpRightTip.z

        leftAimGroup.position.set(
          snap.leftX + leftDxToTouch * pReach,
          snap.leftY + leftDyToTouch * pReach,
          leftDzToTouch * pReach,
        )
        rightAimGroup.position.set(
          snap.rightX + rightDxToTouch * pReach,
          snap.rightY + rightDyToTouch * pReach,
          rightDzToTouch * pReach,
        )
        scene.updateMatrixWorld(true)

        // 3. Dolly Three.js camera forward toward the contact point during 750ms - 1150ms
        const camZ = baseCamZ * (1 - 0.44 * pZoom)
        camera.position.set(0, 0.04 * pZoom, camZ)
        camera.lookAt(0, 0.04 * pZoom, 0)
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld(true)

        contactProjected.copy(contactPoint).project(camera)
        contactCssX = (contactProjected.x * 0.5 + 0.5) * cssW
        contactCssY = (-contactProjected.y * 0.5 + 0.5) * cssH
      } else {
        // Default autonomous reaching float & finger motion
        const leftDriftX = Math.sin(t * 0.85) * 0.08 + leftHoverVal * 0.22
        const leftDriftY =
          Math.sin(t * 0.72 + 0.4) * 0.045 - leftHoverVal * 0.05
        const leftRotZ =
          (-115 * Math.PI) / 180 + (reduced ? 0 : Math.sin(t * 0.64) * 0.025)
        const leftWristX = reduced ? 0 : Math.sin(t * 0.9) * 0.035

        leftAimGroup.position.set(-1.9 + leftDriftX, 0.58 + leftDriftY, 0)
        leftAimGroup.rotation.z = leftRotZ
        leftRig.wristPivot.rotation.x = leftWristX
        updateArticulatedHandAnimation(leftRig, t, leftHoverVal, reduced, 0)

        const rightDriftX =
          -Math.sin(t * 0.85 + 1.35) * 0.08 - rightHoverVal * 0.22
        const rightDriftY =
          Math.sin(t * 0.72 + 1.95) * 0.045 + rightHoverVal * 0.045
        const rightRotZ =
          (72 * Math.PI) / 180 +
          (reduced ? 0 : Math.sin(t * 0.64 + 1.1) * 0.025)
        const rightWristX = reduced ? 0 : Math.sin(t * 0.9 + 1.1) * 0.035

        rightAimGroup.position.set(1.92 + rightDriftX, -0.44 + rightDriftY, 0)
        rightAimGroup.rotation.z = rightRotZ
        rightRig.wristPivot.rotation.x = rightWristX
        updateArticulatedHandAnimation(rightRig, t, rightHoverVal, reduced, 0)

        liveIdlePoseRef.current = {
          leftX: -1.9 + leftDriftX,
          leftY: 0.58 + leftDriftY,
          leftRotZ,
          leftWristX,
          rightX: 1.92 + rightDriftX,
          rightY: -0.44 + rightDriftY,
          rightRotZ,
          rightWristX,
          hoverL: leftHoverVal,
          hoverR: rightHoverVal,
        }

        camera.position.set(0, 0, baseCamZ)
        camera.lookAt(0, 0, 0)
        camera.updateProjectionMatrix()
      }

      // Render 3D sculptural scene into offscreen WebGLRenderTarget and sample halftone grid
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

      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, cssW, cssH)

      const gridStep = DOT_SPACING
      const rowStep = gridStep * 0.88
      const edgeZone = cssW * 0.165
      const minXFade = cssW * 0.025
      const maxXFade = cssW * 0.975

      const isContactActive = activeConnect.active
      const leftAlpha =
        isContactActive || hoverTarget.both
          ? 0.96
          : currentHover === 'club'
            ? 0.58
            : 0.93 + leftHoverVal * 0.07
      const rightAlpha =
        isContactActive || hoverTarget.both
          ? 0.96
          : currentHover === 'brand'
            ? 0.58
            : 0.93 + rightHoverVal * 0.07
      const splitX = cssW * 0.5

      const maxRippleR = Math.min(cssW * 0.3, Math.max(108, cssH * 0.45))
      const waveR1 = rippleProgress * maxRippleR
      const waveR2 = Math.max(0, (rippleProgress - 0.2) * maxRippleR)
      const rippleEnv =
        rippleProgress > 0 && rippleProgress < 1
          ? Math.min(1, rippleProgress * 5.5) * (1 - rippleProgress * 0.7)
          : 0

      const drawSideHalftoneAndContour = (
        side: 'left' | 'right',
        sideAlpha: number,
        hoverFactor: number,
      ) => {
        ctx2d.fillStyle = `rgba(10, 10, 10, ${sideAlpha.toFixed(3)})`
        ctx2d.beginPath()

        const startX = side === 'left' ? gridStep * 0.5 : splitX
        const endX = side === 'left' ? splitX : cssW - 1

        // 1. Halftone shading dots on 4px staggered matrix (dark shadows = larger dots, highlights = white)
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

            const fadeLeft = smoothstep(minXFade, edgeZone, cssX)
            const fadeRight = smoothstep(maxXFade, cssW - edgeZone, cssX)
            const fadeVert =
              smoothstep(0, 14, cssY) * smoothstep(cssH, cssH - 14, cssY)
            const edgeFade = fadeLeft * fadeRight * fadeVert
            if (edgeFade <= 0.03) continue

            // Optional concentric tactile contact ink pulse passing across dots
            let rippleBoost = 0
            if (rippleEnv > 0.01) {
              const dist = Math.hypot(cssX - contactCssX, cssY - contactCssY)
              const ring1 = Math.exp(-Math.pow((dist - waveR1) / 14, 2))
              const ring2 =
                waveR2 > 4 ? Math.exp(-Math.pow((dist - waveR2) / 11, 2)) * 0.7 : 0
              rippleBoost = Math.max(ring1, ring2) * rippleEnv
            }

            if (alpha < 0.08 || effLum >= 0.91) {
              // On open canvas paper/lit area, emit crisp concentric ripple micro-dots during tactile contact pulse
              if (rippleBoost > 0.08) {
                const rippleRadius =
                  clamp(0.35 + rippleBoost * 1.48, 0.3, 1.9) * edgeFade
                if (rippleRadius >= 0.3) {
                  ctx2d.moveTo(cssX + rippleRadius, cssY)
                  ctx2d.arc(cssX, cssY, rippleRadius, 0, Math.PI * 2)
                }
              }
              continue
            }

            const darkness = clamp((0.91 - effLum) / 0.91, 0, 1)
            const shimmer = reduced
              ? 1
              : 0.94 + 0.08 * Math.sin(t * 2.1 - (cssX * 0.02 + cssY * 0.015))
            const radius =
              ((MIN_DOT_RADIUS +
                Math.pow(darkness, 0.84) * (MAX_DOT_RADIUS - MIN_DOT_RADIUS)) *
                (1 + hoverFactor * 0.08) *
                shimmer +
                rippleBoost * 0.45) *
              edgeFade

            if (radius >= 0.28) {
              ctx2d.moveTo(cssX + radius, cssY)
              ctx2d.arc(cssX, cssY, radius, 0, Math.PI * 2)
            }
          }
          rowIndex++
        }

        // 2. Fine stippled Sobel edge contour micro-dots around sunlit fingers, knuckles, and nails
        const contourStartX =
          side === 'left' ? 2 : Math.ceil(splitX / CONTOUR_STEP) * CONTOUR_STEP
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

      drawSideHalftoneAndContour('left', leftAlpha, isContactActive ? 1 : leftHoverVal)
      drawSideHalftoneAndContour('right', rightAlpha, isContactActive ? 1 : rightHoverVal)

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
      disposed = true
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

  const isConnecting = connectingRole !== null
  const isBrandHovered = !isConnecting && hoveredRole === 'brand'
  const isClubHovered = !isConnecting && hoveredRole === 'club'
  const hoveredCampus = CAMPUS_PILLS.find((c) => c.id === hoveredCampusId)
  const hoveredSponsor = SPONSOR_CHIPS.find((s) => s.id === hoveredSponsorId)

  return (
    <div className="relative flex h-dvh max-h-dvh flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#000000]">
      {/* Minimal Editorial Top Header */}
      <motion.header
        animate={{ opacity: isConnecting ? 0 : 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'shrink-0 px-5 py-3.5 sm:px-8 sm:py-4',
          isConnecting && 'pointer-events-none',
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Logo variant="black" size="sm" />
          <span className="cf-mono-label whitespace-nowrap text-[10px] font-medium tracking-[0.14em] text-[#000000] sm:text-[11px] sm:tracking-[0.18em]">
            Where Brands Meet Campus.
          </span>
        </div>
      </motion.header>

      {/* Main Editorial Centerpiece */}
      <main className="flex min-h-0 flex-1 flex-col justify-center py-1 sm:py-2">
        <motion.div
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : -10 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'mx-auto w-full max-w-4xl px-5 text-center sm:px-8',
            isConnecting && 'pointer-events-none',
          )}
        >
          {/* Upper Solid White Mask Layer so tagline slides cleanly down from behind CLUBFOLIO */}
          <div className="relative z-20 bg-[#FFFFFF] pb-0.5">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#0047FF] md:text-base">
              CAMPUS PARTNERSHIP NETWORK
            </p>

            <h1
              className="mt-1.5 font-sf-display font-extrabold uppercase tracking-[-0.03em] text-[#000000]"
              style={{
                fontSize: 'clamp(2.85rem, 6.8vw, 5.25rem)',
                lineHeight: 0.96,
              }}
            >
              CLUBFOLIO
            </h1>
          </div>

          <motion.p
            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: '-110%' }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.7,
              delay: reduced ? 0 : 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 mt-1.5 font-sf-rounded text-lg font-semibold tracking-[-0.015em] text-[#000000] sm:mt-2 sm:text-xl md:text-2xl"
          >
            Make the connection stronger.
          </motion.p>
        </motion.div>

        {/* 3D Articulated Halftone Dot-Matrix Canvas Stage with Interactive Desktop Flanks */}
        <section
          aria-label="Choose Brand or Club"
          className="relative mx-auto mt-1.5 w-full max-w-[1440px] sm:mt-2"
        >
          {/* Left Flank: Campus Network Interactive Card */}
          <motion.aside
            aria-label="Active partner campuses"
            animate={{ opacity: isConnecting ? 0 : 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              if (!isConnecting) setFlankHovered(true)
            }}
            onMouseLeave={() => {
              setFlankHovered(false)
              setHoveredCampusId(null)
            }}
            className={cn(
              'hidden lg:flex absolute left-8 xl:left-14 top-1/2 -translate-y-1/2 z-20 w-[236px] xl:w-[260px] flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-[#000000]',
              isConnecting && 'pointer-events-none',
            )}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="font-sf-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#000000] tabular-nums">
                ACTIVE CAMPUSES · 06
              </span>
              <span
                className="h-2 w-2 rounded-full bg-[#0047FF]"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CAMPUS_PILLS.map((campus) => {
                const active = hoveredCampusId === campus.id
                return (
                  <button
                    key={campus.id}
                    type="button"
                    disabled={isConnecting}
                    onClick={() => triggerConnect('brand', campus.id)}
                    onMouseEnter={() => setHoveredCampusId(campus.id)}
                    onMouseLeave={() => setHoveredCampusId(null)}
                    onFocus={() => {
                      setFlankHovered(true)
                      setHoveredCampusId(campus.id)
                    }}
                    onBlur={() => {
                      setFlankHovered(false)
                      setHoveredCampusId(null)
                    }}
                    className={cn(
                      'cursor-pointer rounded-md border px-2.5 py-1 text-left font-sf-text text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0047FF] disabled:cursor-default',
                      active
                        ? 'border-[#000000] bg-[#000000] text-[#FFFFFF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#000000] hover:border-[#000000]',
                    )}
                  >
                    {campus.label}
                  </button>
                )
              })}
            </div>

            <p className="border-t border-[#E2E8F0] pt-2.5 font-sf-text text-[11px] text-[#475569] tabular-nums">
              {hoveredCampus ? (
                <span>
                  <strong className="font-semibold text-[#000000]">
                    {hoveredCampus.label}
                  </strong>{' '}
                  · {hoveredCampus.committees} Committees
                </span>
              ) : (
                'Click any campus · 6 Committees'
              )}
            </p>
          </motion.aside>

          {/* Right Flank: Partner Brands Interactive Card */}
          <motion.aside
            aria-label="Live brand sponsors"
            animate={{ opacity: isConnecting ? 0 : 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => {
              if (!isConnecting) setFlankHovered(true)
            }}
            onMouseLeave={() => {
              setFlankHovered(false)
              setHoveredSponsorId(null)
            }}
            className={cn(
              'hidden lg:flex absolute right-8 xl:right-14 top-1/2 -translate-y-1/2 z-20 w-[236px] xl:w-[260px] flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-[#000000]',
              isConnecting && 'pointer-events-none',
            )}
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="font-sf-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#000000] tabular-nums">
                BRAND SPONSORS · LIVE
              </span>
              <span
                className="h-2 w-2 rounded-full bg-[#0047FF]"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SPONSOR_CHIPS.map((sponsor) => {
                const active = hoveredSponsorId === sponsor.id
                return (
                  <button
                    key={sponsor.id}
                    type="button"
                    disabled={isConnecting}
                    onClick={() => triggerConnect('club')}
                    onMouseEnter={() => setHoveredSponsorId(sponsor.id)}
                    onMouseLeave={() => setHoveredSponsorId(null)}
                    onFocus={() => {
                      setFlankHovered(true)
                      setHoveredSponsorId(sponsor.id)
                    }}
                    onBlur={() => {
                      setFlankHovered(false)
                      setHoveredSponsorId(null)
                    }}
                    className={cn(
                      'cursor-pointer rounded-md border px-2.5 py-1 text-left font-sf-text text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0047FF] disabled:cursor-default',
                      active
                        ? 'border-[#000000] bg-[#000000] text-[#FFFFFF]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#000000] hover:border-[#000000]',
                    )}
                  >
                    {sponsor.label}
                  </button>
                )
              })}
            </div>

            <p className="border-t border-[#E2E8F0] pt-2.5 font-sf-text text-[11px] text-[#475569] tabular-nums">
              {hoveredSponsor ? (
                <span>
                  <strong className="font-semibold text-[#000000]">
                    {hoveredSponsor.label}
                  </strong>{' '}
                  · {hoveredSponsor.category}
                </span>
              ) : (
                '36+ Campus Committees · Direct Deals'
              )}
            </p>
          </motion.aside>

          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[175px] w-full sm:h-[220px] md:h-[245px] lg:h-[265px] xl:h-[300px]"
            />

            {/* Direct interactive hit zones over Left (Brand) & Right (Club) hands */}
            <div
              className={cn(
                'absolute inset-0 grid grid-cols-2',
                isConnecting && 'pointer-events-none',
              )}
            >
              <button
                type="button"
                disabled={isConnecting}
                onClick={() => triggerConnect('brand')}
                onMouseEnter={() => {
                  if (!isConnecting) setHoveredRole('brand')
                }}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => {
                  if (!isConnecting) setHoveredRole('brand')
                }}
                onBlur={() => setHoveredRole(null)}
                aria-label="Enter as a Brand"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-[-4px] disabled:cursor-default"
              />
              <button
                type="button"
                disabled={isConnecting}
                onClick={() => triggerConnect('club')}
                onMouseEnter={() => {
                  if (!isConnecting) setHoveredRole('club')
                }}
                onMouseLeave={() => setHoveredRole(null)}
                onFocus={() => {
                  if (!isConnecting) setHoveredRole('club')
                }}
                onBlur={() => setHoveredRole(null)}
                aria-label="Enter as a Club"
                className="h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-[-4px] disabled:cursor-default"
              />
            </div>
          </div>

          {/* Role Prompt + Solid Black Controls shifted upward into single viewport */}
          <motion.div
            animate={
              isConnecting
                ? { opacity: 0, y: reduced ? 0 : 10 }
                : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'mx-auto mt-1.5 max-w-4xl px-5 sm:mt-2 sm:px-8',
              isConnecting && 'pointer-events-none',
            )}
          >
            <p className="mb-2.5 text-center text-sm font-medium tracking-[-0.01em] text-[#000000] sm:mb-3 sm:text-base">
              Are you entering as a Brand or a Club?
            </p>

            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              <div className="flex justify-center sm:justify-end sm:pr-4">
                <motion.button
                  type="button"
                  disabled={isConnecting}
                  onClick={() => triggerConnect('brand')}
                  onMouseEnter={() => {
                    if (!isConnecting) setHoveredRole('brand')
                  }}
                  onMouseLeave={() => setHoveredRole(null)}
                  onFocus={() => {
                    if (!isConnecting) setHoveredRole('brand')
                  }}
                  onBlur={() => setHoveredRole(null)}
                  whileHover={reduced || isConnecting ? undefined : { y: -2 }}
                  whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'group inline-flex min-h-[50px] items-center gap-3 rounded-lg border border-[#000000] px-7 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 cursor-pointer sm:min-h-[54px] sm:px-10 sm:py-3.5 sm:text-lg disabled:cursor-default',
                    isBrandHovered
                      ? 'bg-[#1A1A1A] text-[#FFFFFF] ring-2 ring-[#0047FF]/35'
                      : 'bg-[#000000] text-[#FFFFFF] hover:bg-[#1A1A1A]',
                  )}
                >
                  <span>Brand</span>
                  <ArrowRight
                    className={cn(
                      'h-5 w-5 transition-transform duration-200',
                      isBrandHovered && 'translate-x-1',
                    )}
                    aria-hidden="true"
                  />
                </motion.button>
              </div>

              <div className="flex justify-center sm:justify-start sm:pl-4">
                <motion.button
                  type="button"
                  disabled={isConnecting}
                  onClick={() => triggerConnect('club')}
                  onMouseEnter={() => {
                    if (!isConnecting) setHoveredRole('club')
                  }}
                  onMouseLeave={() => setHoveredRole(null)}
                  onFocus={() => {
                    if (!isConnecting) setHoveredRole('club')
                  }}
                  onBlur={() => setHoveredRole(null)}
                  whileHover={reduced || isConnecting ? undefined : { y: -2 }}
                  whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'group inline-flex min-h-[50px] items-center gap-3 rounded-lg border border-[#000000] px-7 py-3 font-sf-rounded text-base font-bold transition-colors duration-200 cursor-pointer sm:min-h-[54px] sm:px-10 sm:py-3.5 sm:text-lg disabled:cursor-default',
                    isClubHovered
                      ? 'bg-[#1A1A1A] text-[#FFFFFF] ring-2 ring-[#0047FF]/35'
                      : 'bg-[#000000] text-[#FFFFFF] hover:bg-[#1A1A1A]',
                  )}
                >
                  <span>Club</span>
                  <ArrowRight
                    className={cn(
                      'h-5 w-5 transition-transform duration-200',
                      isClubHovered && 'translate-x-1',
                    )}
                    aria-hidden="true"
                  />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <motion.footer
        animate={{ opacity: isConnecting ? 0 : 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'shrink-0 border-t border-[#E2E8F0] px-5 py-3 sm:px-8',
          isConnecting && 'pointer-events-none',
        )}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1.5 text-center text-xs text-[#000000]/75 sm:flex-row">
          <p>Select Brand or Club to open the interactive showcase.</p>
          <p className="cf-mono-label text-[10px] text-[#000000]/70">
            Where Brands Meet Campus
          </p>
        </div>
      </motion.footer>
    </div>
  )
}
