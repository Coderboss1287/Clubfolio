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

function gaussian(x: number, center: number, width: number): number {
  const d = (x - center) / width
  return Math.exp(-(d * d))
}

/**
 * Exact solver for CSS `cubic-bezier(0.22, 1, 0.36, 1)` for spring-damped inward motion.
 */
export function easeOutQuinticCurve(t: number): number {
  const x = clamp(t, 0, 1)
  const p1x = 0.22
  const p1y = 1.0
  const p2x = 0.36
  const p2y = 1.0

  const sampleX = (u: number) => {
    const inv = 1 - u
    return 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u
  }
  const sampleDX = (u: number) => {
    const inv = 1 - u
    return (
      3 * inv * inv * p1x +
      6 * inv * u * (p2x - p1x) +
      3 * u * u * (1 - p2x)
    )
  }
  const sampleY = (u: number) => {
    const inv = 1 - u
    return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u
  }

  let u = x
  for (let i = 0; i < 6; i += 1) {
    const err = sampleX(u) - x
    const slope = sampleDX(u)
    if (Math.abs(slope) < 1e-5) break
    u = clamp(u - err / slope, 0, 1)
  }
  return sampleY(u)
}

export interface Point2D {
  x: number
  y: number
}

export interface HandshakeRenderParams {
  cssW: number
  cssH: number
  claspT: number
  dipOffsetY: number
  hoverPull: number
  floatPhase: number
  sweepProgress: number
  reduced: boolean
}

function evalQuadSpline(p0: Point2D, p1: Point2D, p2: Point2D, t: number): Point2D {
  const inv = 1 - t
  return {
    x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
  }
}

function evalQuadTangent(p0: Point2D, p1: Point2D, p2: Point2D, t: number): Point2D {
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x)
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y)
  const len = Math.max(0.001, Math.hypot(dx, dy))
  return { x: dx / len, y: dy / len }
}

/**
 * Draws a continuous full-length anatomical arm from shoulder (bleeding off viewport side edge)
 * through deltoid, bicep/tricep, elbow bend, and muscular forearm into the wrist.
 */
function drawFullAnatomicalArm(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  shoulder: Point2D,
  elbow: Point2D,
  wrist: Point2D,
  handScale: number,
  armShadeOffset = 0,
): void {
  const segments = 56
  const upperPts: Point2D[] = []
  const lowerPts: Point2D[] = []

  // Scale arm girth smoothly relative to handScale so wide viewports keep balanced shoulder proportions
  const shoulderScale = Math.max(handScale, 0.82)

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments
    const center = evalQuadSpline(shoulder, elbow, wrist, t)
    const tang = evalQuadTangent(shoulder, elbow, wrist, t)

    // Choose upward-pointing normal (ny < 0) so light consistently hits upper ridges
    let nx = -tang.y
    let ny = tang.x
    if (ny > 0) {
      nx = -nx
      ny = -ny
    }

    // Anatomical cross-sectional radii along shoulder -> upper arm -> elbow -> forearm -> wrist
    const baseTaper = lerp(45 * shoulderScale, 15.5 * handScale, smoothstep(0.0, 1.0, t))
    const deltoidCap = gaussian(t, 0.08, 0.11) * 10 * shoulderScale
    const bicepArch = gaussian(t, 0.28, 0.12) * 5.2 * shoulderScale
    const tricepDrop = gaussian(t, 0.3, 0.13) * 4.5 * shoulderScale
    const elbowPinch = -gaussian(t, 0.48, 0.065) * 2.2 * handScale
    const forearmBelly = gaussian(t, 0.64, 0.12) * 6.5 * handScale

    const rTop = Math.max(
      12 * handScale,
      baseTaper + deltoidCap + bicepArch + elbowPinch + forearmBelly * 0.9,
    )
    const rBot = Math.max(
      12.5 * handScale,
      baseTaper + deltoidCap * 0.78 + tricepDrop + elbowPinch * 0.6 + forearmBelly * 0.75,
    )

    upperPts.push({ x: center.x + nx * rTop, y: center.y + ny * rTop })
    lowerPts.push({ x: center.x - nx * rBot, y: center.y - ny * rBot })
  }

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(upperPts[0].x, upperPts[0].y)
  for (let i = 1; i < upperPts.length; i += 1) {
    ctx.lineTo(upperPts[i].x, upperPts[i].y)
  }
  for (let i = lowerPts.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(lowerPts[i].x, lowerPts[i].y)
  }
  ctx.closePath()

  // Consistent top-lit 3D grayscale gradient across the arm's vertical sweep
  const minY = Math.min(shoulder.y, elbow.y, wrist.y) - 52 * shoulderScale
  const maxY = Math.max(shoulder.y, elbow.y, wrist.y) + 48 * shoulderScale
  const armGrad = ctx.createLinearGradient(0, minY, 0, maxY)
  const lift = armShadeOffset
  armGrad.addColorStop(0, lift > 0 ? '#EAEAEA' : '#E2E2E2')
  armGrad.addColorStop(0.28, lift > 0 ? '#C0C0C0' : '#B4B4B4')
  armGrad.addColorStop(0.62, '#6A6A6A')
  armGrad.addColorStop(1, '#1E1E1E')
  ctx.fillStyle = armGrad
  ctx.fill()

  // Clip interior anatomical muscle & tendon contours inside arm silhouette
  ctx.clip()

  // Subtle deltoid-to-bicep separation shadow near outer arm
  const deltoidPt = evalQuadSpline(shoulder, elbow, wrist, 0.19)
  const deltoidShadow = ctx.createRadialGradient(
    deltoidPt.x,
    deltoidPt.y + 8 * shoulderScale,
    4 * shoulderScale,
    deltoidPt.x,
    deltoidPt.y + 8 * shoulderScale,
    42 * shoulderScale,
  )
  deltoidShadow.addColorStop(0, 'rgba(20, 20, 20, 0.28)')
  deltoidShadow.addColorStop(1, 'rgba(20, 20, 20, 0)')
  ctx.fillStyle = deltoidShadow
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  // Subtle inner elbow crease + forearm flexor tendon lines
  const s = side === 'left' ? 1 : -1
  const elbowMid = evalQuadSpline(shoulder, elbow, wrist, 0.48)
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.28)'
  ctx.lineWidth = Math.max(1.2, 1.8 * handScale)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(elbowMid.x - s * 10 * handScale, elbowMid.y - 18 * handScale)
  ctx.quadraticCurveTo(
    elbowMid.x + s * 4 * handScale,
    elbowMid.y - 2 * handScale,
    elbowMid.x + s * 12 * handScale,
    elbowMid.y + 12 * handScale,
  )
  ctx.stroke()

  // Radial/flexor tendon highlight & crease along lower forearm to wrist
  const forearmStart = evalQuadSpline(shoulder, elbow, wrist, 0.56)
  const forearmMid = evalQuadSpline(shoulder, elbow, wrist, 0.78)
  ctx.strokeStyle = 'rgba(22, 22, 22, 0.26)'
  ctx.lineWidth = Math.max(1.0, 1.5 * handScale)
  ctx.beginPath()
  ctx.moveTo(forearmStart.x, forearmStart.y + 5 * handScale)
  ctx.quadraticCurveTo(
    forearmMid.x,
    forearmMid.y + 3 * handScale,
    wrist.x - s * 4 * handScale,
    wrist.y + 2 * handScale,
  )
  ctx.stroke()

  // Wrist styloid crease shadow
  ctx.strokeStyle = 'rgba(24, 24, 24, 0.28)'
  ctx.lineWidth = Math.max(1.0, 1.3 * handScale)
  ctx.beginPath()
  ctx.moveTo(wrist.x - s * 4 * handScale, wrist.y - 10 * handScale)
  ctx.quadraticCurveTo(
    wrist.x - s * 7 * handScale,
    wrist.y + 2 * handScale,
    wrist.x - s * 2 * handScale,
    wrist.y + 12 * handScale,
  )
  ctx.stroke()

  ctx.restore()
}

function drawShadedFinger(
  ctx: CanvasRenderingContext2D,
  pts: {
    x0: number
    y0: number
    x1: number
    y1: number
    x2: number
    y2: number
    rBase: number
    rMid: number
    rTip: number
  },
  isThumb = false,
): void {
  const { x0, y0, x1, y1, x2, y2, rBase, rMid, rTip } = pts
  const dx = x2 - x0
  const dy = y2 - y0
  const len = Math.max(1, Math.hypot(dx, dy))
  const nx = -dy / len
  const ny = dx / len
  const sign = ny < 0 ? 1 : -1
  const ux = nx * sign
  const uy = ny * sign

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x0 + ux * rBase, y0 + uy * rBase)
  ctx.quadraticCurveTo(x1 + ux * rMid, y1 + uy * rMid, x2 + ux * rTip, y2 + uy * rTip)
  ctx.arc(x2, y2, rTip, Math.atan2(uy, ux), Math.atan2(-uy, -ux), false)
  ctx.quadraticCurveTo(x1 - ux * rMid, y1 - uy * rMid, x0 - ux * rBase, y0 - uy * rBase)
  ctx.closePath()

  const grad = ctx.createLinearGradient(
    x1 + ux * rMid,
    y1 + uy * rMid,
    x1 - ux * rMid,
    y1 - uy * rMid,
  )
  grad.addColorStop(0, isThumb ? '#E6E6E6' : '#DEDEDE')
  grad.addColorStop(0.36, '#A8A8A8')
  grad.addColorStop(0.74, '#565656')
  grad.addColorStop(1, '#1A1A1A')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = 'rgba(16, 16, 16, 0.56)'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.moveTo(x0 - ux * rBase, y0 - uy * rBase)
  ctx.quadraticCurveTo(x1 - ux * rMid, y1 - uy * rMid, x2 - ux * rTip, y2 - uy * rTip)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(24, 24, 24, 0.25)'
  ctx.lineWidth = 1.0
  ctx.beginPath()
  ctx.moveTo(x1 + ux * (rMid * 0.45), y1 + uy * (rMid * 0.45))
  ctx.lineTo(x1 - ux * (rMid * 0.45), y1 - uy * (rMid * 0.45))
  ctx.stroke()
  ctx.restore()
}

function drawOpenReachHand(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  wrist: Point2D,
  handScale: number,
  spreadFactor: number,
): void {
  const s = side === 'left' ? 1 : -1

  ctx.save()
  ctx.translate(wrist.x, wrist.y)
  ctx.scale(handScale, handScale)
  ctx.rotate(side === 'left' ? -0.025 : 0.025)

  // Pinky & ring
  drawShadedFinger(ctx, {
    x0: s * 48,
    y0: 13,
    x1: s * 70,
    y1: 18 + spreadFactor * 1.5,
    x2: s * 90,
    y2: 22 + spreadFactor * 2.2,
    rBase: 5.8,
    rMid: 4.8,
    rTip: 3.9,
  })
  drawShadedFinger(ctx, {
    x0: s * 54,
    y0: 5,
    x1: s * 80,
    y1: 7 + spreadFactor * 0.8,
    x2: s * 106,
    y2: 10 + spreadFactor * 1.2,
    rBase: 6.4,
    rMid: 5.3,
    rTip: 4.2,
  })

  // Sculpted palm with thenar/hypothenar muscle pads & palmar crease
  ctx.beginPath()
  ctx.moveTo(-s * 4, -15)
  ctx.bezierCurveTo(s * 20, -20, s * 42, -21, s * 60, -17)
  ctx.bezierCurveTo(s * 67, -5, s * 65, 11, s * 54, 19)
  ctx.bezierCurveTo(s * 34, 24, s * 14, 21, -s * 4, 16)
  ctx.closePath()

  const palmGrad = ctx.createLinearGradient(0, -22, 0, 24)
  palmGrad.addColorStop(0, '#DFDFDF')
  palmGrad.addColorStop(0.32, '#ABABAB')
  palmGrad.addColorStop(0.7, '#626262')
  palmGrad.addColorStop(1, '#222222')
  ctx.fillStyle = palmGrad
  ctx.fill()

  const hollow = ctx.createRadialGradient(s * 34, 2, 2, s * 34, 2, 21)
  hollow.addColorStop(0, 'rgba(30, 30, 30, 0.34)')
  hollow.addColorStop(1, 'rgba(30, 30, 30, 0)')
  ctx.fillStyle = hollow
  ctx.beginPath()
  ctx.arc(s * 34, 2, 21, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(20, 20, 20, 0.28)'
  ctx.lineWidth = 1.15
  ctx.beginPath()
  ctx.moveTo(s * 24, -8)
  ctx.quadraticCurveTo(s * 40, -2, s * 52, 6)
  ctx.moveTo(s * 20, 3)
  ctx.quadraticCurveTo(s * 34, 10, s * 46, 12)
  ctx.stroke()

  // Middle & Index
  drawShadedFinger(ctx, {
    x0: s * 58,
    y0: -4,
    x1: s * 88,
    y1: -5,
    x2: s * 116,
    y2: -3,
    rBase: 6.7,
    rMid: 5.5,
    rTip: 4.5,
  })
  drawShadedFinger(ctx, {
    x0: s * 56,
    y0: -13,
    x1: s * 83,
    y1: -16 - spreadFactor * 1.1,
    x2: s * 108,
    y2: -17 - spreadFactor * 1.4,
    rBase: 6.6,
    rMid: 5.4,
    rTip: 4.3,
  })

  // Opposable thumb
  drawShadedFinger(
    ctx,
    {
      x0: s * 20,
      y0: -13,
      x1: s * 44,
      y1: -28 - spreadFactor * 1.2,
      x2: s * 70,
      y2: -35 - spreadFactor * 1.6,
      rBase: 8.4,
      rMid: 6.8,
      rTip: 5.2,
    },
    true,
  )

  ctx.restore()
}

function drawClaspedHandshakeCluster(
  ctx: CanvasRenderingContext2D,
  center: Point2D,
  handScale: number,
  curlAmount: number,
): void {
  const curl = clamp(curlAmount, 0, 1)

  ctx.save()
  ctx.translate(center.x, center.y)
  ctx.scale(handScale, handScale)

  // Layer 1: Right Palm (behind Left's wrapped fingers)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(64, -15.5)
  ctx.bezierCurveTo(36, -22, 6, -24, -16, -16)
  ctx.bezierCurveTo(-23, -3, -21, 14, -7, 23)
  ctx.bezierCurveTo(18, 27, 42, 22, 64, 16.5)
  ctx.closePath()
  const rightPalmGrad = ctx.createLinearGradient(0, -23, 0, 26)
  rightPalmGrad.addColorStop(0, '#CCCCCC')
  rightPalmGrad.addColorStop(0.45, '#828282')
  rightPalmGrad.addColorStop(1, '#242424')
  ctx.fillStyle = rightPalmGrad
  ctx.fill()

  // Right thumb curving neatly across Left's thumb saddle
  drawShadedFinger(
    ctx,
    {
      x0: 26,
      y0: -16,
      x1: 5,
      y1: -30,
      x2: -14,
      y2: -31 + curl * 5,
      rBase: 8.2,
      rMid: 6.6,
      rTip: 5.0,
    },
    true,
  )
  ctx.restore()

  // Right's 4 fingers curling tightly beneath Left's lower palmar heel
  const lowerCurlShift = lerp(11, 0, curl)
  for (let i = 0; i < 4; i += 1) {
    const fx = -26 + i * 10.5
    const fy = 20.5 + Math.sin(i * 0.7) * 1.8 + lowerCurlShift * 0.4
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(fx, fy, 5.9, 9.8, 0.25, 0, Math.PI * 2)
    const tipGrad = ctx.createLinearGradient(fx, fy - 9, fx, fy + 9)
    tipGrad.addColorStop(0, '#9A9A9A')
    tipGrad.addColorStop(0.5, '#525252')
    tipGrad.addColorStop(1, '#191919')
    ctx.fillStyle = tipGrad
    ctx.fill()
    ctx.strokeStyle = 'rgba(14, 14, 14, 0.72)'
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.restore()
  }

  // Layer 2: Left Foreground Palm pressing flush palm-to-palm
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(-64, -15.5)
  ctx.bezierCurveTo(-34, -22, -4, -22, 17, -17)
  ctx.bezierCurveTo(25, -4, 23, 14, 9, 22)
  ctx.bezierCurveTo(-15, 26, -40, 22, -64, 16.5)
  ctx.closePath()

  const leftPalmGrad = ctx.createLinearGradient(0, -23, 0, 25)
  leftPalmGrad.addColorStop(0, '#E0E0E0')
  leftPalmGrad.addColorStop(0.32, '#AEAEAE')
  leftPalmGrad.addColorStop(0.72, '#626262')
  leftPalmGrad.addColorStop(1, '#202020')
  ctx.fillStyle = leftPalmGrad
  ctx.fill()

  ctx.strokeStyle = 'rgba(15, 15, 15, 0.45)'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  ctx.moveTo(-16, -13)
  ctx.quadraticCurveTo(2, 4, -7, 20)
  ctx.stroke()
  ctx.restore()

  // Layer 3: Left Hand's 4 Interlocking Fingers Wrapping Around Right Hand's Back
  const wrapExtend = lerp(16, 0, curl)
  const claspFingers = [
    { y: -14, len: 29, r: 6.0 },
    { y: -3.5, len: 32, r: 6.3 },
    { y: 6.8, len: 30, r: 5.9 },
    { y: 16.2, len: 25, r: 5.2 },
  ]
  for (let i = 0; i < claspFingers.length; i += 1) {
    const f = claspFingers[i]
    const xStart = 11 - i * 1.4
    const xOuter = xStart + f.len * 0.56 + wrapExtend * 0.4
    const xTip = xStart + f.len * 0.92 + wrapExtend * 0.25

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(xStart, f.y - f.r * 0.92)
    ctx.bezierCurveTo(
      xOuter,
      f.y - f.r,
      xTip + 4,
      f.y - f.r * 0.5,
      xTip,
      f.y + f.r * 0.1,
    )
    ctx.bezierCurveTo(
      xTip + 2,
      f.y + f.r * 0.88,
      xOuter - 2,
      f.y + f.r * 0.96,
      xStart - 2,
      f.y + f.r * 0.88,
    )
    ctx.closePath()

    const fGrad = ctx.createLinearGradient(xStart, f.y - f.r, xTip, f.y + f.r)
    fGrad.addColorStop(0, '#DEDEDE')
    fGrad.addColorStop(0.45, '#9A9A9A')
    fGrad.addColorStop(0.82, '#4E4E4E')
    fGrad.addColorStop(1, '#1A1A1A')
    ctx.fillStyle = fGrad
    ctx.fill()

    ctx.strokeStyle = 'rgba(14, 14, 14, 0.72)'
    ctx.lineWidth = 1.3
    ctx.stroke()

    ctx.strokeStyle = 'rgba(24, 24, 24, 0.28)'
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.moveTo(xOuter - 1, f.y - f.r * 0.6)
    ctx.lineTo(xOuter - 2, f.y + f.r * 0.65)
    ctx.stroke()
    ctx.restore()
  }

  // Layer 4: Left Thumb Locking Across the Top of the Clasped Grip
  ctx.save()
  ctx.shadowColor = 'rgba(10, 10, 10, 0.42)'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 2.5
  drawShadedFinger(
    ctx,
    {
      x0: -32,
      y0: -16,
      x1: -9,
      y1: -26 - lerp(5, 0, curl),
      x2: 17,
      y2: -22 - lerp(8, 0, curl),
      rBase: 8.6,
      rMid: 7.0,
      rTip: 5.4,
    },
    true,
  )
  ctx.restore()

  ctx.restore()
}

/**
 * Draws full-length realistic anatomical arms from left & right shoulders (bleeding off the
 * left and right viewport edges at y = 46% height — well below 25vh) down through elbow bend
 * into the central clasped handshake at y = 68% height.
 */
export function renderOffscreenHandshakeGrayscale(
  ctx: CanvasRenderingContext2D,
  params: HandshakeRenderParams,
): {
  claspCenterX: number
  claspCenterY: number
  scale: number
  bandTop: number
  bandBottom: number
} {
  const {
    cssW,
    cssH,
    claspT,
    dipOffsetY,
    hoverPull,
    floatPhase,
    sweepProgress,
    reduced,
  } = params

  ctx.clearRect(0, 0, cssW, cssH)

  const handScale = clamp(Math.min(cssW / 980, cssH / 640), 0.56, 1.24)
  const centerX = cssW * 0.5
  const shoulderY = cssH * 0.46
  const claspBaseY = cssH * 0.68
  const claspY = claspBaseY + dipOffsetY * handScale

  // Anchor shoulders beyond the vertical viewport walls so both upper & lower contours bleed seamlessly off-edge at y ≈ 46vh
  const shoulderScale = Math.max(handScale, 0.82)
  const edgeBleed = 64 * shoulderScale
  const edgeSlide = (1 - sweepProgress) * (cssW * 0.34)
  const leftShoulder: Point2D = {
    x: -edgeBleed - edgeSlide,
    y: shoulderY - 14 * shoulderScale,
  }
  const rightShoulder: Point2D = {
    x: cssW + edgeBleed + edgeSlide,
    y: shoulderY - 14 * shoulderScale,
  }

  const breathAmp = (1 - smoothstep(0, 0.45, claspT)) * (reduced ? 0 : 1)
  const leftBreathX = Math.sin(floatPhase * 1.15) * 4 * handScale * breathAmp
  const leftBreathY = Math.sin(floatPhase * 0.9 + 0.5) * 2.5 * handScale * breathAmp
  const rightBreathX = -Math.sin(floatPhase * 1.15 + 0.8) * 4 * handScale * breathAmp
  const rightBreathY = Math.sin(floatPhase * 0.9 + 1.6) * 2.5 * handScale * breathAmp

  // Wrist positions transition smoothly from slight open reach into exact clasped handshake
  const openWristDist = (132 - hoverPull * 14) * handScale
  const claspWristDist = 62 * handScale
  const reachFactor = smoothstep(0, 0.72, claspT)

  const leftWrist: Point2D = {
    x:
      centerX -
      lerp(openWristDist, claspWristDist, reachFactor) +
      leftBreathX -
      edgeSlide,
    y: lerp(claspBaseY - 4 * handScale, claspY - 1 * handScale, reachFactor) + leftBreathY,
  }
  const rightWrist: Point2D = {
    x:
      centerX +
      lerp(openWristDist, claspWristDist, reachFactor) +
      rightBreathX +
      edgeSlide,
    y: lerp(claspBaseY - 4 * handScale, claspY + 1 * handScale, reachFactor) + rightBreathY,
  }

  // Elbow bends dip cleanly along lower edge below buttons toward horizontal forearm
  const leftElbow: Point2D = {
    x: lerp(leftShoulder.x, leftWrist.x, 0.48),
    y: lerp(leftShoulder.y, leftWrist.y, 0.88),
  }
  const rightElbow: Point2D = {
    x: lerp(rightShoulder.x, rightWrist.x, 0.48),
    y: lerp(rightShoulder.y, rightWrist.y, 0.88),
  }

  const openAlpha = 1 - smoothstep(0.28, 0.68, claspT)
  const claspAlpha = smoothstep(0.24, 0.66, claspT)

  // Draw right full arm first (so left palm overlaps cleanly when clasped)
  drawFullAnatomicalArm(ctx, 'right', rightShoulder, rightElbow, rightWrist, handScale, 0)
  drawFullAnatomicalArm(ctx, 'left', leftShoulder, leftElbow, leftWrist, handScale, 1)

  // Open reach hands fade out cleanly as clasped handshake locks
  if (openAlpha > 0.01) {
    const spreadFactor = 1 - smoothstep(0.1, 0.6, claspT)
    ctx.save()
    ctx.globalAlpha = openAlpha
    drawOpenReachHand(ctx, 'right', rightWrist, handScale, spreadFactor)
    drawOpenReachHand(ctx, 'left', leftWrist, handScale, spreadFactor)
    ctx.restore()
  }

  // Clasped interlocking handshake centered cleanly at (centerX, claspY)
  if (claspAlpha > 0.01) {
    const curlAmount = smoothstep(0.22, 0.98, claspT)
    ctx.save()
    ctx.globalAlpha = claspAlpha
    drawClaspedHandshakeCluster(ctx, { x: centerX, y: claspY }, handScale, curlAmount)
    ctx.restore()
  }

  const bandTop = Math.max(0, Math.floor(shoulderY - 70 * Math.max(handScale, 0.82)))
  const bandBottom = Math.min(cssH, Math.ceil(claspBaseY + 75 * Math.max(handScale, 0.82)))

  return {
    claspCenterX: centerX,
    claspCenterY: claspY,
    scale: handScale,
    bandTop,
    bandBottom,
  }
}
