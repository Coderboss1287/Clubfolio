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
 * Exact solver for CSS `cubic-bezier(0.22, 1, 0.36, 1)` for damped spring motion.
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
  hoverLeft: number
  hoverRight: number
  hoverCenter: number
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
 * Pure chiaroscuro studio-lit full arm (shoulder -> bicep/tricep -> elbow -> forearm -> wrist).
 * Zero black outlines — 100% continuous-tone studio gradients and soft muscular contours.
 */
function drawPhotorealFullArm(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  shoulder: Point2D,
  elbow: Point2D,
  wrist: Point2D,
  handScale: number,
  isBackgroundPlane: boolean,
): void {
  const segments = 64
  const upperPts: Point2D[] = []
  const lowerPts: Point2D[] = []
  const shoulderScale = Math.max(handScale, 0.84)

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments
    const center = evalQuadSpline(shoulder, elbow, wrist, t)
    const tang = evalQuadTangent(shoulder, elbow, wrist, t)

    let nx = -tang.y
    let ny = tang.x
    if (ny > 0) {
      nx = -nx
      ny = -ny
    }

    // Realistic anatomical arm cross-sections from deltoid down to wrist styloid
    const baseTaper = lerp(46 * shoulderScale, 15.2 * handScale, smoothstep(0, 1, t))
    const deltoidCap = gaussian(t, 0.08, 0.11) * 11 * shoulderScale
    const bicepCurve = gaussian(t, 0.27, 0.12) * 5.8 * shoulderScale
    const tricepCurve = gaussian(t, 0.29, 0.13) * 4.8 * shoulderScale
    const elbowIndent = -gaussian(t, 0.47, 0.06) * 2.5 * handScale
    const forearmBelly = gaussian(t, 0.63, 0.12) * 6.8 * handScale

    const rTop = Math.max(
      12 * handScale,
      baseTaper + deltoidCap + bicepCurve + elbowIndent + forearmBelly * 0.92,
    )
    const rBot = Math.max(
      12.5 * handScale,
      baseTaper + deltoidCap * 0.78 + tricepCurve + elbowIndent * 0.6 + forearmBelly * 0.76,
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

  const minY = Math.min(shoulder.y, elbow.y, wrist.y) - 54 * shoulderScale
  const maxY = Math.max(shoulder.y, elbow.y, wrist.y) + 52 * shoulderScale

  // Top-lit studio chiaroscuro gradient: sunlit 10% gray skin top fading smoothly to deep underside contour
  const bodyGrad = ctx.createLinearGradient(0, minY, 0, maxY)
  if (isBackgroundPlane) {
    bodyGrad.addColorStop(0, '#EBEBEB')
    bodyGrad.addColorStop(0.24, '#C4C4C4')
    bodyGrad.addColorStop(0.56, '#7E7E7E')
    bodyGrad.addColorStop(0.84, '#363636')
    bodyGrad.addColorStop(1, '#181818')
  } else {
    bodyGrad.addColorStop(0, '#F3F3F3')
    bodyGrad.addColorStop(0.24, '#CECECE')
    bodyGrad.addColorStop(0.56, '#868686')
    bodyGrad.addColorStop(0.84, '#3B3B3B')
    bodyGrad.addColorStop(1, '#1A1A1A')
  }
  ctx.fillStyle = bodyGrad
  ctx.fill()

  // Clip soft internal anatomical volumetric highlights & muscle hollows (NO outlines)
  ctx.clip()

  const s = side === 'left' ? 1 : -1

  // 1. Deltoid lateral studio highlight & anterior groove
  const deltoidPt = evalQuadSpline(shoulder, elbow, wrist, 0.14)
  const deltoidLight = ctx.createRadialGradient(
    deltoidPt.x,
    deltoidPt.y - 14 * shoulderScale,
    2,
    deltoidPt.x,
    deltoidPt.y - 10 * shoulderScale,
    46 * shoulderScale,
  )
  deltoidLight.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
  deltoidLight.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = deltoidLight
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  const bicepHollowPt = evalQuadSpline(shoulder, elbow, wrist, 0.33)
  const bicepHollow = ctx.createRadialGradient(
    bicepHollowPt.x,
    bicepHollowPt.y + 8 * shoulderScale,
    3,
    bicepHollowPt.x,
    bicepHollowPt.y + 8 * shoulderScale,
    36 * shoulderScale,
  )
  bicepHollow.addColorStop(0, 'rgba(18, 18, 18, 0.26)')
  bicepHollow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = bicepHollow
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  // 2. Soft antecubital elbow crease shadow (blurred, never stroked)
  const elbowMid = evalQuadSpline(shoulder, elbow, wrist, 0.48)
  const elbowFold = ctx.createRadialGradient(
    elbowMid.x + s * 2 * handScale,
    elbowMid.y - 2 * handScale,
    2,
    elbowMid.x + s * 2 * handScale,
    elbowMid.y - 2 * handScale,
    24 * handScale,
  )
  elbowFold.addColorStop(0, 'rgba(18, 18, 18, 0.28)')
  elbowFold.addColorStop(0.55, 'rgba(18, 18, 18, 0.10)')
  elbowFold.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = elbowFold
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  // 3. Forearm brachioradialis sunlit ridge + subtle lower tendon trough
  const forearmRidgePt = evalQuadSpline(shoulder, elbow, wrist, 0.68)
  const forearmLight = ctx.createRadialGradient(
    forearmRidgePt.x,
    forearmRidgePt.y - 7 * handScale,
    2,
    forearmRidgePt.x,
    forearmRidgePt.y - 7 * handScale,
    40 * handScale,
  )
  forearmLight.addColorStop(0, 'rgba(255, 255, 255, 0.24)')
  forearmLight.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = forearmLight
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  const tendonPt = evalQuadSpline(shoulder, elbow, wrist, 0.84)
  const wristShadow = ctx.createRadialGradient(
    tendonPt.x,
    tendonPt.y + 4 * handScale,
    1.5,
    tendonPt.x,
    tendonPt.y + 4 * handScale,
    22 * handScale,
  )
  wristShadow.addColorStop(0, 'rgba(18, 18, 18, 0.22)')
  wristShadow.addColorStop(1, 'rgba(18, 18, 18, 0)')
  ctx.fillStyle = wristShadow
  ctx.fillRect(0, minY - 20, ctx.canvas.width, maxY - minY + 60)

  ctx.restore()
}

/**
 * Draws a sculpted anatomical 3-segment human finger with smooth joint tapers (MCP -> PIP -> DIP -> pad)
 * shaded purely with top-lit studio gradients and soft downward cast shadow (no black outlines).
 */
function drawPhotorealFinger(
  ctx: CanvasRenderingContext2D,
  spec: {
    x0: number
    y0: number
    x1: number
    y1: number
    x2: number
    y2: number
    r0: number
    r1: number
    r2: number
    rTip: number
  },
  isThumb = false,
  shadowStrength = 0.42,
): void {
  const { x0, y0, x1, y1, x2, y2, r0, r1, r2, rTip } = spec
  const steps = 18
  const topEdge: Point2D[] = []
  const botEdge: Point2D[] = []

  const p0 = { x: x0, y: y0 }
  const p1 = { x: x1, y: y1 }
  const p2 = { x: x2, y: y2 }

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const c = evalQuadSpline(p0, p1, p2, t)
    const tang = evalQuadTangent(p0, p1, p2, t)

    let nx = -tang.y
    let ny = tang.x
    if (ny > 0) {
      nx = -nx
      ny = -ny
    }

    // Subtle anatomical joint swell at PIP (t≈0.44) and DIP (t≈0.76) tapering smoothly r0 -> r1 -> r2 -> rTip
    const baseR =
      t < 0.45
        ? lerp(r0, r1, smoothstep(0, 0.45, t))
        : t < 0.8
          ? lerp(r1, r2, smoothstep(0.45, 0.8, t))
          : lerp(r2, rTip, smoothstep(0.8, 1, t))
    const jointSwell =
      gaussian(t, 0.42, 0.08) * 0.42 + gaussian(t, 0.74, 0.07) * 0.26
    const rad = baseR + jointSwell

    topEdge.push({ x: c.x + nx * rad, y: c.y + ny * rad })
    botEdge.push({ x: c.x - nx * rad, y: c.y - ny * rad })
  }

  ctx.save()
  if (shadowStrength > 0.01) {
    ctx.shadowColor = `rgba(12, 12, 12, ${shadowStrength.toFixed(2)})`
    ctx.shadowBlur = 4.5
    ctx.shadowOffsetY = 2.4
  }

  ctx.beginPath()
  ctx.moveTo(topEdge[0].x, topEdge[0].y)
  for (let i = 1; i < topEdge.length; i += 1) {
    ctx.lineTo(topEdge[i].x, topEdge[i].y)
  }
  const endTang = evalQuadTangent(p0, p1, p2, 1)
  const endAngle = Math.atan2(endTang.y, endTang.x)
  ctx.arc(x2, y2, rTip, endAngle - Math.PI * 0.5, endAngle + Math.PI * 0.5, false)
  for (let i = botEdge.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(botEdge[i].x, botEdge[i].y)
  }
  ctx.closePath()

  const mid = evalQuadSpline(p0, p1, p2, 0.5)
  const mTang = evalQuadTangent(p0, p1, p2, 0.5)
  let mnx = -mTang.y
  let mny = mTang.x
  if (mny > 0) {
    mnx = -mnx
    mny = -mny
  }
  const gradSpan = Math.max(r0, r1) * 1.15
  const fGrad = ctx.createLinearGradient(
    mid.x + mnx * gradSpan,
    mid.y + mny * gradSpan,
    mid.x - mnx * gradSpan,
    mid.y - mny * gradSpan,
  )
  fGrad.addColorStop(0, isThumb ? '#F3F3F3' : '#EDEDED')
  fGrad.addColorStop(0.28, '#C8C8C8')
  fGrad.addColorStop(0.68, '#6E6E6E')
  fGrad.addColorStop(1, '#202020')
  ctx.fillStyle = fGrad
  ctx.fill()

  // Subtle dorsal knuckle highlight over PIP without any outline
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.clip()
  const pipSpot = evalQuadSpline(p0, p1, p2, 0.42)
  const pipHighlight = ctx.createRadialGradient(
    pipSpot.x + mnx * 1.5,
    pipSpot.y + mny * 1.5,
    0.5,
    pipSpot.x + mnx * 1.5,
    pipSpot.y + mny * 1.5,
    r1 * 1.4,
  )
  pipHighlight.addColorStop(0, 'rgba(255, 255, 255, 0.32)')
  pipHighlight.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = pipHighlight
  ctx.fillRect(
    Math.min(x0, x2) - 20,
    Math.min(y0, y2) - 20,
    Math.abs(x2 - x0) + 40,
    Math.abs(y2 - y0) + 40,
  )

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
  ctx.rotate(side === 'left' ? -0.03 : 0.03)

  // Deepest plane fingers first so upper fingers cast soft shadow separation
  drawPhotorealFinger(
    ctx,
    {
      x0: s * 46,
      y0: 13.5,
      x1: s * 68,
      y1: 18 + spreadFactor * 1.4,
      x2: s * 88,
      y2: 22.5 + spreadFactor * 2.0,
      r0: 5.7,
      r1: 4.8,
      r2: 4.0,
      rTip: 3.8,
    },
    false,
    0.34,
  )
  drawPhotorealFinger(
    ctx,
    {
      x0: s * 52,
      y0: 5.5,
      x1: s * 78,
      y1: 7.5 + spreadFactor * 0.8,
      x2: s * 105,
      y2: 11 + spreadFactor * 1.2,
      r0: 6.3,
      r1: 5.3,
      r2: 4.4,
      rTip: 4.2,
    },
    false,
    0.4,
  )

  // Anatomically contoured palm bridging seamlessly from wrist (-15 .. +16)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(-s * 4, -15)
  ctx.bezierCurveTo(s * 18, -20, s * 42, -21, s * 60, -17)
  ctx.bezierCurveTo(s * 67, -5, s * 65, 11, s * 54, 19)
  ctx.bezierCurveTo(s * 34, 24, s * 14, 21, -s * 4, 16)
  ctx.closePath()

  const palmGrad = ctx.createLinearGradient(0, -22, 0, 24)
  palmGrad.addColorStop(0, '#EFEFEF')
  palmGrad.addColorStop(0.28, '#C8C8C8')
  palmGrad.addColorStop(0.65, '#727272')
  palmGrad.addColorStop(1, '#202020')
  ctx.fillStyle = palmGrad
  ctx.fill()

  ctx.clip()

  // Raised sunlit thenar muscle pad at thumb base & concave central palmar shadow
  const thenarLight = ctx.createRadialGradient(s * 22, -7, 2, s * 22, -7, 22)
  thenarLight.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
  thenarLight.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = thenarLight
  ctx.fillRect(-20, -30, 100, 70)

  const palmCup = ctx.createRadialGradient(s * 38, 3, 2, s * 38, 3, 22)
  palmCup.addColorStop(0, 'rgba(22, 22, 22, 0.30)')
  palmCup.addColorStop(1, 'rgba(22, 22, 22, 0)')
  ctx.fillStyle = palmCup
  ctx.fillRect(-20, -30, 100, 70)
  ctx.restore()

  // Upper plane Middle, Index & Opposable Thumb casting soft shadows downward
  drawPhotorealFinger(
    ctx,
    {
      x0: s * 57,
      y0: -4,
      x1: s * 87,
      y1: -5,
      x2: s * 116,
      y2: -2.5,
      r0: 6.7,
      r1: 5.6,
      r2: 4.7,
      rTip: 4.5,
    },
    false,
    0.44,
  )
  drawPhotorealFinger(
    ctx,
    {
      x0: s * 55,
      y0: -13,
      x1: s * 82,
      y1: -16 - spreadFactor * 1.1,
      x2: s * 107,
      y2: -17.5 - spreadFactor * 1.5,
      r0: 6.6,
      r1: 5.5,
      r2: 4.5,
      rTip: 4.3,
    },
    false,
    0.46,
  )
  drawPhotorealFinger(
    ctx,
    {
      x0: s * 18,
      y0: -12,
      x1: s * 43,
      y1: -27 - spreadFactor * 1.2,
      x2: s * 69,
      y2: -34 - spreadFactor * 1.6,
      r0: 8.6,
      r1: 6.9,
      r2: 5.5,
      rTip: 5.2,
    },
    true,
    0.45,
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

  // 1. Right Hand Palm & Dorsal Saddle (background layer)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(64, -15.5)
  ctx.bezierCurveTo(36, -22, 6, -24, -16, -16)
  ctx.bezierCurveTo(-23, -3, -21, 14, -7, 23)
  ctx.bezierCurveTo(18, 27, 42, 22, 64, 16.5)
  ctx.closePath()
  const rightPalmGrad = ctx.createLinearGradient(0, -23, 0, 26)
  rightPalmGrad.addColorStop(0, '#E4E4E4')
  rightPalmGrad.addColorStop(0.32, '#B6B6B6')
  rightPalmGrad.addColorStop(0.7, '#646464')
  rightPalmGrad.addColorStop(1, '#1E1E1E')
  ctx.fillStyle = rightPalmGrad
  ctx.fill()

  // Right thumb wrapping behind Left's thumb web
  drawPhotorealFinger(
    ctx,
    {
      x0: 26,
      y0: -16,
      x1: 5,
      y1: -30,
      x2: -14,
      y2: -31 + curl * 5,
      r0: 8.2,
      r1: 6.6,
      r2: 5.2,
      rTip: 5.0,
    },
    true,
    0.35,
  )
  ctx.restore()

  // 2. Right's 4 fingers gripping tightly around Left's lower palm heel (soft chiaroscuro pads)
  const lowerCurlShift = lerp(11, 0, curl)
  for (let i = 0; i < 4; i += 1) {
    const fx = -26 + i * 10.5
    const fy = 20.5 + Math.sin(i * 0.7) * 1.8 + lowerCurlShift * 0.4
    ctx.save()
    ctx.shadowColor = 'rgba(12, 12, 12, 0.52)'
    ctx.shadowBlur = 4
    ctx.shadowOffsetY = 1.5
    ctx.beginPath()
    ctx.ellipse(fx, fy, 5.8, 9.6, 0.25, 0, Math.PI * 2)
    const tipGrad = ctx.createLinearGradient(fx, fy - 9, fx, fy + 9)
    tipGrad.addColorStop(0, '#B8B8B8')
    tipGrad.addColorStop(0.42, '#6A6A6A')
    tipGrad.addColorStop(1, '#181818')
    ctx.fillStyle = tipGrad
    ctx.fill()
    ctx.restore()
  }

  // 3. Left Foreground Palm pressing flush palm-to-palm
  ctx.save()
  ctx.shadowColor = 'rgba(10, 10, 10, 0.42)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetX = 3
  ctx.beginPath()
  ctx.moveTo(-64, -15.5)
  ctx.bezierCurveTo(-34, -22, -4, -22, 17, -17)
  ctx.bezierCurveTo(25, -4, 23, 14, 9, 22)
  ctx.bezierCurveTo(-15, 26, -40, 22, -64, 16.5)
  ctx.closePath()

  const leftPalmGrad = ctx.createLinearGradient(0, -23, 0, 25)
  leftPalmGrad.addColorStop(0, '#F0F0F0')
  leftPalmGrad.addColorStop(0.28, '#C8C8C8')
  leftPalmGrad.addColorStop(0.68, '#6C6C6C')
  leftPalmGrad.addColorStop(1, '#1C1C1C')
  ctx.fillStyle = leftPalmGrad
  ctx.fill()

  // Soft dorsal-saddle highlight on Left's foreground palm
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetX = 0
  ctx.clip()
  const dorsalSpot = ctx.createRadialGradient(-24, -7, 2, -24, -7, 30)
  dorsalSpot.addColorStop(0, 'rgba(255, 255, 255, 0.34)')
  dorsalSpot.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = dorsalSpot
  ctx.fillRect(-70, -30, 110, 70)
  ctx.restore()

  // 4. Left Hand's 4 Interlocking Fingers Wrapping Around Right Hand's Back (zero outlines — pure chiaroscuro shadow separation)
  const wrapExtend = lerp(16, 0, curl)
  const claspFingers = [
    { y: -14, len: 29, r: 5.9 },
    { y: -3.5, len: 32, r: 6.2 },
    { y: 6.8, len: 30, r: 5.8 },
    { y: 16.2, len: 25, r: 5.1 },
  ]
  for (let i = 0; i < claspFingers.length; i += 1) {
    const f = claspFingers[i]
    const xStart = 10 - i * 1.4
    const xMid = xStart + f.len * 0.55 + wrapExtend * 0.35
    const xTip = xStart + f.len * 0.92 + wrapExtend * 0.25

    drawPhotorealFinger(
      ctx,
      {
        x0: xStart,
        y0: f.y,
        x1: xMid,
        y1: f.y - 0.5,
        x2: xTip,
        y2: f.y + 1.2,
        r0: f.r,
        r1: f.r * 0.92,
        r2: f.r * 0.78,
        rTip: f.r * 0.74,
      },
      false,
      0.55,
    )
  }

  // 5. Left Thumb Locking Over the Opposite Thumb Web
  drawPhotorealFinger(
    ctx,
    {
      x0: -32,
      y0: -16,
      x1: -9,
      y1: -26 - lerp(5, 0, curl),
      x2: 17,
      y2: -22 - lerp(8, 0, curl),
      r0: 8.6,
      r1: 7.0,
      r2: 5.6,
      rTip: 5.3,
    },
    true,
    0.56,
  )

  ctx.restore()
}

/**
 * Renders full-length chiaroscuro grayscale left and right arms from vertical side edges
 * (y ≈ 44vh — well below 25vh) down into centered clasped handshake (y ≈ 69vh).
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
    hoverLeft,
    hoverRight,
    hoverCenter,
    floatPhase,
    sweepProgress,
    reduced,
  } = params

  ctx.clearRect(0, 0, cssW, cssH)

  const handScale = clamp(Math.min(cssW / 980, cssH / 640), 0.56, 1.24)
  const centerX = cssW * 0.5
  const shoulderY = cssH * 0.44
  const claspBaseY = cssH * 0.69
  const claspY = claspBaseY + dipOffsetY * handScale

  const shoulderScale = Math.max(handScale, 0.84)
  const edgeBleed = 70 * shoulderScale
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

  const leftPull = Math.max(hoverLeft, hoverCenter) * 14 * handScale
  const rightPull = Math.max(hoverRight, hoverCenter) * 14 * handScale
  const claspWristDist = 62 * handScale
  const reachFactor = smoothstep(0, 0.72, claspT)

  const leftWrist: Point2D = {
    x:
      centerX -
      lerp(132 * handScale - leftPull, claspWristDist, reachFactor) +
      leftBreathX -
      edgeSlide,
    y: lerp(claspBaseY - 4 * handScale, claspY - 1 * handScale, reachFactor) + leftBreathY,
  }
  const rightWrist: Point2D = {
    x:
      centerX +
      lerp(132 * handScale - rightPull, claspWristDist, reachFactor) +
      rightBreathX +
      edgeSlide,
    y: lerp(claspBaseY - 4 * handScale, claspY + 1 * handScale, reachFactor) + rightBreathY,
  }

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

  drawPhotorealFullArm(ctx, 'right', rightShoulder, rightElbow, rightWrist, handScale, true)
  drawPhotorealFullArm(ctx, 'left', leftShoulder, leftElbow, leftWrist, handScale, false)

  if (openAlpha > 0.01) {
    const spreadFactor = 1 - smoothstep(0.1, 0.6, claspT)
    ctx.save()
    ctx.globalAlpha = openAlpha
    drawOpenReachHand(ctx, 'right', rightWrist, handScale, spreadFactor)
    drawOpenReachHand(ctx, 'left', leftWrist, handScale, spreadFactor)
    ctx.restore()
  }

  if (claspAlpha > 0.01) {
    const curlAmount = smoothstep(0.22, 0.98, claspT)
    ctx.save()
    ctx.globalAlpha = claspAlpha
    drawClaspedHandshakeCluster(ctx, { x: centerX, y: claspY }, handScale, curlAmount)
    ctx.restore()
  }

  const bandTop = Math.max(0, Math.floor(shoulderY - 72 * shoulderScale))
  const bandBottom = Math.min(cssH, Math.ceil(claspBaseY + 75 * shoulderScale))

  return {
    claspCenterX: centerX,
    claspCenterY: claspY,
    scale: handScale,
    bandTop,
    bandBottom,
  }
}
