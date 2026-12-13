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
import { ClubfolioLogo } from './ClubfolioLogo'

export interface HalftoneHandsHeroProps {
  onSelectRole: (role: AudienceSide, campusId?: string) => void
  introReady?: boolean
}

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

const IDLE_LEFT_ROLL_Y = (-108 * Math.PI) / 180
const IDLE_RIGHT_ROLL_Y = (54 * Math.PI) / 180
const CLASP_LEFT_ROLL_Y = (-152 * Math.PI) / 180
const CLASP_RIGHT_ROLL_Y = (28 * Math.PI) / 180
const CLASP_LEFT_ROT_Z = (-84 * Math.PI) / 180
const CLASP_RIGHT_ROT_Z = (96 * Math.PI) / 180
const CLASP_LEFT_POS: readonly [number, number, number] = [-0.64, -0.09, -0.14]
const CLASP_RIGHT_POS: readonly [number, number, number] = [0.64, 0.04, 0.16]

interface IdlePoseSnapshot {
  leftX: number
  leftY: number
  leftZ: number
  leftRotZ: number
  leftRollY: number
  leftWristX: number
  rightX: number
  rightY: number
  rightZ: number
  rightRotZ: number
  rightRollY: number
  rightWristX: number
  hoverL: number
  hoverR: number
  handshakeT: number
}

const INITIAL_IDLE_POSE: IdlePoseSnapshot = {
  leftX: -1.9,
  leftY: 0.58,
  leftZ: 0,
  leftRotZ: (-115 * Math.PI) / 180,
  leftRollY: IDLE_LEFT_ROLL_Y,
  leftWristX: 0,
  rightX: 1.92,
  rightY: -0.44,
  rightZ: 0,
  rightRotZ: (72 * Math.PI) / 180,
  rightRollY: IDLE_RIGHT_ROLL_Y,
  rightWristX: 0,
  hoverL: 0,
  hoverR: 0,
  handshakeT: 0,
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

export function HalftoneHandsHero({
  onSelectRole,
  introReady = true,
}: HalftoneHandsHeroProps) {
  const reduced = useReducedMotion()
  const [hoveredRole, setHoveredRole] = useState<AudienceSide | null>(null)
  const [hoveredHands, setHoveredHands] = useState(false)
  const [isHandshaken, setIsHandshaken] = useState(false)
  const [connectingRole, setConnectingRole] = useState<AudienceSide | null>(null)
  const [startedWithIntro] = useState(() => !introReady)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef<AudienceSide | null>(null)
  const hoverTargetRef = useRef<{ left: boolean; right: boolean; both: boolean }>({
    left: false,
    right: false,
    both: false,
  })
  const isHandshakenRef = useRef(false)
  const handshakeProgressRef = useRef(0)
  const handshakeVelRef = useRef(0)
  const claspPulseAtRef = useRef(0)
  const onSelectRoleRef = useRef(onSelectRole)
  const introReadyRef = useRef(introReady)
  const introReadyAtRef = useRef<number>(introReady ? -1 : 0)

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
      'Fund college fests or sponsor Navi Mumbai, Mumbai & Pune campuses. Pick Brand or Club to connect directly.',
    themeColor: '#FFFFFF',
  })

  useEffect(() => {
    hoveredRef.current = hoveredRole
    hoverTargetRef.current = {
      left: hoveredRole === 'brand' || hoveredHands,
      right: hoveredRole === 'club' || hoveredHands,
      both: hoveredHands,
    }
  }, [hoveredRole, hoveredHands])

  useEffect(() => {
    isHandshakenRef.current = isHandshaken
    if (isHandshaken) {
      claspPulseAtRef.current = performance.now()
    }
  }, [isHandshaken])

  useEffect(() => {
    onSelectRoleRef.current = onSelectRole
  }, [onSelectRole])

  useEffect(() => {
    introReadyRef.current = introReady
    if (introReady && introReadyAtRef.current === 0) {
      introReadyAtRef.current = performance.now()
    }
  }, [introReady])

  const toggleHandshake = () => {
    if (connectRef.current.active || !introReady) return
    setIsHandshaken((prev) => !prev)
  }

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

    const contactPoint = new THREE.Vector3(0, -0.02, 0.08)
    const contactProjected = new THREE.Vector3()

    let renderTarget: THREE.WebGLRenderTarget | null = null
    let pixelBuffer = new Uint8Array(0)
    let sampleW = 0
    let sampleH = 0

    let animId = 0
    let prevFrameNow = performance.now()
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

      const readyAt = introReadyAtRef.current
      if (!introReadyRef.current || readyAt === 0) {
        ctx2d.clearRect(0, 0, cssW, cssH)
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

      const HANDS_DELAY_MS = reduced ? 0 : 860
      const HANDS_SWEEP_MS = reduced ? 0 : 880
      let sweepProgress = 1
      let handsRevealAlpha = 1
      if (readyAt > 0 && !reduced) {
        const sinceReady = now - readyAt
        if (sinceReady < HANDS_DELAY_MS) {
          sweepProgress = 0
          handsRevealAlpha = 0
        } else {
          const rawSweep = clamp((sinceReady - HANDS_DELAY_MS) / HANDS_SWEEP_MS, 0, 1)
          sweepProgress = easeOutCubic(rawSweep)
          handsRevealAlpha = smoothstep(0, 0.35, rawSweep)
        }
      }

      if (handsRevealAlpha <= 0.01) {
        ctx2d.clearRect(0, 0, cssW, cssH)
        if (!reduced) {
          animId = window.requestAnimationFrame(renderFrame)
        }
        return
      }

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
      const neededHeight = Math.max(3.05, 6.75 / aspect)
      const baseCamZ =
        (neededHeight * 0.5) /
        Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5))

      const t = reduced ? 0 : (now - startTime) * 0.001
      const dtSec = clamp((now - prevFrameNow) * 0.001, 0.004, 0.05)
      prevFrameNow = now

      const currentHover = hoveredRef.current
      const hoverTarget = hoverTargetRef.current
      const targetLeftHover = hoverTarget.left ? 1 : 0
      const targetRightHover = hoverTarget.right ? 1 : 0
      leftHoverVal += (targetLeftHover - leftHoverVal) * 0.12
      rightHoverVal += (targetRightHover - rightHoverVal) * 0.12

      let rippleProgress = 0
      let pZoom = 0
      let contactCssX = cssW * 0.5
      let contactCssY = cssH * 0.5
      let activeHandshakeT = handshakeProgressRef.current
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
        const connectGripT = lerp(snap.handshakeT, 1, pReach)
        activeHandshakeT = connectGripT
        handshakeProgressRef.current = connectGripT

        // Smoothly sweep both hands into the firm clasped handshake at center
        leftRollGroup.rotation.y = lerp(snap.leftRollY, CLASP_LEFT_ROLL_Y, pReach)
        leftAimGroup.rotation.z = lerp(snap.leftRotZ, CLASP_LEFT_ROT_Z, pReach)
        leftAimGroup.position.set(
          lerp(snap.leftX, CLASP_LEFT_POS[0], pReach),
          lerp(snap.leftY, CLASP_LEFT_POS[1], pReach),
          lerp(snap.leftZ, CLASP_LEFT_POS[2], pReach),
        )
        leftRig.wristPivot.rotation.x = lerp(snap.leftWristX, 0.04, pReach)
        updateArticulatedHandAnimation(
          leftRig,
          t,
          lerp(snap.hoverL, 1, pReach),
          reduced,
          0,
          connectGripT,
        )

        rightRollGroup.rotation.y = lerp(
          snap.rightRollY,
          CLASP_RIGHT_ROLL_Y,
          pReach,
        )
        rightAimGroup.rotation.z = lerp(
          snap.rightRotZ,
          CLASP_RIGHT_ROT_Z,
          pReach,
        )
        rightAimGroup.position.set(
          lerp(snap.rightX, CLASP_RIGHT_POS[0], pReach),
          lerp(snap.rightY, CLASP_RIGHT_POS[1], pReach),
          lerp(snap.rightZ, CLASP_RIGHT_POS[2], pReach),
        )
        rightRig.wristPivot.rotation.x = lerp(snap.rightWristX, 0.04, pReach)
        updateArticulatedHandAnimation(
          rightRig,
          t,
          lerp(snap.hoverR, 1, pReach),
          reduced,
          0,
          connectGripT,
        )
        scene.updateMatrixWorld(true)

        // Dolly camera smoothly toward the clasped handshake during zoom phase
        const camZ = baseCamZ * (1 - 0.36 * pZoom)
        camera.position.set(0, -0.02 * pZoom, camZ)
        camera.lookAt(0, -0.02 * pZoom, 0)
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld(true)

        contactProjected.copy(contactPoint).project(camera)
        contactCssX = (contactProjected.x * 0.5 + 0.5) * cssW
        contactCssY = (-contactProjected.y * 0.5 + 0.5) * cssH
      } else {
        // Spring-eased handshake lock/unlock toggle + idle reach breathing
        const targetHandshake = isHandshakenRef.current ? 1 : 0
        if (reduced) {
          handshakeProgressRef.current = targetHandshake
          handshakeVelRef.current = 0
        } else {
          const stiffness = 135
          const damping = 18.5
          const force =
            (targetHandshake - handshakeProgressRef.current) * stiffness
          handshakeVelRef.current =
            (handshakeVelRef.current + force * dtSec) *
            Math.exp(-damping * dtSec)
          handshakeProgressRef.current = clamp(
            handshakeProgressRef.current + handshakeVelRef.current * dtSec,
            0,
            1.02,
          )
        }

        const grip = clamp(handshakeProgressRef.current, 0, 1)
        const gripSlight = clamp(handshakeProgressRef.current, 0, 1.02)
        activeHandshakeT = grip

        if (isHandshakenRef.current && claspPulseAtRef.current > 0 && !reduced) {
          const pulseElapsed = now - claspPulseAtRef.current - 320
          if (pulseElapsed > 0 && pulseElapsed < 580) {
            rippleProgress = clamp(pulseElapsed / 580, 0, 1)
          }
        }

        const sweepOffsetX = (1 - sweepProgress) * 3.15
        const sweepOffsetY = (1 - sweepProgress) * -0.42
        const idleBreathAmp = 1 - grip
        const handshakeBobY =
          reduced ? 0 : Math.sin(t * 2.2) * 0.028 * grip
        const handshakeBobRot =
          reduced ? 0 : Math.sin(t * 2.2) * 0.022 * grip

        const leftDriftX =
          (Math.sin(t * 0.85) * 0.08 + leftHoverVal * 0.22) * idleBreathAmp
        const leftDriftY =
          (Math.sin(t * 0.72 + 0.4) * 0.045 - leftHoverVal * 0.05) *
          idleBreathAmp
        const idleLeftRotZ =
          (-115 * Math.PI) / 180 +
          (reduced ? 0 : Math.sin(t * 0.64) * 0.025 * idleBreathAmp)
        const leftWristX =
          (reduced ? 0 : Math.sin(t * 0.9) * 0.035) * idleBreathAmp

        const curLeftX =
          lerp(-1.9 + leftDriftX, CLASP_LEFT_POS[0], gripSlight) - sweepOffsetX
        const curLeftY =
          lerp(0.58 + leftDriftY, CLASP_LEFT_POS[1], gripSlight) +
          handshakeBobY +
          sweepOffsetY
        const curLeftZ = lerp(0, CLASP_LEFT_POS[2], grip)
        const curLeftRotZ = lerp(idleLeftRotZ, CLASP_LEFT_ROT_Z, grip) + handshakeBobRot
        const curLeftRollY = lerp(IDLE_LEFT_ROLL_Y, CLASP_LEFT_ROLL_Y, grip)

        leftRollGroup.rotation.y = curLeftRollY
        leftAimGroup.position.set(curLeftX, curLeftY, curLeftZ)
        leftAimGroup.rotation.z = curLeftRotZ
        leftRig.wristPivot.rotation.x = lerp(leftWristX, 0.04, grip)
        updateArticulatedHandAnimation(
          leftRig,
          t,
          leftHoverVal,
          reduced,
          0,
          grip,
        )

        const rightDriftX =
          (-Math.sin(t * 0.85 + 1.35) * 0.08 - rightHoverVal * 0.22) *
          idleBreathAmp
        const rightDriftY =
          (Math.sin(t * 0.72 + 1.95) * 0.045 + rightHoverVal * 0.045) *
          idleBreathAmp
        const idleRightRotZ =
          (72 * Math.PI) / 180 +
          (reduced ? 0 : Math.sin(t * 0.64 + 1.1) * 0.025 * idleBreathAmp)
        const rightWristX =
          (reduced ? 0 : Math.sin(t * 0.9 + 1.1) * 0.035) * idleBreathAmp

        const curRightX =
          lerp(1.92 + rightDriftX, CLASP_RIGHT_POS[0], gripSlight) + sweepOffsetX
        const curRightY =
          lerp(-0.44 + rightDriftY, CLASP_RIGHT_POS[1], gripSlight) +
          handshakeBobY +
          sweepOffsetY
        const curRightZ = lerp(0, CLASP_RIGHT_POS[2], grip)
        const curRightRotZ =
          lerp(idleRightRotZ, CLASP_RIGHT_ROT_Z, grip) - handshakeBobRot
        const curRightRollY = lerp(IDLE_RIGHT_ROLL_Y, CLASP_RIGHT_ROLL_Y, grip)

        rightRollGroup.rotation.y = curRightRollY
        rightAimGroup.position.set(curRightX, curRightY, curRightZ)
        rightAimGroup.rotation.z = curRightRotZ
        rightRig.wristPivot.rotation.x = lerp(rightWristX, 0.04, grip)
        updateArticulatedHandAnimation(
          rightRig,
          t,
          rightHoverVal,
          reduced,
          0,
          grip,
        )

        liveIdlePoseRef.current = {
          leftX: curLeftX + sweepOffsetX,
          leftY: curLeftY - sweepOffsetY,
          leftZ: curLeftZ,
          leftRotZ: curLeftRotZ,
          leftRollY: curLeftRollY,
          leftWristX: leftRig.wristPivot.rotation.x,
          rightX: curRightX - sweepOffsetX,
          rightY: curRightY - sweepOffsetY,
          rightZ: curRightZ,
          rightRotZ: curRightRotZ,
          rightRollY: curRightRollY,
          rightWristX: rightRig.wristPivot.rotation.x,
          hoverL: leftHoverVal,
          hoverR: rightHoverVal,
          handshakeT: grip,
        }

        camera.position.set(0, 0, baseCamZ)
        camera.lookAt(0, 0, 0)
        camera.updateProjectionMatrix()

        if (rippleProgress > 0) {
          camera.updateMatrixWorld(true)
          contactProjected.copy(contactPoint).project(camera)
          contactCssX = (contactProjected.x * 0.5 + 0.5) * cssW
          contactCssY = (-contactProjected.y * 0.5 + 0.5) * cssH
        }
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
      const handshakeBlend = clamp(activeHandshakeT * 2, 0, 1)
      const baseLeftAlpha =
        isContactActive || hoverTarget.both
          ? 0.96
          : currentHover === 'club'
            ? 0.58
            : 0.93 + leftHoverVal * 0.07
      const baseRightAlpha =
        isContactActive || hoverTarget.both
          ? 0.96
          : currentHover === 'brand'
            ? 0.58
            : 0.93 + rightHoverVal * 0.07
      const leftAlpha = lerp(baseLeftAlpha, 0.96, handshakeBlend)
      const rightAlpha = lerp(baseRightAlpha, 0.96, handshakeBlend)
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

      drawSideHalftoneAndContour(
        'left',
        leftAlpha * handsRevealAlpha,
        isContactActive ? 1 : leftHoverVal,
      )
      drawSideHalftoneAndContour(
        'right',
        rightAlpha * handsRevealAlpha,
        isContactActive ? 1 : rightHoverVal,
      )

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

  return (
    <div className="relative flex h-dvh max-h-dvh flex-col justify-between overflow-hidden bg-[#FFFFFF] text-[#000000]">
      {/* Choreographed Centered Hero Stack */}
      <main className="flex min-h-0 flex-1 flex-col justify-between pt-6 sm:pt-8 md:pt-10">
        {/* Step 1: Animated ClubFolio Logo at Top-Center (glides up from dead-center intro) */}
        <motion.div
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : -12 }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'mx-auto flex w-full max-w-4xl shrink-0 justify-center px-5 text-center sm:px-8',
            isConnecting && 'pointer-events-none',
          )}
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
              className="mx-auto w-[180px] max-w-[60vw] sm:w-[215px] md:w-[240px]"
            >
              <ClubfolioLogo showTagline={true} animateCArrow={false} />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="mx-auto aspect-[234/122] w-[180px] max-w-[60vw] opacity-0 sm:w-[215px] md:w-[240px]"
            />
          )}
        </motion.div>

        {/* Step 2: Role Prompt + Large Prominent Buttons in Middle-Center Focal Zone */}
        <motion.div
          initial={
            reduced || !startedWithIntro
              ? { opacity: introReady ? 1 : 0, y: 0 }
              : { opacity: 0, y: 22 }
          }
          animate={
            isConnecting
              ? { opacity: 0, y: reduced ? 0 : 10 }
              : introReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 22 }
          }
          transition={{
            duration: reduced ? 0.16 : isConnecting ? 0.34 : 0.52,
            delay:
              isConnecting || !introReady || reduced
                ? 0
                : startedWithIntro
                  ? 0.56
                  : 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            'relative z-20 mx-auto my-auto w-full max-w-4xl shrink-0 px-5 py-2 sm:px-8',
            (!introReady || isConnecting) && 'pointer-events-none',
          )}
        >
          <p className="mb-3.5 text-center font-sf-text text-sm font-semibold tracking-[-0.01em] text-[#000000] sm:mb-4 sm:text-base md:text-lg">
            Are you entering as a Brand or a Club?
          </p>

          <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-4 sm:flex-nowrap sm:gap-6">
            <motion.button
              type="button"
              disabled={isConnecting || !introReady}
              onClick={() => triggerConnect('brand')}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredRole('brand')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredRole('brand')
              }}
              onBlur={() => setHoveredRole(null)}
              whileHover={reduced || isConnecting ? undefined : { y: -3 }}
              whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[58px] min-w-[160px] flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-[#000000] px-8 py-4 font-sf-rounded text-lg font-bold transition-all duration-200 cursor-pointer sm:min-h-[66px] sm:min-w-[220px] sm:flex-none sm:px-12 sm:py-5 sm:text-xl disabled:cursor-default',
                isBrandHovered
                  ? 'bg-[#171717] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,0,0,0.16)] ring-2 ring-[#0047FF]/30'
                  : 'bg-[#000000] text-[#FFFFFF] hover:bg-[#171717] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]',
              )}
            >
              <span>Brand</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isBrandHovered && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </motion.button>

            <motion.button
              type="button"
              disabled={isConnecting || !introReady}
              onClick={() => triggerConnect('club')}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredRole('club')
              }}
              onMouseLeave={() => setHoveredRole(null)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredRole('club')
              }}
              onBlur={() => setHoveredRole(null)}
              whileHover={reduced || isConnecting ? undefined : { y: -3 }}
              whileTap={reduced || isConnecting ? undefined : { scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'group inline-flex min-h-[58px] min-w-[160px] flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-[#0047FF] px-8 py-4 font-sf-rounded text-lg font-bold transition-all duration-200 cursor-pointer sm:min-h-[66px] sm:min-w-[220px] sm:flex-none sm:px-12 sm:py-5 sm:text-xl disabled:cursor-default',
                isClubHovered
                  ? 'bg-[#0039CC] text-[#FFFFFF] shadow-[0_12px_28px_rgba(0,71,255,0.28)] ring-2 ring-[#0047FF]/25'
                  : 'bg-[#0047FF] text-[#FFFFFF] hover:bg-[#0039CC] hover:shadow-[0_10px_24px_rgba(0,71,255,0.24)]',
              )}
            >
              <span>Club</span>
              <ArrowRight
                className={cn(
                  'h-5 w-5 transition-transform duration-200 sm:h-6 sm:w-6',
                  isClubHovered && 'translate-x-1.5',
                )}
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </motion.div>

        {/* Step 3: Larger 3D Articulated Halftone Dot-Matrix Hands in Lower Viewport Zone */}
        <section
          aria-label="Interactive handshake artwork"
          className="relative mx-auto w-full max-w-[1440px] shrink-0"
        >
          <div className="relative w-full overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="block h-[27dvh] min-h-[195px] max-h-[340px] w-full sm:h-[32dvh] md:h-[35dvh] lg:h-[37dvh]"
            />

            {/* Direct interactive hit zone to clasp or separate the halftone handshake */}
            <button
              type="button"
              disabled={isConnecting || !introReady}
              aria-pressed={isHandshaken}
              onClick={toggleHandshake}
              onMouseEnter={() => {
                if (!isConnecting && introReady) setHoveredHands(true)
              }}
              onMouseLeave={() => setHoveredHands(false)}
              onFocus={() => {
                if (!isConnecting && introReady) setHoveredHands(true)
              }}
              onBlur={() => setHoveredHands(false)}
              aria-label={
                isHandshaken
                  ? 'Release clasped handshake'
                  : 'Clasp hands into a handshake'
              }
              className={cn(
                'absolute inset-0 h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-[#0047FF] focus-visible:outline-offset-[-4px] disabled:cursor-default',
                (isConnecting || !introReady) && 'pointer-events-none',
              )}
            />
          </div>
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
          <p>Pick Brand or Club to list your club or post a campus sponsor offer.</p>
          <p className="cf-mono-label text-[10px] text-[#000000]/70">
            Where Brands Meet Campus
          </p>
        </div>
      </motion.footer>
    </div>
  )
}
