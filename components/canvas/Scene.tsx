'use client'

import DevRoom from './DevRoom'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import Rain from './Rain'
import CameraRig from './CameraRig'

function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

// ─── WINDOWS on a building face ───────────────────────────────────────────
function BuildingWindows({
  buildingW, buildingH, buildingD, side = 'front'
}: {
  buildingW: number, buildingH: number, buildingD: number
  side?: 'front' | 'back' | 'left' | 'right'
}) {
  const windows = useMemo(() => {
    const faceW = (side === 'left' || side === 'right') ? buildingD : buildingW
    const cols = Math.max(2, Math.floor(faceW / 3.4))
    const rows = Math.max(2, Math.floor(buildingH / 3.8))
    const sideSeed = side === 'front' ? 1 : side === 'back' ? 2 : side === 'left' ? 3 : 4
    const wins = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c
        wins.push({
          u: -faceW / 2 + (faceW / (cols + 1)) * (c + 1),
          v: -buildingH / 2 + (buildingH / (rows + 1)) * (r + 1),
          lit: seededRandom(idx + buildingW * 0.13 + buildingH * 0.17 + sideSeed) > 0.3,
          warm: seededRandom(idx + buildingD * 0.19 + buildingH * 0.23 + sideSeed * 11) > 0.5,
        })
      }
    }
    return wins
  }, [buildingW, buildingH, buildingD, side])

  return (
    <group>
      {windows.map((w, i) => {
        let pos: [number, number, number]
        let rot: [number, number, number] = [0, 0, 0]
        const eps = 0.06

        if (side === 'front') {
          pos = [w.u, w.v, buildingD / 2 + eps]
          rot = [0, 0, 0]
        } else if (side === 'back') {
          pos = [-w.u, w.v, -(buildingD / 2 + eps)]
          rot = [0, Math.PI, 0]
        } else if (side === 'left') {
          pos = [-(buildingW / 2 + eps), w.v, w.u]
          rot = [0, -Math.PI / 2, 0]
        } else {
          pos = [buildingW / 2 + eps, w.v, -w.u]
          rot = [0, Math.PI / 2, 0]
        }

        return (
          <mesh key={i} position={pos} rotation={rot}>
            <planeGeometry args={[0.7, 0.9]} />
            <meshLambertMaterial
              color={w.lit ? (w.warm ? '#ffdd99' : '#aaccff') : '#0d0d14'}
              emissive={w.lit ? (w.warm ? '#ffaa33' : '#3366cc') : '#000000'}
              emissiveIntensity={w.lit ? 0.9 : 0}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── SINGLE BUILDING with windows ─────────────────────────────────────────
function Building({
  position, width, height, depth, color = '#222228',
  windowSides = ['front', 'back', 'left', 'right']
}: {
  position: [number, number, number]
  width: number, height: number, depth: number
  color?: string
  windowSides?: Array<'front' | 'back' | 'left' | 'right'>
}) {
  return (
    <group position={position}>
      <mesh castShadow={false}>
        <boxGeometry args={[width, height, depth]} />
        <meshLambertMaterial color={color} />
      </mesh>
      {/* Roof ledge */}
      <mesh position={[0, height / 2 + 0.2, 0]}>
        <boxGeometry args={[width + 0.5, 0.35, depth + 0.5]} />
        <meshLambertMaterial color="#161620" />
      </mesh>
      {windowSides.map(side => (
        <BuildingWindows
          key={side}
          buildingW={width} buildingH={height} buildingD={depth}
          side={side}
        />
      ))}
    </group>
  )
}

// ─── THE STREET BLOCK ─────────────────────────────────────────────────────
function StreetBlock() {
  const leftBuildings = [
    { z: 0,    w: 12, h: 22, d: 10, color: '#23232c' },
    { z: -22,  w: 9,  h: 32, d: 10, color: '#1e1e28' },
    { z: -42,  w: 14, h: 18, d: 10, color: '#252530' },
    { z: -82,  w: 12, h: 24, d: 10, color: '#222230' },
  ]
  const rightBuildings = [
    { z: -5,   w: 10, h: 28, d: 10, color: '#1e2028' },
    { z: -26,  w: 13, h: 20, d: 10, color: '#24242e' },
    { z: -46,  w: 9,  h: 35, d: 10, color: '#1d1d26' },
    { z: -66,  w: 11, h: 22, d: 10, color: '#222228' },
    { z: -86,  w: 14, h: 30, d: 10, color: '#202028' },
  ]

  return (
    <group>
      {leftBuildings.map((b, i) => (
        <Building key={`L${i}`}
          position={[-20, b.h / 2, b.z]}
          width={b.w} height={b.h} depth={b.d} color={b.color}
          windowSides={['right', 'front']}
        />
      ))}
      {rightBuildings.map((b, i) => (
        <Building key={`R${i}`}
          position={[20, b.h / 2, b.z]}
          width={b.w} height={b.h} depth={b.d} color={b.color}
          windowSides={['left', 'front']}
        />
      ))}
    </group>
  )
}

// ─── SIMPLE TREE ──────────────────────────────────────────────────────────
function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 2.4, 6]} />
        <meshLambertMaterial color="#2a1f14" />
      </mesh>
      <mesh position={[0, 3.5, 0]}>
        <coneGeometry args={[1.4, 3, 7]} />
        <meshLambertMaterial color="#2d4a2d" />
      </mesh>
      <mesh position={[0, 5.2, 0]}>
        <coneGeometry args={[1.0, 2.5, 7]} />
        <meshLambertMaterial color="#335533" />
      </mesh>
    </group>
  )
}

// ─── SIMPLE CAR ───────────────────────────────────────────────────────────
function Car({ position, color = '#334466', rotation = 0 }: {
  position: [number, number, number]
  color?: string
  rotation?: number
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[2.2, 0.7, 4.5]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.1, 0.2]}>
        <boxGeometry args={[1.8, 0.65, 2.4]} />
        <meshLambertMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.12, 1.42]}>
        <planeGeometry args={[1.6, 0.5]} />
        <meshLambertMaterial color="#223344" />
      </mesh>
      {([-0.9, 0.9] as number[]).map((sx) =>
        ([-1.4, 1.4] as number[]).map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx, 0.28, sz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.22, 8]} />
            <meshLambertMaterial color="#111111" />
          </mesh>
        ))
      )}
      <mesh position={[0, 0.55, 2.28]}>
        <planeGeometry args={[1.8, 0.3]} />
        <meshLambertMaterial color="#ffeeaa" />
      </mesh>
    </group>
  )
}

// ─── STREETLIGHT ──────────────────────────────────────────────────────────
function Streetlight({ position, flipArm = false }: {
  position: [number, number, number]
  flipArm?: boolean
}) {
  const armX = flipArm ? -3 : 3
  return (
    <group position={position}>
      <mesh position={[0, 5.5, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 11, 6]} />
        <meshLambertMaterial color="#2a2a38" />
      </mesh>
      <mesh position={[armX / 2, 11.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, Math.abs(armX), 5]} />
        <meshLambertMaterial color="#2a2a38" />
      </mesh>
      <mesh position={[armX, 11, 0]}>
        <sphereGeometry args={[0.22, 7, 7]} />
        <meshLambertMaterial color="#fff8e0" />
      </mesh>
      <pointLight position={[armX, 10.5, 0]} intensity={2} distance={22} color="#ffaa33" decay={2} />
    </group>
  )
}

// ─── TALL HERO BUILDING (camera enters through FRONT face, z = depth/2) ──────
function HeroBuilding() {
  const width  = 13
  const height = 50
  const depth  = 11

  const wallColor  = '#272832'
  const roofColor  = '#22222a'
  const baseColor  = '#21222b'
  const frameColor = '#3a3b48'
  const doorColor  = '#7a5c30'

  // ── Coordinate reference ─────────────────────────────────────────────────
  // Building group : [-20, height/2, -62] = [-20, 25, -62]
  // Room center local Y = 38 - 25 = 13.
  // Front face local z = +depth/2 = +5.5   (world z = -56.5)
  //
  // MEDIUM WINDOW (centre of front face, at room height):
  //   owW = 2.2  → total width  4.4  (was 12.0 — now properly medium-sized)
  //   ohH = 2.0  → total height 4.0  (fits inside room H=6.5 comfortably)
  //   Camera will still fly through it because the opening is large enough.
  //
  // DOOR (front-left):
  //   local x centre = -width/2 + doorW/2 = -6.5 + 0.8 = -5.7
  //   doorW = 1.6,  doorH = 3.5
  //   door top local y = -height/2 + doorH = -25 + 3.5 = -21.5
  //   door ctr local y = -height/2 + doorH/2 = -25 + 1.75 = -23.25

  const oy   = 13    // window centre local Y (= world 38)
  const ohH  = 2.0   // window half-height → total 4.0
  const owW  = 2.2   // window half-width  → total 4.4  (medium-sized)
  const openH = ohH * 2   // 4.0

  // Door dimensions (local coords)
  const doorW    = 1.6
  const doorH    = 3.5
  const doorCtrX = -width / 2 + doorW / 2 + 1.0  // = -4.7  (shifted 1 unit right)
  const doorBotY = -height / 2               // = -25
  const doorTopY = doorBotY + doorH          // = -21.5
  const doorCtrY = doorBotY + doorH / 2      // = -23.25

  // Front face decorative glowing windows (perfectly spaced to avoid main entry window and door)
  const frontWins = useMemo(() => {
    const wins: Array<{ x: number; y: number; seed: number }> = []
    // Columns at x = -4.8, -3.2 (only above door top)
    const leftCols = [-4.8, -3.2]
    leftCols.forEach((x) => {
      for (let r = 0; r < 9; r++) {
        const y = -16 + r * 4.2
        if (Math.abs(y - 13) < 3.2) continue
        wins.push({ x, y, seed: x * 7 + y * 13 })
      }
    })
    // Columns at x = 3.2, 4.8 (full height)
    const rightCols = [3.2, 4.8]
    rightCols.forEach((x) => {
      for (let r = 0; r < 11; r++) {
        const y = -22 + r * 4.0
        if (Math.abs(y - 13) < 3.2) continue
        wins.push({ x, y, seed: x * 7 + y * 13 })
      }
    })
    return wins
  }, [])

  // Back face decorative glowing windows (avoiding exit passage and door)
  const backWins = useMemo(() => {
    const wins: Array<{ x: number; y: number; seed: number }> = []
    const leftCols = [-4.8, -3.2]
    leftCols.forEach((x) => {
      for (let r = 0; r < 9; r++) {
        const y = -16 + r * 4.2
        // Avoid overlapping with the exit passage (x ≈ -4.7, y ≈ 12.5)
        if (x < -3.0 && Math.abs(y - 12.5) < 3.2) continue
        wins.push({ x, y, seed: x * 3 + y * 17 })
      }
    })
    const rightCols = [3.2, 4.8]
    rightCols.forEach((x) => {
      for (let r = 0; r < 11; r++) {
        const y = -22 + r * 4.0
        wins.push({ x, y, seed: x * 3 + y * 17 })
      }
    })
    return wins
  }, [])

  // Slab heights around window
  const topH = height / 2 - oy - ohH                 // = 25-13-2 = 10   (above window)
  const midH = oy - ohH - (doorTopY - doorBotY) * 0 // we'll handle middle row per-column
  const topY = oy + ohH + topH / 2                   // centre of top slab
  const botH = height / 2 + oy - ohH                 // = 34 (below window entirely; overshoots door but we clip with door slab)
  const botY = -height / 2 + botH / 2

  // For the bottom row we need to carve out the door.
  // The front face bottom slab spans y from -height/2 to oy-ohH = -25 to 11.
  // Door spans x from doorCtrX-doorW/2 to doorCtrX+doorW/2 = -6.5 to -4.9
  // We split the bottom row into three horizontal slabs:
  //   A — full width below doorTopY (below door lintel, full wall height under door)
  //      y: -height/2 → doorTopY   height = doorH = 3.5  → this IS the door gap height, so we split differently
  // Actually cleanest split: three vertical columns in the bottom section:
  //   Left col  x: -6.5 → doorCtrX-doorW/2 = -6.5  (zero — door is flush with left wall, no left col)
  //   Door col  x: doorCtrX-doorW/2 → doorCtrX+doorW/2 = -6.5 → -4.9  (open gap, no mesh)
  //   Right col x: doorCtrX+doorW/2 → +6.5  width = 6.5-(-4.9) = 11.4 → centre x = (-4.9+6.5)/2 = 0.8
  //
  // Within the door column, we need wall above the door lintel:
  //   y from doorTopY to (oy-ohH)    = -21.5 to 11.0    height = 32.5
  //   plus separately rendered.
  //
  // This gives us clean geometry without z-fighting.

  const belowWinY  = oy - ohH    // = 11  (bottom of window)
  const aboveDoorH = belowWinY - doorTopY  // from door top to window bottom = 11 - (-21.5) = 32.5
  const aboveDoorY = doorTopY + aboveDoorH / 2  // = -21.5 + 16.25 = -5.25

  // Right column of bottom section (right of door opening):
  const rightColW  = width / 2 - (doorCtrX + doorW / 2)   // = 6.5 - (-4.9) = 11.4
  const rightColX  = (doorCtrX + doorW / 2 + width / 2) / 2  // = (-4.9 + 6.5)/2 = 0.8

  // Side strips around the window (between window edge and side wall)
  const leftSideW  = width / 2 - owW + (doorCtrX + doorW / 2 - owW < 0 ? 0 : 0)
  // window is centered at x=0, left edge at -owW=-2.2, right edge at +owW=+2.2
  // left of window: from -6.5 to -2.2  → width 4.3, centre = -4.35
  // right of window: from +2.2 to +6.5 → width 4.3, centre = +4.35
  const winSideW = width / 2 - owW   // = 6.5 - 2.2 = 4.3
  const winSideLeftX  = -(owW + winSideW / 2)   // = -2.2 - 2.15 = -4.35
  const winSideRightX =  (owW + winSideW / 2)   // = +4.35

  return (
    <group position={[-20, height / 2, -62]}>

      {/* FLOOR BASE */}
      <mesh position={[0, -height / 2, 0]}>
        <boxGeometry args={[width, 1, depth]} />
        <meshLambertMaterial color={baseColor} />
      </mesh>

      {/* SOLID LEFT WALL — true full-depth box, perfectly flush */}
      <mesh position={[-width / 2, 0, 0]}>
        <boxGeometry args={[0.5, height, depth + 1.0]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* SOLID RIGHT WALL — true full-depth box, perfectly flush */}
      <mesh position={[width / 2, 0, 0]}>
        <boxGeometry args={[0.5, height, depth + 1.0]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* SOLID BACK WALL — split around door opening ──────────────────────────
           Door: local x = doorCtrX ± doorW/2 = -4.7 ± 0.8 → x: -5.5 to -3.9
           Door height: -height/2 to -height/2+doorH = -25 to -21.5
           We split into: left panel, right panel, top slab above door.
           The door gap is left open for the passage to connect through.
      ────*/}
      {/* Top slab of back wall — above door top, full width */}
      <mesh position={[0, doorTopY + (height / 2 - doorTopY) / 2, -depth / 2 + 0.25]}>
        <boxGeometry args={[width, height / 2 - doorTopY, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>
      {/* Left panel of back wall — left of door, door height */}
      <mesh position={[(-width / 2 + doorCtrX - doorW / 2) / 2, doorCtrY, -depth / 2 + 0.25]}>
        <boxGeometry args={[doorCtrX - doorW / 2 + width / 2, doorH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>
      {/* Right panel of back wall — right of door, door height */}
      <mesh position={[(doorCtrX + doorW / 2 + width / 2) / 2, doorCtrY, -depth / 2 + 0.25]}>
        <boxGeometry args={[width / 2 - (doorCtrX + doorW / 2), doorH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* ROOF */}
      <mesh position={[0, height / 2 - 0.25, 0]}>
        <boxGeometry args={[width, 0.5, depth]} />
        <meshLambertMaterial color={roofColor} />
      </mesh>

      {/* ── FRONT FACE — built from slabs around window + door openings ────── */}

      {/* TOP SLAB — full width, above the window */}
      {topH > 0 && (
        <mesh position={[0, topY, depth / 2 - 0.25]}>
          <boxGeometry args={[width, topH, 0.5]} />
          <meshLambertMaterial color={wallColor} />
        </mesh>
      )}

      {/* MIDDLE ROW — at window height, sides of window only ──────────────── */}
      {/* Left side strip (from left wall to left window edge) */}
      <mesh position={[winSideLeftX, oy, depth / 2 - 0.25]}>
        <boxGeometry args={[winSideW, openH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>
      {/* Right side strip (from right window edge to right wall) */}
      <mesh position={[winSideRightX, oy, depth / 2 - 0.25]}>
        <boxGeometry args={[winSideW, openH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* BOTTOM SECTION — clean, no door on front wall ────────────────────── */}
      {/* Left column — x: -6.5 to -2.2, center = -4.35 */}
      <mesh position={[-4.35, doorBotY + botH / 2, depth / 2 - 0.25]}>
        <boxGeometry args={[width / 2 - owW, botH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>
      {/* Right column — full height of bottom section */}
      <mesh position={[rightColX, doorBotY + botH / 2, depth / 2 - 0.25]}>
        <boxGeometry args={[rightColW, botH, 0.5]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* ── MEDIUM WINDOW FRAME ─────────────────────────────────────────────── */}
      {/* Top bar */}
      <mesh position={[0, oy + ohH + 0.18, depth / 2 - 0.22]}>
        <boxGeometry args={[owW * 2 + 0.36, 0.32, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Bottom bar / sill */}
      <mesh position={[0, oy - ohH - 0.18, depth / 2 - 0.22]}>
        <boxGeometry args={[owW * 2 + 0.36, 0.32, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Left jamb */}
      <mesh position={[-owW - 0.18, oy, depth / 2 - 0.22]}>
        <boxGeometry args={[0.32, openH + 0.32, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[owW + 0.18, oy, depth / 2 - 0.22]}>
        <boxGeometry args={[0.32, openH + 0.32, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Centre vertical mullion */}
      <mesh position={[0, oy, depth / 2 - 0.22]}>
        <boxGeometry args={[0.16, openH, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Horizontal cross-rail */}
      <mesh position={[0, oy + 0.4, depth / 2 - 0.22]}>
        <boxGeometry args={[owW * 2, 0.14, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>

      {/* GLASS — transparent, fills the window opening */}
      <mesh position={[0, oy, depth / 2 - 0.18]}>
        <planeGeometry args={[owW * 2, openH]} />
        <meshStandardMaterial
          color="#88ccff"
          transparent
          opacity={0.25}
          roughness={0.1}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ── DOOR (BACK WALL) ────────────────────────────────────────────────── */}
      {/* Door frame — top lintel */}
      <mesh position={[doorCtrX, doorTopY + 0.16, -depth / 2 + 0.22]}>
        <boxGeometry args={[doorW + 0.28, 0.3, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Door frame — left jamb */}
      <mesh position={[doorCtrX - doorW / 2 - 0.14, doorCtrY, -depth / 2 + 0.22]}>
        <boxGeometry args={[0.28, doorH + 0.3, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Door frame — right jamb */}
      <mesh position={[doorCtrX + doorW / 2 + 0.14, doorCtrY, -depth / 2 + 0.22]}>
        <boxGeometry args={[0.28, doorH + 0.3, 0.52]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      {/* Door leaf — slightly ajar inward */}
      <mesh position={[doorCtrX + 0.05, doorCtrY, -depth / 2 + 0.35]} rotation={[0, 0.28, 0]}>
        <boxGeometry args={[doorW - 0.16, doorH - 0.1, 0.07]} />
        <meshLambertMaterial color={doorColor} />
      </mesh>
      {/* Door handle */}
      <mesh position={[doorCtrX + doorW / 2 - 0.28, doorCtrY + 0.1, -depth / 2 + 0.32]}>
        <sphereGeometry args={[0.075, 6, 5]} />
        <meshLambertMaterial color="#c0a060" />
      </mesh>

      {/* ── WINDOWS on side faces ────────────────────────────────────────────── */}
      <BuildingWindows buildingW={width} buildingH={height} buildingD={depth} side="left" />
      <BuildingWindows buildingW={width} buildingH={height} buildingD={depth} side="right" />

      {/* ── Front Face Glowing Windows ── */}
      {frontWins.map((w, i) => {
        const lit = seededRandom(w.seed) > 0.35
        const warm = seededRandom(w.seed + 7) > 0.5
        return (
          <mesh key={`h-front-${i}`} position={[w.x, w.y, depth / 2 + 0.02]}>
            <planeGeometry args={[0.65, 0.85]} />
            <meshLambertMaterial
              color={lit ? (warm ? '#ffdd99' : '#aaccff') : '#0d0d14'}
              emissive={lit ? (warm ? '#ffaa33' : '#3366cc') : '#000000'}
              emissiveIntensity={lit ? 0.95 : 0}
            />
          </mesh>
        )
      })}

      {/* ── Back Face Glowing Windows ── */}
      {backWins.map((w, i) => {
        const lit = seededRandom(w.seed) > 0.35
        const warm = seededRandom(w.seed + 11) > 0.5
        return (
          <mesh key={`h-back-${i}`} position={[w.x, w.y, -depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.65, 0.85]} />
            <meshLambertMaterial
              color={lit ? (warm ? '#ffdd99' : '#aaccff') : '#0d0d14'}
              emissive={lit ? (warm ? '#ffaa33' : '#3366cc') : '#000000'}
              emissiveIntensity={lit ? 0.95 : 0}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// ─── STREET + GROUND ──────────────────────────────────────────────────────
function Street() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -50]}>
        <planeGeometry args={[120, 200]} />
        <meshLambertMaterial color="#111116" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -50]}>
        <planeGeometry args={[24, 200]} />
        <meshLambertMaterial color="#16161e" />
      </mesh>
      {([-14, 14] as number[]).map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -50]}>
          <planeGeometry args={[4, 200]} />
          <meshLambertMaterial color="#1a1a22" />
        </mesh>
      ))}
      {Array.from({ length: 50 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, i * 5 - 130]}>
          <planeGeometry args={[0.18, 2.8]} />
          <meshLambertMaterial color="#776600" />
        </mesh>
      ))}
    </>
  )
}

// ─── SCENE DRESSING ───────────────────────────────────────────────────────
function SceneDressing() {
  return (
    <>
      <Tree position={[-13, 0, -10]} />
      <Tree position={[-13, 0, -28]} />
      <Tree position={[-13, 0, -50]} />
      <Tree position={[-13, 0, -72]} />
      <Tree position={[13, 0, -18]} />
      <Tree position={[13, 0, -38]} />
      <Tree position={[13, 0, -60]} />
      <Car position={[-8, 0.28, -15]}  color="#334466" />
      <Car position={[-8, 0.28, -30]}  color="#442222" />
      <Car position={[8,  0.28, -22]}  color="#224422" rotation={Math.PI} />
      <Car position={[8,  0.28, -48]}  color="#333344" rotation={Math.PI} />
      <Car position={[-8, 0.28, -58]}  color="#443322" />
      <Streetlight position={[-12, 0, -8]}  flipArm={false} />
      <Streetlight position={[-12, 0, -30]} flipArm={false} />
      <Streetlight position={[-12, 0, -52]} flipArm={false} />
      <Streetlight position={[-12, 0, -74]} flipArm={false} />
      <Streetlight position={[12, 0, -18]} flipArm={true} />
      <Streetlight position={[12, 0, -40]} flipArm={true} />
      <Streetlight position={[12, 0, -62]} flipArm={true} />
    </>
  )
}

// ─── BACKGROUND SKYLINE ───────────────────────────────────────────────────
function BackgroundSkyline() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const { count, matrices, colors } = useMemo(() => {
    const temp = new THREE.Object3D()
    const matrices: THREE.Matrix4[] = []
    const colors: THREE.Color[] = []
    for (let i = 0; i < 30; i++) {
      const h = seededRandom(200 + i * 4) * 50 + 20
      const w = seededRandom(201 + i * 4) * 14 + 6
      const x = (seededRandom(202 + i * 4) - 0.5) * 200
      const z = -105 - seededRandom(203 + i * 4) * 60
      temp.position.set(x, h / 2, z)
      temp.scale.set(w, h, 10)
      temp.updateMatrix()
      matrices.push(temp.matrix.clone())
      colors.push(new THREE.Color('#111118'))
    }
    return { count: matrices.length, matrices, colors }
  }, [])

  useFrame(() => {
    if (!meshRef.current) return
    matrices.forEach((m, i) => {
      meshRef.current!.setMatrixAt(i, m)
      meshRef.current!.setColorAt(i, colors[i])
    })
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial />
    </instancedMesh>
  )
}

// ─── EXIT PASSAGE ──────────────────────────────────────────────────────────
// Door is on the BACK wall of the HeroBuilding:
//   World: building back face z = -67.5  (group z=-62, local z=-D/2=-5.5 → world -67.5)
//   Door local x = -5.7 → world x = -20 + (-5.7) = -25.7
//   Door floor world y = 35.75 (building group y=25, local y=-H/2=-3.25 → world 21.75... 
//   Actually room group is at y=38, so floor = 38 - H/2 = 38 - 3.25 = 34.75)
//   Passage goes from z=-67.5 further back toward z=-78 (length 10.5)
//   Window at the far end (z=-78) opens to sky
function ExitPassage() {
  const wallColor  = '#2a2830'
  const ceilColor  = '#252330'
  const floorColor = '#1e1c28'
  const frameColor = '#6a5030'

  // Door world x center: -20 + (-4.7) = -24.7  (shifted 1 unit right)
  // Passage center shifted to x=-24.7 to align with door
  // Passage x: -24.7 ± 1.2 = -25.9 to -23.5
  const px   = -24.7     // x center (aligns with door center -24.7)
  const py   = 37.5      // y center (floor≈34.75, ceil≈38.95)
  const pz   = -73.25    // passage center z (from -67.5 to -79.0, length 11.5)
  const pW   = 2.4       // passage width
  const pH   = 4.2       // passage height
  const pL   = 11.5      // passage length

  const floorY = py - pH / 2
  const ceilY  = py + pH / 2
  const startZ = pz - pL / 2   // = -79.0  (far end, window here)
  const endZ   = pz + pL / 2   // = -67.0  (joins building back wall)

  return (
    <group>
      {/* ── Floor ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[px, floorY, pz]}>
        <planeGeometry args={[pW, pL]} />
        <meshLambertMaterial color={floorColor} />
      </mesh>

      {/* ── Ceiling ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[px, ceilY, pz]}>
        <planeGeometry args={[pW, pL]} />
        <meshLambertMaterial color={ceilColor} />
      </mesh>

      {/* ── Left wall ── */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[px - pW / 2, py, pz]}>
        <planeGeometry args={[pL, pH]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* ── Right wall ── */}
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[px + pW / 2, py, pz]}>
        <planeGeometry args={[pL, pH]} />
        <meshLambertMaterial color={wallColor} />
      </mesh>

      {/* ── Far end wall with window opening (at startZ = -79.0) ── */}
      {/* Left strip */}
      <mesh position={[px - pW / 2 + 0.35, py, startZ]}>
        <planeGeometry args={[0.7, pH]} />
        <meshLambertMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>
      {/* Right strip */}
      <mesh position={[px + pW / 2 - 0.35, py, startZ]}>
        <planeGeometry args={[0.7, pH]} />
        <meshLambertMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>
      {/* Top strip */}
      <mesh position={[px, ceilY - 0.45, startZ]}>
        <planeGeometry args={[pW, 0.9]} />
        <meshLambertMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>
      {/* Bottom strip / sill */}
      <mesh position={[px, floorY + 0.3, startZ]}>
        <planeGeometry args={[pW, 0.6]} />
        <meshLambertMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Window frame ── */}
      <mesh position={[px, ceilY - 0.9, startZ - 0.05]}>
        <boxGeometry args={[2.0, 0.14, 0.12]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      <mesh position={[px, floorY + 0.62, startZ - 0.05]}>
        <boxGeometry args={[2.0, 0.14, 0.18]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      <mesh position={[px - 0.95, py - 0.1, startZ - 0.05]}>
        <boxGeometry args={[0.12, pH - 1.5, 0.12]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      <mesh position={[px + 0.95, py - 0.1, startZ - 0.05]}>
        <boxGeometry args={[0.12, pH - 1.5, 0.12]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>
      <mesh position={[px, py - 0.1, startZ - 0.05]}>
        <boxGeometry args={[0.08, pH - 1.5, 0.10]} />
        <meshLambertMaterial color={frameColor} />
      </mesh>

      {/* ── Sky glow through window ── */}
      <mesh position={[px, py - 0.05, startZ + 0.02]}>
        <planeGeometry args={[1.65, pH - 1.6]} />
        <meshLambertMaterial
          color="#a8d4f8"
          emissive="#80b8f0"
          emissiveIntensity={4.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ── Daylight flooding in ── */}
      <pointLight position={[px, py, startZ + 1.5]} intensity={16} distance={16} color="#b8d8ff" decay={1.5} />
      {/* ── Passage ambient overhead ── */}
      <pointLight position={[px, ceilY - 0.5, pz]}   intensity={5}  distance={8}  color="#ffe8d0" decay={1.8} />
    </group>
  )
}

// ─── LIGHTING ──────────────────────────────────────────────────────────────
function Lighting() {
  return (
    <>
      {/* Global ambient — raised so room interior is never pure black */}
      <ambientLight intensity={2.2} color="#d8e0ec" />
      {/* Key light from above-front */}
      <directionalLight position={[10, 60, 40]}  intensity={1.4} color="#d8e8f0" />
      {/* Fill from back-left */}
      <directionalLight position={[-30, 20, -60]} intensity={0.7} color="#9aaccc" />
      {/* Street atmosphere */}
      <pointLight position={[0, 8, -90]} intensity={8} color="#3355aa" distance={120} decay={2} />
      {/* Warm interior fill — very strong so room is bright from inside */}
      <pointLight position={[-20, 38, -62]} intensity={30} distance={24} color="#ffe8c8" decay={1.0} />
    </>
  )
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────
export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 8, 55], fov: 60 }}
      style={{ width: '100%', height: '100%' }}
      shadows={false}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.9,
        powerPreference: 'default',
      }}
      dpr={[0.9, 1.5]}
    >
      <Sky
        distance={450000}
        sunPosition={[0, 0.1, -1]}
        rayleigh={5}
        turbidity={14}
        mieCoefficient={0.06}
        mieDirectionalG={0.8}
      />
      <fog attach="fog" args={['#99aabb', 60, 160]} />
      <color attach="background" args={['#99aabb']} />

      <Lighting />
      <Street />
      <StreetBlock />
      <HeroBuilding />
      <DevRoom />
      <ExitPassage />
      <SceneDressing />
      <BackgroundSkyline />
      <Rain />
      <CameraRig />
    </Canvas>
  )
}