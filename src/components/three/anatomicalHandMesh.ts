import * as THREE from 'three'

export type Handedness = 'left' | 'right'

export interface FingerJointChain {
  mcp: THREE.Group
  pip: THREE.Group
  dip: THREE.Group
  tipMarker: THREE.Object3D
  baseMcpFlex: number
  basePipFlex: number
  baseDipFlex: number
  baseSplayZ: number
  phaseOffset: number
}

export interface ThumbJointChain {
  cmc: THREE.Group
  mcp: THREE.Group
  ip: THREE.Group
  baseAbductZ: number
  basePalmarAngleY: number
  baseCmcFlex: number
  baseMcpFlex: number
  baseIpFlex: number
  phaseOffset: number
}

export interface ArticulatedHandRig {
  root: THREE.Group
  wristPivot: THREE.Group
  handedness: Handedness
  fingers: {
    index: FingerJointChain
    middle: FingerJointChain
    ring: FingerJointChain
    pinky: FingerJointChain
  }
  thumb: ThumbJointChain
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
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
 * Generates an indexed BufferGeometry lofted along +Y from y=yStart to y=yEnd,
 * with closed end caps and custom cross-sectional surface sampling.
 */
function buildLoftedSurface(
  yStart: number,
  yEnd: number,
  ySegments: number,
  radialSegments: number,
  samplePoint: (
    u: number,
    theta: number,
    y: number,
  ) => [number, number, number],
  flipWinding = false,
): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []
  const ringStride = radialSegments + 1

  for (let iy = 0; iy <= ySegments; iy++) {
    const u = iy / ySegments
    const y = yStart + (yEnd - yStart) * u
    for (let it = 0; it <= radialSegments; it++) {
      const theta = (it / radialSegments) * Math.PI * 2
      const [px, py, pz] = samplePoint(u, theta, y)
      positions.push(px, py, pz)
    }
  }

  for (let iy = 0; iy < ySegments; iy++) {
    for (let it = 0; it < radialSegments; it++) {
      const a = iy * ringStride + it
      const b = a + 1
      const c = (iy + 1) * ringStride + it
      const d = c + 1
      if (flipWinding) {
        indices.push(a, b, c)
        indices.push(b, d, c)
      } else {
        indices.push(a, c, b)
        indices.push(b, c, d)
      }
    }
  }

  // Close bottom cap
  const bottomCenterIdx = positions.length / 3
  let bx = 0
  let by = 0
  let bz = 0
  for (let it = 0; it < radialSegments; it++) {
    bx += positions[it * 3]
    by += positions[it * 3 + 1]
    bz += positions[it * 3 + 2]
  }
  positions.push(bx / radialSegments, by / radialSegments, bz / radialSegments)
  for (let it = 0; it < radialSegments; it++) {
    if (flipWinding) {
      indices.push(bottomCenterIdx, it + 1, it)
    } else {
      indices.push(bottomCenterIdx, it, it + 1)
    }
  }

  // Close top cap
  const topOffset = ySegments * ringStride
  const topCenterIdx = positions.length / 3
  let tx = 0
  let ty = 0
  let tz = 0
  for (let it = 0; it < radialSegments; it++) {
    const idx = (topOffset + it) * 3
    tx += positions[idx]
    ty += positions[idx + 1]
    tz += positions[idx + 2]
  }
  positions.push(tx / radialSegments, ty / radialSegments, tz / radialSegments)
  for (let it = 0; it < radialSegments; it++) {
    if (flipWinding) {
      indices.push(topCenterIdx, topOffset + it, topOffset + it + 1)
    } else {
      indices.push(topCenterIdx, topOffset + it + 1, topOffset + it)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/**
 * Builds the continuous sculpted Forearm + Draped Sleeve Cuff + Wrist + Palm mesh.
 * Local coordinates:
 * - Y: -2.25 (sleeve cuff) -> 0.0 (wrist crease) -> +1.0 (knuckle crown), palm width:length ~= 1:1.15.
 * - +Z: Dorsal surface (tendons & knuckle domes), -Z: Volar palm (thenar/hypothenar pads & hollow).
 * - Radial (thumb side): +X for 'left' hand, -X for 'right' hand.
 */
function createSculptedForearmPalmGeometry(
  handedness: Handedness,
): THREE.BufferGeometry {
  const mirrorSign = handedness === 'left' ? 1 : -1

  return buildLoftedSurface(
    -3.2,
    1.0,
    64,
    48,
    (u, theta, y) => {
      const cosT = Math.cos(theta)
      const sinT = Math.sin(theta)
      const normX = cosT // +1 radial if left hand, -1 ulnar; flipped via mirrorSign

      let halfW = 0.255
      let halfD = 0.205
      let yOut = y
      let zOffset = 0
      let xOffset = 0

      if (y < 0) {
        // Forearm tapering gently toward slender wrist + sculpted sleeve cuff fold near y=-1.35
        const forearmT = clamp((-y) / 3.2, 0, 1) // 0 at wrist, 1 at far forearm
        halfW = 0.255 + forearmT * 0.19
        halfD = 0.178 + forearmT * 0.165

        // Classical soft folded sleeve cuff drapery ridge around y = -1.25 .. -1.45
        const cuffOuter = gaussian(y, -1.36, 0.22)
        const cuffLip = gaussian(y, -1.18, 0.075)
        const cuffCrease = -gaussian(y, -1.24, 0.045)
        const pleat =
          0.016 * Math.sin(theta * 3 + 0.6) + 0.01 * Math.cos(theta * 5 - 0.4)
        const cuffRelief =
          cuffOuter * (0.042 + pleat) + cuffLip * 0.026 + cuffCrease * 0.022
        halfW += cuffRelief
        halfD += cuffRelief * 0.92

        // Subtle ulnar styloid bone prominence near y = -0.06 on pinky edge
        const styloid =
          gaussian(y, -0.06, 0.11) * Math.max(0, -cosT) * Math.max(0, sinT)
        halfD += styloid * 0.028
      } else {
        // Palm zone: y in [0, 1.0], palmWidth = 0.87 (halfW ~ 0.435) -> width:length = 1:1.15
        const palmT = clamp(y, 0, 1)
        const widen = smoothstep(0.0, 0.72, palmT)
        const distalTaper = 1 - 0.16 * smoothstep(0.84, 1.0, palmT)
        halfW = (0.255 + 0.185 * widen) * distalTaper

        // Palmar thickness stays supportive up to MCP knuckle arch so phalanx sockets blend smoothly
        halfD = (0.175 - 0.018 * smoothstep(0.55, 1.0, palmT)) * distalTaper

        // Oblique human knuckle crown: index side stays higher, pinky side curves gracefully shorter
        const ulnarDrop = -cosT * 0.5 + 0.5 // 0 on radial (thumb), 1 on ulnar (pinky)
        yOut -= smoothstep(0.55, 1.0, palmT) * ulnarDrop * 0.145

        // Transverse dorsal arch (+Z side arches convex across metacarpals)
        if (sinT > 0) {
          const archDome =
            (1 - normX * normX * 0.75) * smoothstep(0.15, 0.85, palmT)
          zOffset += archDome * 0.038 * sinT

          // 4 delicate extensor tendon ridges fanning toward MCP knuckles
          const radialPos = clamp((cosT + 0.85) / 1.7, 0, 1)
          const ridgeEnv =
            gaussian(radialPos, 0.82, 0.075) +
            gaussian(radialPos, 0.6, 0.075) +
            gaussian(radialPos, 0.37, 0.075) +
            gaussian(radialPos, 0.14, 0.07)
          const tendonZone =
            smoothstep(0.08, 0.35, palmT) * (1 - smoothstep(0.8, 0.98, palmT))
          zOffset += ridgeEnv * tendonZone * 0.018 * sinT

          // 4 subtle MCP knuckle mounds along distal palm edge
          const knuckleBand = gaussian(palmT, 0.89, 0.08)
          zOffset += ridgeEnv * knuckleBand * 0.022 * sinT
        } else {
          // Volar palm sculpting (-Z side): Thenar eminence, Hypothenar heel, and concave central hollow
          const palmDepthStrength = -sinT

          // Thenar eminence muscle pad at radial thumb base
          const thenarBulge =
            gaussian(cosT, 0.58, 0.34) * gaussian(palmT, 0.32, 0.24)
          // Hypothenar muscle pad along ulnar heel
          const hypothenarBulge =
            gaussian(cosT, -0.68, 0.28) * gaussian(palmT, 0.38, 0.3)
          // Central palmar cup shadow hollow
          const centralHollow =
            gaussian(cosT, -0.05, 0.42) * gaussian(palmT, 0.54, 0.24)

          zOffset -=
            (thenarBulge * 0.095 + hypothenarBulge * 0.055) * palmDepthStrength
          zOffset += centralHollow * 0.045 * palmDepthStrength
        }

        // Gentle radial thumb-web flare on radial side near mid-lower palm
        xOffset += 0.025 * smoothstep(0.15, 0.5, palmT) * (1 - palmT * 0.4)
      }

      // Smooth rounded tip closure only right at u=1
      const tipPinch = 1 - 0.55 * Math.pow(smoothstep(0.95, 1.0, u), 2)
      const lx = (cosT * halfW + xOffset) * mirrorSign * tipPinch
      const lz = sinT * halfD * tipPinch + zOffset

      return [lx, yOut, lz]
    },
    mirrorSign < 0,
  )
}

/**
 * Builds a single organic tapered human phalanx or thumb segment anchored at pivot y=0.
 * Includes a seamless spherical base socket (y in [-rBase*0.65 .. 0]) so joint flexion
 * stays continuous, natural mid-shaft taper, slight condyle flare, and a flat volar pad +
 * delicate dorsal nail rim when isDistal=true.
 */
function createPhalanxGeometry(
  length: number,
  rBase: number,
  rTip: number,
  isDistal: boolean,
): THREE.BufferGeometry {
  const yStart = -rBase * 0.62
  const yEnd = length + (isDistal ? rTip * 0.72 : rTip * 0.56)

  return buildLoftedSurface(
    yStart,
    yEnd,
    26,
    24,
    (_u, theta, y) => {
      const cosT = Math.cos(theta)
      const sinT = Math.sin(theta)
      const t = clamp(y / length, 0, 1)

      let radius = rBase + (rTip - rBase) * smoothstep(0, 1, t)

      // Smooth spherical rounding at proximal socket and distal end/tip
      if (y < 0) {
        const capRatio = clamp(-y / (rBase * 0.66), 0, 1)
        radius *= Math.sqrt(Math.max(0.06, 1 - capRatio * capRatio * 0.9))
      } else if (y > length) {
        const capLen = isDistal ? rTip * 0.78 : rTip * 0.62
        const capRatio = clamp((y - length) / capLen, 0, 1)
        radius *= Math.sqrt(Math.max(0.05, 1 - capRatio * capRatio * 0.92))
      } else {
        // Subtle hourglass waist in mid-shaft & gentle IP condyle bulge at ends
        const waist = Math.sin(t * Math.PI)
        radius *= 1 - 0.065 * waist
      }

      // Slightly wider laterally than dorso-palmar depth
      const rx = radius * 1.08
      let rz = radius * 0.92

      // Distal phalanx sculpting: slightly fuller finger pad on -Z, subtle recessed nail bed on +Z
      let zShift = 0
      if (isDistal) {
        if (sinT < 0) {
          const pad = gaussian(t, 0.62, 0.28)
          zShift -= pad * radius * 0.14 * -sinT
        } else if (t > 0.44 && Math.abs(cosT) < 0.72) {
          // Subtle dorsal nail plate step + rim so Sobel edge pass catches the nail line
          const nailWall = gaussian(t, 0.48, 0.045)
          const nailBed = smoothstep(0.47, 0.56, t) * (1 - smoothstep(0.9, 1.0, t))
          zShift -= nailWall * radius * 0.09
          rz += nailBed * radius * 0.05
        }
      }

      return [cosT * rx, y, sinT * rz + zShift]
    },
    false,
  )
}

/**
 * Builds an articulated 3-segment finger attached at its MCP knuckle pivot.
 */
function buildArticulatedFinger(
  lengths: readonly [number, number, number],
  radii: readonly [number, number, number, number],
  material: THREE.Material,
  pose: {
    mcpPos: [number, number, number]
    splayZ: number
    mcpFlex: number
    pipFlex: number
    dipFlex: number
    phaseOffset: number
  },
): FingerJointChain {
  const [l1, l2, l3] = lengths
  const [r0, r1, r2, r3] = radii

  const mcp = new THREE.Group()
  mcp.position.set(pose.mcpPos[0], pose.mcpPos[1], pose.mcpPos[2])
  mcp.rotation.z = pose.splayZ
  mcp.rotation.x = -pose.mcpFlex

  const proxMesh = new THREE.Mesh(
    createPhalanxGeometry(l1, r0, r1, false),
    material,
  )
  proxMesh.castShadow = true
  proxMesh.receiveShadow = true
  mcp.add(proxMesh)

  const pip = new THREE.Group()
  pip.position.set(0, l1, 0)
  pip.rotation.x = -pose.pipFlex
  mcp.add(pip)

  const midMesh = new THREE.Mesh(
    createPhalanxGeometry(l2, r1, r2, false),
    material,
  )
  midMesh.castShadow = true
  midMesh.receiveShadow = true
  pip.add(midMesh)

  const dip = new THREE.Group()
  dip.position.set(0, l2, 0)
  dip.rotation.x = -pose.dipFlex
  pip.add(dip)

  const distMesh = new THREE.Mesh(
    createPhalanxGeometry(l3, r2, r3, true),
    material,
  )
  distMesh.castShadow = true
  distMesh.receiveShadow = true
  dip.add(distMesh)

  const tipMarker = new THREE.Object3D()
  tipMarker.position.set(0, l3 + r3 * 0.72, 0)
  dip.add(tipMarker)

  return {
    mcp,
    pip,
    dip,
    tipMarker,
    baseMcpFlex: pose.mcpFlex,
    basePipFlex: pose.pipFlex,
    baseDipFlex: pose.dipFlex,
    baseSplayZ: pose.splayZ,
    phaseOffset: pose.phaseOffset,
  }
}

/**
 * Builds an opposable 3-joint thumb (CMC metacarpal, MCP proximal, IP distal).
 */
function buildArticulatedThumb(
  handedness: Handedness,
  material: THREE.Material,
  pose: {
    abductZ: number
    palmarAngleY: number
    cmcFlex: number
    mcpFlex: number
    ipFlex: number
    phaseOffset: number
  },
): ThumbJointChain {
  const mirrorSign = handedness === 'left' ? 1 : -1

  const cmc = new THREE.Group()
  cmc.position.set(mirrorSign * 0.25, 0.24, -0.05)
  cmc.rotation.order = 'YXZ'
  cmc.rotation.z = mirrorSign * -pose.abductZ
  cmc.rotation.y = mirrorSign * pose.palmarAngleY
  cmc.rotation.x = -pose.cmcFlex

  const metaMesh = new THREE.Mesh(
    createPhalanxGeometry(0.35, 0.148, 0.106, false),
    material,
  )
  metaMesh.castShadow = true
  metaMesh.receiveShadow = true
  cmc.add(metaMesh)

  const mcp = new THREE.Group()
  mcp.position.set(0, 0.35, 0)
  mcp.rotation.x = -pose.mcpFlex
  cmc.add(mcp)

  const proxMesh = new THREE.Mesh(
    createPhalanxGeometry(0.28, 0.104, 0.088, false),
    material,
  )
  proxMesh.castShadow = true
  proxMesh.receiveShadow = true
  mcp.add(proxMesh)

  const ip = new THREE.Group()
  ip.position.set(0, 0.28, 0)
  ip.rotation.x = -pose.ipFlex
  mcp.add(ip)

  const distMesh = new THREE.Mesh(
    createPhalanxGeometry(0.23, 0.088, 0.072, true),
    material,
  )
  distMesh.castShadow = true
  distMesh.receiveShadow = true
  ip.add(distMesh)

  return {
    cmc,
    mcp,
    ip,
    baseAbductZ: pose.abductZ,
    basePalmarAngleY: pose.palmarAngleY,
    baseCmcFlex: pose.cmcFlex,
    baseMcpFlex: pose.mcpFlex,
    baseIpFlex: pose.ipFlex,
    phaseOffset: pose.phaseOffset,
  }
}

/**
 * Constructs a complete, articulated 3D sculptural human hand rig (`left` or `right`)
 * with real anthropometric ratios (`Middle > Index ≈ Ring > Pinky`, `palm width:length ~= 1:1.15`).
 */
export function createArticulatedHandRig(
  handedness: Handedness,
  material: THREE.Material,
): ArticulatedHandRig {
  const isLeft = handedness === 'left'
  const mirrorSign = isLeft ? 1 : -1

  const root = new THREE.Group()
  const wristPivot = new THREE.Group()
  root.add(wristPivot)

  const palmMesh = new THREE.Mesh(
    createSculptedForearmPalmGeometry(handedness),
    material,
  )
  palmMesh.castShadow = true
  palmMesh.receiveShadow = true
  wristPivot.add(palmMesh)

  // Hand poses tuned specifically for the classical reaching composition:
  // - Left ("Brands"): palm tilted slightly inward, index & middle reaching, ring & pinky gently curled
  // - Right ("Clubs"): dorsal/side receptive Creation-of-Adam arch, index extended, remaining staggered
  const index = buildArticulatedFinger(
    [0.42, 0.25, 0.19], // total 0.86
    [0.095, 0.078, 0.066, 0.055],
    material,
    {
      mcpPos: [mirrorSign * 0.265, 0.94, 0.015],
      splayZ: mirrorSign * -0.05,
      mcpFlex: isLeft ? 0.09 : 0.07,
      pipFlex: isLeft ? 0.11 : 0.08,
      dipFlex: isLeft ? 0.06 : 0.05,
      phaseOffset: isLeft ? 0.0 : 0.6,
    },
  )

  const middle = buildArticulatedFinger(
    [0.46, 0.28, 0.21], // total 0.95 (longest)
    [0.098, 0.081, 0.068, 0.057],
    material,
    {
      mcpPos: [mirrorSign * 0.09, 0.955, 0.028],
      splayZ: mirrorSign * 0.004,
      mcpFlex: isLeft ? 0.15 : 0.26,
      pipFlex: isLeft ? 0.16 : 0.34,
      dipFlex: isLeft ? 0.09 : 0.18,
      phaseOffset: isLeft ? 0.55 : 1.15,
    },
  )

  const ring = buildArticulatedFinger(
    [0.41, 0.25, 0.19], // total 0.85 (~equal to index)
    [0.091, 0.075, 0.063, 0.053],
    material,
    {
      mcpPos: [mirrorSign * -0.095, 0.9, 0.016],
      splayZ: mirrorSign * 0.038,
      mcpFlex: isLeft ? 0.31 : 0.42,
      pipFlex: isLeft ? 0.4 : 0.5,
      dipFlex: isLeft ? 0.22 : 0.28,
      phaseOffset: isLeft ? 1.1 : 1.7,
    },
  )

  const pinky = buildArticulatedFinger(
    [0.32, 0.18, 0.16], // total 0.66
    [0.081, 0.066, 0.055, 0.047],
    material,
    {
      mcpPos: [mirrorSign * -0.265, 0.82, -0.008],
      splayZ: mirrorSign * 0.075,
      mcpFlex: isLeft ? 0.42 : 0.54,
      pipFlex: isLeft ? 0.5 : 0.64,
      dipFlex: isLeft ? 0.28 : 0.34,
      phaseOffset: isLeft ? 1.65 : 2.25,
    },
  )

  const thumb = buildArticulatedThumb(handedness, material, {
    abductZ: isLeft ? 0.54 : 0.52,
    palmarAngleY: isLeft ? 0.44 : 0.44,
    cmcFlex: isLeft ? 0.22 : 0.2,
    mcpFlex: isLeft ? 0.18 : 0.16,
    ipFlex: isLeft ? 0.22 : 0.18,
    phaseOffset: isLeft ? 0.85 : 1.45,
  })

  wristPivot.add(
    index.mcp,
    middle.mcp,
    ring.mcp,
    pinky.mcp,
    thumb.cmc,
  )

  return {
    root,
    wristPivot,
    handedness,
    fingers: { index, middle, ring, pinky },
    thumb,
  }
}

/**
 * Applies smooth autonomous joint-flexing/extending motion, hover responsiveness,
 * poised reach extension (`connectReach`), and firm clasped handshake grip (`handshakeGrip`).
 */
export function updateArticulatedHandAnimation(
  rig: ArticulatedHandRig,
  timeSec: number,
  hoverAmount: number,
  reducedMotion: boolean,
  connectReach = 0,
  handshakeGrip = 0,
): void {
  const { index, middle, ring, pinky } = rig.fingers
  const chains = [index, middle, ring, pinky]
  const isLeft = rig.handedness === 'left'
  const mirrorSign = isLeft ? 1 : -1

  // Gentle hover extension so fingers reach a fraction closer on focus/hover
  const hoverRelax = hoverAmount * 0.1
  const idleAmp = reducedMotion
    ? 0
    : clamp(1 - Math.max(connectReach, handshakeGrip), 0, 1)

  const gripMcp = isLeft ? [0.44, 0.54, 0.62, 0.7] : [0.54, 0.64, 0.7, 0.76]
  const gripPip = isLeft ? [0.74, 0.86, 0.94, 1.0] : [0.84, 0.94, 1.0, 1.06]
  const gripDip = isLeft ? [0.44, 0.52, 0.56, 0.6] : [0.5, 0.56, 0.6, 0.64]

  for (let i = 0; i < chains.length; i++) {
    const f = chains[i]
    const waveA = Math.sin(timeSec * 1.15 + f.phaseOffset) * 0.065 * idleAmp
    const waveB =
      Math.sin(timeSec * 1.15 + f.phaseOffset - 0.5) * 0.085 * idleAmp
    const waveC =
      Math.sin(timeSec * 1.15 + f.phaseOffset - 0.9) * 0.055 * idleAmp

    let mcpTarget = Math.max(0.04, f.baseMcpFlex + waveA - hoverRelax * 0.6)
    let pipTarget = Math.max(0.05, f.basePipFlex + waveB - hoverRelax)
    let dipTarget = Math.max(0.03, f.baseDipFlex + waveC - hoverRelax * 0.5)

    if (connectReach > 0 && handshakeGrip === 0) {
      if (i === 0) {
        mcpTarget = mcpTarget + (0.025 - mcpTarget) * connectReach
        pipTarget = pipTarget + (0.035 - pipTarget) * connectReach
        dipTarget = dipTarget + (0.02 - dipTarget) * connectReach
      } else {
        const graceCurl = i === 1 ? 0.14 : i === 2 ? 0.1 : 0.08
        mcpTarget += graceCurl * connectReach
        pipTarget += graceCurl * 1.15 * connectReach
      }
    }

    if (handshakeGrip > 0) {
      mcpTarget = mcpTarget + (gripMcp[i] - mcpTarget) * handshakeGrip
      pipTarget = pipTarget + (gripPip[i] - pipTarget) * handshakeGrip
      dipTarget = dipTarget + (gripDip[i] - dipTarget) * handshakeGrip
    }

    f.mcp.rotation.x = -mcpTarget
    f.pip.rotation.x = -pipTarget
    f.dip.rotation.x = -dipTarget
  }

  // Subtle autonomous thumb breathing motion, blending smoothly into thumb-lock clasp
  const tWave = Math.sin(timeSec * 1.0 + rig.thumb.phaseOffset) * idleAmp
  const targetAbduct = isLeft ? 0.42 : 0.34
  const targetPalmar = isLeft ? 0.78 : 0.72
  const targetCmcFlex = isLeft ? 0.44 : 0.48
  const targetMcpFlex = isLeft ? 0.44 : 0.46
  const targetIpFlex = isLeft ? 0.42 : 0.44

  const abductZ =
    rig.thumb.baseAbductZ +
    (targetAbduct - rig.thumb.baseAbductZ) * handshakeGrip
  const palmarY =
    rig.thumb.basePalmarAngleY +
    (targetPalmar - rig.thumb.basePalmarAngleY) * handshakeGrip
  const cmcFlex =
    rig.thumb.baseCmcFlex +
    tWave * 0.035 +
    (targetCmcFlex - rig.thumb.baseCmcFlex) * handshakeGrip
  const mcpFlex =
    rig.thumb.baseMcpFlex +
    tWave * 0.048 +
    (targetMcpFlex - rig.thumb.baseMcpFlex) * handshakeGrip
  const ipFlex =
    rig.thumb.baseIpFlex +
    tWave * 0.055 +
    (targetIpFlex - rig.thumb.baseIpFlex) * handshakeGrip

  rig.thumb.cmc.rotation.z = mirrorSign * -abductZ
  rig.thumb.cmc.rotation.y = mirrorSign * palmarY
  rig.thumb.cmc.rotation.x = -cmcFlex
  rig.thumb.mcp.rotation.x = -mcpFlex
  rig.thumb.ip.rotation.x = -ipFlex
}
