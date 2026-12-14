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

/**
 * Exact solver for CSS `cubic-bezier(0.22, 1, 0.36, 1)` so inward glides match
 * hardware-accelerated UI curves frame-for-frame.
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

function drawSleeveAndForearm(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  wristX: number,
  wristY: number,
): void {
  const s = side === 'left' ? 1 : -1
  const cuffX = wristX - s * 102
  const edgeX = wristX - s * 295

  // 1. Bare tapered forearm with cylindrical 3D monochrome gradient & wrist tendons
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cuffX + s * 6, wristY - 27)
  ctx.bezierCurveTo(
    wristX - s * 62,
    wristY - 24,
    wristX - s * 28,
    wristY - 19,
    wristX + s * 4,
    wristY - 18,
  )
  ctx.lineTo(wristX + s * 4, wristY + 19)
  ctx.bezierCurveTo(
    wristX - s * 28,
    wristY + 21,
    wristX - s * 62,
    wristY + 26,
    cuffX + s * 6,
    wristY + 29,
  )
  ctx.closePath()

  const armGrad = ctx.createLinearGradient(0, wristY - 28, 0, wristY + 30)
  armGrad.addColorStop(0, '#DCDCDC')
  armGrad.addColorStop(0.28, '#B6B6B6')
  armGrad.addColorStop(0.68, '#6E6E6E')
  armGrad.addColorStop(1, '#262626')
  ctx.fillStyle = armGrad
  ctx.fill()

  // Subtle wrist flexor & ulnar styloid tendon shading lines
  ctx.strokeStyle = 'rgba(22, 22, 22, 0.34)'
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cuffX + s * 18, wristY + 4)
  ctx.quadraticCurveTo(wristX - s * 44, wristY + 3, wristX - s * 4, wristY + 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(24, 24, 24, 0.22)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(cuffX + s * 22, wristY - 8)
  ctx.quadraticCurveTo(wristX - s * 48, wristY - 7, wristX - s * 6, wristY - 6)
  ctx.stroke()

  // Subtle wrist crease occlusion
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.32)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(wristX - s * 3, wristY - 12)
  ctx.quadraticCurveTo(wristX - s * 6, wristY + 2, wristX - s * 1, wristY + 14)
  ctx.stroke()
  ctx.restore()

  // 2. Tailored sleeve cuff drapery casting subtle shadow onto bare wrist
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(edgeX, wristY - 35)
  ctx.bezierCurveTo(
    cuffX - s * 68,
    wristY - 33,
    cuffX - s * 20,
    wristY - 31,
    cuffX + s * 2,
    wristY - 29,
  )
  ctx.quadraticCurveTo(cuffX - s * 2, wristY, cuffX + s * 2, wristY + 31)
  ctx.bezierCurveTo(
    cuffX - s * 20,
    wristY + 33,
    cuffX - s * 68,
    wristY + 35,
    edgeX,
    wristY + 37,
  )
  ctx.closePath()

  const sleeveGrad = ctx.createLinearGradient(0, wristY - 36, 0, wristY + 36)
  sleeveGrad.addColorStop(0, '#AEAEAE')
  sleeveGrad.addColorStop(0.24, '#767676')
  sleeveGrad.addColorStop(0.7, '#343434')
  sleeveGrad.addColorStop(1, '#141414')
  ctx.fillStyle = sleeveGrad
  ctx.fill()

  // Folded cuff rim & crisp shadow edge
  ctx.strokeStyle = 'rgba(235, 235, 235, 0.45)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(cuffX - s * 10, wristY - 29)
  ctx.quadraticCurveTo(cuffX - s * 14, wristY, cuffX - s * 10, wristY + 31)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(12, 12, 12, 0.72)'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(cuffX + s * 2, wristY - 29)
  ctx.quadraticCurveTo(cuffX - s * 1, wristY, cuffX + s * 2, wristY + 31)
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
  const uy = ny * sign // points consistently "upward" (light side)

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
  grad.addColorStop(0, isThumb ? '#E4E4E4' : '#DCDCDC')
  grad.addColorStop(0.38, '#A6A6A6')
  grad.addColorStop(0.76, '#5A5A5A')
  grad.addColorStop(1, '#1E1E1E')
  ctx.fillStyle = grad
  ctx.fill()

  // Delicate bottom occlusion edge so stacked fingers stay sharply distinct
  ctx.strokeStyle = 'rgba(18, 18, 18, 0.55)'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.moveTo(x0 - ux * rBase, y0 - uy * rBase)
  ctx.quadraticCurveTo(x1 - ux * rMid, y1 - uy * rMid, x2 - ux * rTip, y2 - uy * rTip)
  ctx.stroke()

  // Subtle knuckle crease highlight near PIP joint
  ctx.strokeStyle = 'rgba(25, 25, 25, 0.25)'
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
  wristX: number,
  wristY: number,
  spreadFactor: number,
): void {
  const s = side === 'left' ? 1 : -1

  drawSleeveAndForearm(ctx, side, wristX, wristY)

  ctx.save()
  ctx.translate(wristX, wristY)
  ctx.rotate(side === 'left' ? -0.025 : 0.025)

  // Subtle pinky & ring first (slightly deeper plane)
  drawShadedFinger(ctx, {
    x0: s * 56,
    y0: 15,
    x1: s * 78,
    y1: 20 + spreadFactor * 1.5,
    x2: s * 98,
    y2: 24 + spreadFactor * 2.2,
    rBase: 6.2,
    rMid: 5.2,
    rTip: 4.1,
  })
  drawShadedFinger(ctx, {
    x0: s * 62,
    y0: 6,
    x1: s * 88,
    y1: 8 + spreadFactor * 0.8,
    x2: s * 114,
    y2: 11 + spreadFactor * 1.2,
    rBase: 6.8,
    rMid: 5.7,
    rTip: 4.5,
  })

  // Palm & muscular thenar/hypothenar pads
  ctx.beginPath()
  ctx.moveTo(0, -18)
  ctx.bezierCurveTo(s * 24, -22, s * 46, -24, s * 66, -20)
  ctx.bezierCurveTo(s * 74, -6, s * 72, 12, s * 60, 22)
  ctx.bezierCurveTo(s * 38, 28, s * 16, 24, 0, 19)
  ctx.closePath()

  const palmGrad = ctx.createLinearGradient(0, -24, 0, 28)
  palmGrad.addColorStop(0, '#DCDCDC')
  palmGrad.addColorStop(0.32, '#AAAAAA')
  palmGrad.addColorStop(0.7, '#646464')
  palmGrad.addColorStop(1, '#262626')
  ctx.fillStyle = palmGrad
  ctx.fill()

  // Soft palmar cup & crease shading
  const hollow = ctx.createRadialGradient(s * 38, 2, 2, s * 38, 2, 24)
  hollow.addColorStop(0, 'rgba(32, 32, 32, 0.34)')
  hollow.addColorStop(1, 'rgba(32, 32, 32, 0)')
  ctx.fillStyle = hollow
  ctx.beginPath()
  ctx.arc(s * 38, 2, 24, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(20, 20, 20, 0.28)'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(s * 28, -9)
  ctx.quadraticCurveTo(s * 44, -2, s * 58, 7)
  ctx.moveTo(s * 24, 4)
  ctx.quadraticCurveTo(s * 38, 12, s * 52, 14)
  ctx.stroke()

  // Middle & Index fingers on upper focal plane
  drawShadedFinger(ctx, {
    x0: s * 66,
    y0: -4,
    x1: s * 96,
    y1: -5,
    x2: s * 124,
    y2: -3,
    rBase: 7.2,
    rMid: 6.0,
    rTip: 4.8,
  })
  drawShadedFinger(ctx, {
    x0: s * 64,
    y0: -14,
    x1: s * 91,
    y1: -17 - spreadFactor * 1.2,
    x2: s * 116,
    y2: -18 - spreadFactor * 1.6,
    rBase: 7.1,
    rMid: 5.9,
    rTip: 4.6,
  })

  // Opposable thumb angled gracefully upward
  drawShadedFinger(
    ctx,
    {
      x0: s * 24,
      y0: -15,
      x1: s * 48,
      y1: -31 - spreadFactor * 1.4,
      x2: s * 76,
      y2: -38 - spreadFactor * 2.0,
      rBase: 9.0,
      rMid: 7.2,
      rTip: 5.6,
    },
    true,
  )

  ctx.restore()
}

function drawClaspedHandshake(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  curlAmount: number,
): void {
  ctx.save()
  ctx.translate(centerX, centerY)

  const curl = clamp(curlAmount, 0, 1)

  // Layer 1: Right Forearm & Palm (behind Left's clasping fingers)
  drawSleeveAndForearm(ctx, 'right', 66, 2)

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(68, -17)
  ctx.bezierCurveTo(38, -24, 6, -26, -16, -18)
  ctx.bezierCurveTo(-24, -4, -22, 16, -8, 25)
  ctx.bezierCurveTo(18, 29, 44, 24, 68, 19)
  ctx.closePath()
  const rightPalmGrad = ctx.createLinearGradient(0, -24, 0, 28)
  rightPalmGrad.addColorStop(0, '#CCCCCC')
  rightPalmGrad.addColorStop(0.45, '#828282')
  rightPalmGrad.addColorStop(1, '#262626')
  ctx.fillStyle = rightPalmGrad
  ctx.fill()

  // Right thumb rising slightly behind Left's thumb saddle
  drawShadedFinger(
    ctx,
    {
      x0: 28,
      y0: -17,
      x1: 6,
      y1: -32,
      x2: -14,
      y2: -34 + curl * 6,
      rBase: 8.6,
      rMid: 7.0,
      rTip: 5.4,
    },
    true,
  )
  ctx.restore()

  // Right hand's 4 fingers curling tightly beneath Left hand's lower palm heel
  const lowerCurlShift = lerp(12, 0, curl)
  for (let i = 0; i < 4; i += 1) {
    const fx = -28 + i * 11
    const fy = 22 + Math.sin(i * 0.7) * 2 + lowerCurlShift * 0.4
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(fx, fy, 6.2, 10.5, 0.25, 0, Math.PI * 2)
    const tipGrad = ctx.createLinearGradient(fx, fy - 10, fx, fy + 10)
    tipGrad.addColorStop(0, '#9A9A9A')
    tipGrad.addColorStop(0.5, '#525252')
    tipGrad.addColorStop(1, '#191919')
    ctx.fillStyle = tipGrad
    ctx.fill()
    ctx.strokeStyle = 'rgba(14, 14, 14, 0.72)'
    ctx.lineWidth = 1.3
    ctx.stroke()
    ctx.restore()
  }

  // Layer 2: Left Forearm & Foreground Palm pressing palm-to-palm
  drawSleeveAndForearm(ctx, 'left', -66, -1)

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(-68, -19)
  ctx.bezierCurveTo(-36, -24, -4, -24, 18, -19)
  ctx.bezierCurveTo(26, -5, 24, 15, 10, 24)
  ctx.bezierCurveTo(-16, 28, -42, 24, -68, 19)
  ctx.closePath()

  const leftPalmGrad = ctx.createLinearGradient(0, -24, 0, 27)
  leftPalmGrad.addColorStop(0, '#E0E0E0')
  leftPalmGrad.addColorStop(0.32, '#AEAEAE')
  leftPalmGrad.addColorStop(0.72, '#626262')
  leftPalmGrad.addColorStop(1, '#222222')
  ctx.fillStyle = leftPalmGrad
  ctx.fill()

  // Contact occlusion shadow along the clasped palm seam
  ctx.strokeStyle = 'rgba(15, 15, 15, 0.45)'
  ctx.lineWidth = 2.0
  ctx.beginPath()
  ctx.moveTo(-18, -14)
  ctx.quadraticCurveTo(2, 4, -8, 22)
  ctx.stroke()
  ctx.restore()

  // Layer 3: Left Hand's 4 Interlocking Fingers Wrapping Around Right Hand's Back
  const wrapExtend = lerp(18, 0, curl)
  const claspFingers = [
    { y: -15, len: 31, r: 6.4 },
    { y: -4, len: 34, r: 6.7 },
    { y: 7, len: 32, r: 6.3 },
    { y: 17, len: 27, r: 5.5 },
  ]
  for (let i = 0; i < claspFingers.length; i += 1) {
    const f = claspFingers[i]
    const xStart = 12 - i * 1.5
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

    // Crisp dark shadow groove separating wrapped knuckles
    ctx.strokeStyle = 'rgba(14, 14, 14, 0.72)'
    ctx.lineWidth = 1.4
    ctx.stroke()

    // Subtle dorsal knuckle highlight crease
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
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 3
  drawShadedFinger(
    ctx,
    {
      x0: -34,
      y0: -17,
      x1: -10,
      y1: -28 - lerp(6, 0, curl),
      x2: 18,
      y2: -24 - lerp(9, 0, curl),
      rBase: 9.2,
      rMid: 7.5,
      rTip: 5.8,
    },
    true,
  )
  ctx.restore()

  ctx.restore()
}

/**
 * Draws detailed, anatomically proportioned monochrome hands onto an offscreen grayscale
 * canvas for variable-radius halftone dot sampling.
 */
export function renderOffscreenHandshakeGrayscale(
  ctx: CanvasRenderingContext2D,
  params: HandshakeRenderParams,
): { claspCenterX: number; claspCenterY: number; scale: number } {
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

  const scale = Math.min(cssH / 220, cssW / 860)
  const centerX = cssW * 0.5
  const centerY = cssH * 0.5
  const sweepOutX = (1 - sweepProgress) * 235

  const openAlpha = 1 - smoothstep(0.28, 0.68, claspT)
  const claspAlpha = smoothstep(0.24, 0.66, claspT)

  ctx.save()
  ctx.translate(centerX, centerY)
  ctx.scale(scale, scale)

  // 1. Open Reach Pose (glides inward toward center as claspT approaches clasp)
  if (openAlpha > 0.01) {
    const breathAmp = (1 - smoothstep(0, 0.45, claspT)) * (reduced ? 0 : 1)
    const leftBreathX = Math.sin(floatPhase * 1.15) * 4.5 * breathAmp
    const leftBreathY = Math.sin(floatPhase * 0.9 + 0.5) * 2.5 * breathAmp
    const rightBreathX = -Math.sin(floatPhase * 1.15 + 0.8) * 4.5 * breathAmp
    const rightBreathY = Math.sin(floatPhase * 0.9 + 1.6) * 2.5 * breathAmp

    const reachDist = lerp(150 - hoverPull * 16, 72, smoothstep(0, 0.72, claspT))
    const spreadFactor = 1 - smoothstep(0.1, 0.6, claspT)

    ctx.save()
    ctx.globalAlpha = openAlpha
    drawOpenReachHand(
      ctx,
      'left',
      -reachDist + leftBreathX - sweepOutX,
      leftBreathY,
      spreadFactor,
    )
    drawOpenReachHand(
      ctx,
      'right',
      reachDist + rightBreathX + sweepOutX,
      rightBreathY,
      spreadFactor,
    )
    ctx.restore()
  }

  // 2. Clasped Handshake Pose (interlocking thumbs + wrapping fingers + single natural dip)
  if (claspAlpha > 0.01) {
    const curlAmount = smoothstep(0.22, 0.98, claspT)
    ctx.save()
    ctx.globalAlpha = claspAlpha
    drawClaspedHandshake(ctx, 0, dipOffsetY, curlAmount)
    ctx.restore()
  }

  ctx.restore()

  return {
    claspCenterX: centerX,
    claspCenterY: centerY + dipOffsetY * scale,
    scale,
  }
}
