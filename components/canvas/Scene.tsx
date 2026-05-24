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
    { z: 0, w: 12, h: 22, d: 10, color: '#23232c' },
    { z: -22, w: 9, h: 32, d: 10, color: '#1e1e28' },
    { z: -42, w: 14, h: 18, d: 10, color: '#252530' },
    { z: -82, w: 12, h: 24, d: 10, color: '#222230' },
  ]
  const rightBuildings = [
    { z: -5, w: 10, h: 28, d: 10, color: '#1e2028' },
    { z: -26, w: 13, h: 20, d: 10, color: '#24242e' },
    { z: -46, w: 9, h: 35, d: 10, color: '#1d1d26' },
    { z: -66, w: 11, h: 22, d: 10, color: '#222228' },
    { z: -86, w: 14, h: 30, d: 10, color: '#202028' },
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

// ─── FOREGROUND BUILDINGS (near camera, GTA cinematic crop) ───────────────
// These sit right beside the viewer on load — large, partially off-screen
// They make the viewer feel "already inside the city" immediately.
function ForegroundBuildings() {
  return (
    <group>
      {/* ── LEFT foreground — massive tower, cropped by FOV ── */}
      <group position={[-28, 35, 38]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[18, 70, 14]} />
          <meshLambertMaterial color="#1a1a22" />
        </mesh>
        {/* roof ledge */}
        <mesh position={[0, 35.3, 0]}>
          <boxGeometry args={[18.6, 0.6, 14.6]} />
          <meshLambertMaterial color="#111118" />
        </mesh>
        <BuildingWindows buildingW={18} buildingH={70} buildingD={14} side="right" />
        <BuildingWindows buildingW={18} buildingH={70} buildingD={14} side="front" />
      </group>

      {/* ── RIGHT foreground — wide slab, also crops out of view ── */}
      <group position={[32, 28, 30]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[20, 56, 14]} />
          <meshLambertMaterial color="#1c1c26" />
        </mesh>
        <mesh position={[0, 28.3, 0]}>
          <boxGeometry args={[20.6, 0.6, 14.6]} />
          <meshLambertMaterial color="#111118" />
        </mesh>
        <BuildingWindows buildingW={20} buildingH={56} buildingD={14} side="left" />
        <BuildingWindows buildingW={20} buildingH={56} buildingD={14} side="front" />
      </group>
    </group>
  )
}

// ─── CITY ENTRY ARCHWAY ─────────────────────────────────────────────────────
// A tall, classic arched gate with side pillars and an upper frame.
// Sits at z ≈ 22, framing the entry to the city street. Tall enough to fly through.
// Vintage wall-hung lamps for the city gate pillars.
function VintageHangingLamp({
  position,
  inward = 1,
}: {
  position: [number, number, number]
  inward?: 1 | -1
}) {
  const metal = '#07080b'
  const amber = '#ffc46a'
  const glass = '#fff1c7'

  return (
    <group position={position} scale={[1.14, 1.14, 1.14]}>
      {/* wall plate */}
      <mesh position={[inward * -0.04, 0, 0]}>
        <boxGeometry args={[0.12, 1.35, 0.18]} />
        <meshLambertMaterial color={metal} />
      </mesh>
      <mesh position={[inward * 0.03, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.06, 8]} />
        <meshLambertMaterial color={metal} />
      </mesh>
      <mesh position={[inward * 0.03, -0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.06, 8]} />
        <meshLambertMaterial color={metal} />
      </mesh>

      {/* elegant low-poly bracket inspired by vintage iron scrollwork */}
      <mesh position={[inward * 0.72, 0.36, 0]} rotation={[0, 0, inward * Math.PI / 2.8]}>
        <cylinderGeometry args={[0.045, 0.055, 1.55, 7]} />
        <meshLambertMaterial color={metal} />
      </mesh>
      <mesh position={[inward * 1.2, 0.15, 0]} rotation={[0, 0, inward * Math.PI / 2]}>
        <torusGeometry args={[0.34, 0.035, 6, 18, Math.PI * 1.2]} />
        <meshLambertMaterial color={metal} />
      </mesh>
      <mesh position={[inward * 1.55, -0.12, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.45, 6]} />
        <meshLambertMaterial color={metal} />
      </mesh>

      {/* hanging lantern body */}
      <group position={[inward * 1.55, -0.8, 0]}>
        <mesh position={[0, 0.63, 0]}>
          <cylinderGeometry args={[0.16, 0.1, 0.16, 8]} />
          <meshLambertMaterial color={metal} />
        </mesh>
        <mesh position={[0, 0.47, 0]}>
          <coneGeometry args={[0.48, 0.28, 4]} />
          <meshLambertMaterial color={metal} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <coneGeometry args={[0.34, 0.2, 4]} />
          <meshLambertMaterial color={metal} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.86, 1.0, 0.58]} />
          <meshLambertMaterial color={metal} transparent opacity={0.32} />
        </mesh>
        <mesh position={[0, 0.04, 0.31]}>
          <planeGeometry args={[0.58, 0.8]} />
          <meshLambertMaterial color={glass} emissive={amber} emissiveIntensity={2.2} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.04, -0.31]}>
          <planeGeometry args={[0.58, 0.8]} />
          <meshLambertMaterial color={glass} emissive={amber} emissiveIntensity={1.7} transparent opacity={0.55} side={THREE.BackSide} />
        </mesh>
        <mesh position={[inward * 0.44, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.5, 0.8]} />
          <meshLambertMaterial color={glass} emissive={amber} emissiveIntensity={1.8} transparent opacity={0.58} />
        </mesh>
        <mesh position={[inward * -0.44, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.5, 0.8]} />
          <meshLambertMaterial color={glass} emissive={amber} emissiveIntensity={1.4} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <coneGeometry args={[0.08, 0.28, 6]} />
          <meshLambertMaterial color={metal} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.25, 12, 8]} />
          <meshBasicMaterial color={amber} transparent opacity={0.12} depthWrite={false} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.4, 2.0]} />
          <meshBasicMaterial color={amber} transparent opacity={0.09} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <pointLight position={[0, 0.05, 0]} intensity={5.5} distance={14} color={amber} decay={2} />
      </group>
    </group>
  )
}
function CityGate() {
  const stoneColor = '#24242e'
  const stoneLight = '#2a2a36'
  const stoneDark = '#1a1a22'
  const gateZ = 22   // world z

  const pillarW = 2.8
  const pillarD = 3.6
  const pillarH = 19      // Tall pillars (slightly reduced)
  const roadHalf = 13.5   // Half-width of road

  const pillarCtrX = roadHalf + pillarW / 2 // 14.9

  return (
    <group position={[0, 0, gateZ]}>
      {/* ── Left Pillar ── */}
      <mesh position={[-pillarCtrX, pillarH / 2, 0]}>
        <boxGeometry args={[pillarW, pillarH, pillarD]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      {/* Left Pillar Cap */}
      <mesh position={[-pillarCtrX, pillarH + 0.6, 0]}>
        <boxGeometry args={[pillarW + 1.2, 1.2, pillarD + 1.2]} />
        <meshLambertMaterial color={stoneLight} />
      </mesh>
      {/* Left Finial (Flame/Drop shape) */}
      <mesh position={[-pillarCtrX, pillarH + 2.5, 0]}>
        <coneGeometry args={[1.0, 3.0, 8]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      <mesh position={[-pillarCtrX, pillarH + 1.5, 0]}>
        <sphereGeometry args={[1.0, 8, 8]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      <VintageHangingLamp
        position={[-pillarCtrX + pillarW / 2 + 0.08, pillarH * 0.68, -0.45]}
        inward={1}
      />

      {/* ── Right Pillar ── */}
      <mesh position={[pillarCtrX, pillarH / 2, 0]}>
        <boxGeometry args={[pillarW, pillarH, pillarD]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      {/* Right Pillar Cap */}
      <mesh position={[pillarCtrX, pillarH + 0.6, 0]}>
        <boxGeometry args={[pillarW + 1.2, 1.2, pillarD + 1.2]} />
        <meshLambertMaterial color={stoneLight} />
      </mesh>
      {/* Right Finial (Flame/Drop shape) */}
      <mesh position={[pillarCtrX, pillarH + 2.5, 0]}>
        <coneGeometry args={[1.0, 3.0, 8]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      <mesh position={[pillarCtrX, pillarH + 1.5, 0]}>
        <sphereGeometry args={[1.0, 8, 8]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      <VintageHangingLamp
        position={[pillarCtrX - pillarW / 2 - 0.08, pillarH * 0.68, -0.45]}
        inward={-1}
      />

      {/* ── Upper Arch (Torus half) ── */}
      {/* The arch rests on the pillar caps. Center of arch is at y = pillarH + 1.2 */}
      <mesh position={[0, pillarH + 1.2, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[pillarCtrX, 1.5, 8, 24, Math.PI]} />
        <meshLambertMaterial color={stoneDark} />
      </mesh>

      {/* ── Arch keystones / blocks (for the classic stone look) ── */}
      {/* Center keystone */}
      <mesh position={[0, pillarH + 1.2 + pillarCtrX, 0]}>
        <boxGeometry args={[2.5, 4.0, 3.5]} />
        <meshLambertMaterial color={stoneLight} />
      </mesh>
      {/* Side blocks */}
      <mesh position={[-pillarCtrX * 0.707, pillarH + 1.2 + pillarCtrX * 0.707, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[2.0, 3.5, 3.2]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      <mesh position={[pillarCtrX * 0.707, pillarH + 1.2 + pillarCtrX * 0.707, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[2.0, 3.5, 3.2]} />
        <meshLambertMaterial color={stoneColor} />
      </mesh>
      
      {/* Inner arch glow to welcome the camera */}
      <pointLight position={[0, pillarH + 5, 0]} intensity={4} distance={40} color="#88aaff" decay={2} />
    </group>
  )
}

// ─── MIDGROUND DEPTH LAYER ────────────────────────────────────────────────
// Extra row of buildings between street block and background skyline.
// These sit behind the hero building and add Z-depth layering.
function MidgroundBuildings() {
  const buildings = [
    { x: -35, z: -105, w: 16, h: 52, d: 12, color: '#141420' },
    { x: -52, z: -80, w: 18, h: 42, d: 14, color: '#14141e', rightWindows: true }, // New left filler (mid-ground)
    { x: -10, z: -100, w: 22, h: 28, d: 12, color: '#161622' },
    { x: 18, z: -98, w: 18, h: 44, d: 12, color: '#181824' },
    { x: 48, z: -102, w: 24, h: 36, d: 12, color: '#141418' },
    { x: 68, z: -95, w: 16, h: 60, d: 12, color: '#161620' },
  ]
  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshLambertMaterial color={b.color} />
          </mesh>
          <BuildingWindows buildingW={b.w} buildingH={b.h} buildingD={b.d} side="front" />
          {(b as any).rightWindows && (
            <BuildingWindows buildingW={b.w} buildingH={b.h} buildingD={b.d} side="right" />
          )}
        </group>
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
  const width = 13
  const height = 50
  const depth = 11

  const wallColor = '#272832'
  const roofColor = '#22222a'
  const baseColor = '#21222b'
  const frameColor = '#3a3b48'
  const doorColor = '#7a5c30'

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

  const oy = 13    // window centre local Y (= world 38)
  const ohH = 2.0   // window half-height → total 4.0
  const owW = 2.2   // window half-width  → total 4.4  (medium-sized)
  const openH = ohH * 2   // 4.0

  // Door dimensions (local coords)
  const doorW = 1.6
  const doorH = 3.5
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

  const belowWinY = oy - ohH    // = 11  (bottom of window)
  const aboveDoorH = belowWinY - doorTopY  // from door top to window bottom = 11 - (-21.5) = 32.5
  const aboveDoorY = doorTopY + aboveDoorH / 2  // = -21.5 + 16.25 = -5.25

  // Right column of bottom section (right of door opening):
  const rightColW = width / 2 - (doorCtrX + doorW / 2)   // = 6.5 - (-4.9) = 11.4
  const rightColX = (doorCtrX + doorW / 2 + width / 2) / 2  // = (-4.9 + 6.5)/2 = 0.8

  // Side strips around the window (between window edge and side wall)
  const leftSideW = width / 2 - owW + (doorCtrX + doorW / 2 - owW < 0 ? 0 : 0)
  // window is centered at x=0, left edge at -owW=-2.2, right edge at +owW=+2.2
  // left of window: from -6.5 to -2.2  → width 4.3, centre = -4.35
  // right of window: from +2.2 to +6.5 → width 4.3, centre = +4.35
  const winSideW = width / 2 - owW   // = 6.5 - 2.2 = 4.3
  const winSideLeftX = -(owW + winSideW / 2)   // = -2.2 - 2.15 = -4.35
  const winSideRightX = (owW + winSideW / 2)   // = +4.35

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

      {/* ── WINDOWS on side faces ──────────────────────────────────────────────── */}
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]}>
        <planeGeometry args={[120, 270]} />
        <meshLambertMaterial color="#111116" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -15]}>
        <planeGeometry args={[24, 270]} />
        <meshLambertMaterial color="#16161e" />
      </mesh>
      {([-14, 14] as number[]).map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -15]}>
          <planeGeometry args={[4, 270]} />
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
      <Car position={[-8, 0.28, -15]} color="#334466" />
      <Car position={[-8, 0.28, -30]} color="#442222" />
      <Car position={[8, 0.28, -22]} color="#224422" rotation={Math.PI} />
      <Car position={[8, 0.28, -48]} color="#333344" rotation={Math.PI} />
      <Car position={[-8, 0.28, -58]} color="#443322" />
      <Streetlight position={[-12, 0, -8]} flipArm={false} />
      <Streetlight position={[-12, 0, -30]} flipArm={false} />
      <Streetlight position={[-12, 0, -52]} flipArm={false} />
      <Streetlight position={[-12, 0, -74]} flipArm={false} />
      <Streetlight position={[12, 0, -18]} flipArm={true} />
      <Streetlight position={[12, 0, -40]} flipArm={true} />
      <Streetlight position={[12, 0, -62]} flipArm={true} />
    </>
  )
}

// ─── ICONIC BACKGROUND TOWERS (Burj & unique skyscraper silhouettes) ─────────
function IconicBackgroundTowers() {
  return (
    <group>
      {/* ── TOWER 1: The Burj Needle (z = -180, x = -4) ── */}
      <group position={[-4, 0, -180]}>
        {/* Tier 1 */}
        <mesh position={[0, 12.5, 0]}>
          <cylinderGeometry args={[5, 6, 25, 8]} />
          <meshLambertMaterial color="#0e0e15" />
        </mesh>
        {/* Tier 2 */}
        <mesh position={[0, 37.5, 0]}>
          <cylinderGeometry args={[3.8, 4.8, 25, 8]} />
          <meshLambertMaterial color="#0e0e15" />
        </mesh>
        {/* Tier 3 */}
        <mesh position={[0, 60, 0]}>
          <cylinderGeometry args={[2.8, 3.5, 20, 8]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
        {/* Tier 4 */}
        <mesh position={[0, 80, 0]}>
          <cylinderGeometry args={[1.8, 2.4, 20, 8]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
        {/* Tier 5 */}
        <mesh position={[0, 95, 0]}>
          <cylinderGeometry args={[0.8, 1.4, 10, 8]} />
          <meshLambertMaterial color="#0c0c12" />
        </mesh>
        {/* Spire Needle */}
        <mesh position={[0, 110, 0]}>
          <cylinderGeometry args={[0.08, 0.6, 20, 6]} />
          <meshLambertMaterial color="#0b0b10" />
        </mesh>
      </group>

      {/* ── TOWER 2: The Modern Obelisk (z = -145, x = 16) ── */}
      <group position={[16, 0, -145]}>
        <mesh position={[0, 40, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[5.5, 80, 4]} />
          <meshLambertMaterial color="#101018" />
        </mesh>
        {/* Spire tip */}
        <mesh position={[0, 82, 0]}>
          <cylinderGeometry args={[0.08, 0.2, 4, 4]} />
          <meshLambertMaterial color="#0f0f16" />
        </mesh>
      </group>

      {/* ── TOWER 3: Cylinder Dome & Antenna (z = -135, x = -20) ── */}
      <group position={[-20, 0, -135]}>
        <mesh position={[0, 37.5, 0]}>
          <cylinderGeometry args={[3.5, 4.5, 75, 8]} />
          <meshLambertMaterial color="#11111a" />
        </mesh>
        <mesh position={[0, 75, 0]}>
          <sphereGeometry args={[3.4, 8, 8]} />
          <meshLambertMaterial color="#101018" />
        </mesh>
        <mesh position={[0, 82.5, 0]}>
          <cylinderGeometry args={[0.08, 0.25, 10, 4]} />
          <meshLambertMaterial color="#0f0f16" />
        </mesh>
      </group>

      {/* ── TOWER 4: The Sloped wedge skyscraper (z = -160, x = 32) ── */}
      <group position={[32, 0, -160]}>
        <mesh position={[0, 40, 0]}>
          <boxGeometry args={[7, 80, 7]} />
          <meshLambertMaterial color="#0e0e15" />
        </mesh>
        {/* Sloped Roof top */}
        <mesh position={[0, 81.5, 0]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[7.1, 4, 7.1]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
        <mesh position={[0, 85, 1.5]}>
          <cylinderGeometry args={[0.06, 0.12, 6, 4]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
      </group>

      {/* ── TOWER 5: Broad Stepped Plaza (z = -170, x = -38) ── */}
      <group position={[-38, 0, -170]}>
        {/* Lower tier */}
        <mesh position={[0, 27.5, 0]}>
          <boxGeometry args={[12, 55, 12]} />
          <meshLambertMaterial color="#0f0f17" />
        </mesh>
        {/* Middle tier */}
        <mesh position={[0, 65, 0]}>
          <boxGeometry args={[8, 20, 8]} />
          <meshLambertMaterial color="#0e0e15" />
        </mesh>
        {/* Top tier */}
        <mesh position={[0, 80, 0]}>
          <boxGeometry args={[5, 10, 5]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
        {/* Twin Antennas */}
        {[-1.2, 1.2].map((dx, i) => (
          <mesh key={i} position={[dx, 87.5, 0]}>
            <cylinderGeometry args={[0.04, 0.08, 5, 4]} />
            <meshLambertMaterial color="#0c0c12" />
          </mesh>
        ))}
      </group>

      {/* ── GROUNDING BASES FOR RIGHT-SIDE SKYLINE ── */}
      {/* Subtle terrain / low-contrast city block bases to prevent floating illusion */}
      <group position={[50, 0, -150]}>
        <mesh position={[0, 4, 0]}>
          <boxGeometry args={[140, 8, 80]} />
          <meshLambertMaterial color="#0b0b10" />
        </mesh>
        <mesh position={[-30, 8, 15]}>
          <boxGeometry args={[60, 6, 40]} />
          <meshLambertMaterial color="#0c0c12" />
        </mesh>
        <mesh position={[20, 12, -10]}>
          <boxGeometry args={[70, 8, 45]} />
          <meshLambertMaterial color="#0d0d14" />
        </mesh>
        <mesh position={[50, 6, 20]}>
          <boxGeometry args={[40, 12, 30]} />
          <meshLambertMaterial color="#0a0a0f" />
        </mesh>
      </group>
    </group>
  )
}

// ─── BACKGROUND SKYLINE — 3 depth layers for massive scale illusion ────────
function BackgroundSkyline() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const meshRef2 = useRef<THREE.InstancedMesh>(null)
  const meshRef3 = useRef<THREE.InstancedMesh>(null)

  // Layer 1 — near-background (z: -110 → -140)  visible, semi-detailed
  const layer1 = useMemo(() => {
    const temp = new THREE.Object3D()
    const mats: THREE.Matrix4[] = []
    const cols: THREE.Color[] = []
    const count = 70
    for (let i = 0; i < count; i++) {
      const h = seededRandom(200 + i * 4) * 25 + 20
      const w = seededRandom(201 + i * 4) * 12 + 8
      const x = (seededRandom(202 + i * 4) - 0.5) * 240
      const z = -115 - seededRandom(203 + i * 4) * 30

      // Hide buildings in the forest/countryside area (x < -45)
      if (x < -45) {
        temp.position.set(x, -1000, z)
      } else {
        temp.position.set(x, h / 2, z)
      }

      temp.scale.set(w, h, 10)
      temp.updateMatrix()
      mats.push(temp.matrix.clone())
      cols.push(new THREE.Color('#111118'))
    }
    return { count, mats, cols }
  }, [])

  // Layer 2 — mid-background (z: -145 → -200)  fainter
  const layer2 = useMemo(() => {
    const temp = new THREE.Object3D()
    const mats: THREE.Matrix4[] = []
    const cols: THREE.Color[] = []
    const count = 60
    for (let i = 0; i < count; i++) {
      const h = seededRandom(300 + i * 4) * 35 + 25
      const w = seededRandom(301 + i * 4) * 18 + 10
      const x = (seededRandom(302 + i * 4) - 0.5) * 300
      const z = -150 - seededRandom(303 + i * 4) * 55

      // Hide buildings in the forest/countryside area (x < -45)
      if (x < -45) {
        temp.position.set(x, -1000, z)
      } else {
        temp.position.set(x, h / 2, z)
      }

      temp.scale.set(w, h, 12)
      temp.updateMatrix()
      mats.push(temp.matrix.clone())
      cols.push(new THREE.Color('#0d0d15'))
    }
    return { count, mats, cols }
  }, [])

  // Layer 3 — far silhouettes (z: -210 → -280)  almost invisible, pure depth
  const layer3 = useMemo(() => {
    const temp = new THREE.Object3D()
    const mats: THREE.Matrix4[] = []
    const cols: THREE.Color[] = []
    const count = 50
    for (let i = 0; i < count; i++) {
      const h = seededRandom(400 + i * 4) * 45 + 30
      const w = seededRandom(401 + i * 4) * 30 + 15
      const x = (seededRandom(402 + i * 4) - 0.5) * 380
      const z = -215 - seededRandom(403 + i * 4) * 65

      // Hide buildings in the forest/countryside area (x < -45)
      if (x < -45) {
        temp.position.set(x, -1000, z)
      } else {
        temp.position.set(x, h / 2, z)
      }

      temp.scale.set(w, h, 14)
      temp.updateMatrix()
      mats.push(temp.matrix.clone())
      cols.push(new THREE.Color('#090910'))
    }
    return { count, mats, cols }
  }, [])

  useFrame(() => {
    if (meshRef.current) {
      layer1.mats.forEach((m, i) => {
        meshRef.current!.setMatrixAt(i, m)
        meshRef.current!.setColorAt(i, layer1.cols[i])
      })
      meshRef.current.instanceMatrix.needsUpdate = true
      if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
    }
    if (meshRef2.current) {
      layer2.mats.forEach((m, i) => {
        meshRef2.current!.setMatrixAt(i, m)
        meshRef2.current!.setColorAt(i, layer2.cols[i])
      })
      meshRef2.current.instanceMatrix.needsUpdate = true
      if (meshRef2.current.instanceColor) meshRef2.current.instanceColor.needsUpdate = true
    }
    if (meshRef3.current) {
      layer3.mats.forEach((m, i) => {
        meshRef3.current!.setMatrixAt(i, m)
        meshRef3.current!.setColorAt(i, layer3.cols[i])
      })
      meshRef3.current.instanceMatrix.needsUpdate = true
      if (meshRef3.current.instanceColor) meshRef3.current.instanceColor.needsUpdate = true
    }
  })

  return (
    <>
      <instancedMesh ref={meshRef} args={[undefined, undefined, layer1.count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#111118" />
      </instancedMesh>
      <instancedMesh ref={meshRef2} args={[undefined, undefined, layer2.count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#0d0d15" />
      </instancedMesh>
      <instancedMesh ref={meshRef3} args={[undefined, undefined, layer3.count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color="#090910" />
      </instancedMesh>
    </>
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
  const wallColor = '#2a2830'
  const ceilColor = '#252330'
  const floorColor = '#1e1c28'
  const frameColor = '#6a5030'

  // Door world x center: -20 + (-4.7) = -24.7  (shifted 1 unit right)
  // Passage center shifted to x=-24.7 to align with door
  // Passage x: -24.7 ± 1.2 = -25.9 to -23.5
  const px = -24.7     // x center (aligns with door center -24.7)
  const py = 37.5      // y center (floor≈34.75, ceil≈38.95)
  const pz = -73.25    // passage center z (from -67.5 to -79.0, length 11.5)
  const pW = 2.4       // passage width
  const pH = 4.2       // passage height
  const pL = 11.5      // passage length

  const floorY = py - pH / 2
  const ceilY = py + pH / 2
  const startZ = pz - pL / 2   // = -79.0  (far end, window here)
  const endZ = pz + pL / 2   // = -67.0  (joins building back wall)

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
      <pointLight position={[px, ceilY - 0.5, pz]} intensity={5} distance={8} color="#ffe8d0" decay={1.8} />
    </group>
  )
}

// ─── MISTY FOREST SCENERY (ending — left of passage exit) ───────────────────
// Camera exits the passage window at z ≈ -81.5, x ≈ -24.7, y ≈ 37.
// The forest starts at x ≈ -55 and stretches leftward & deep into z −160.
// Conifers are dark silhouettes; fog planes glow with milky back-light,
// replicating the reference photo's misty mountain valley aesthetic.
function MistyForestConifer({
  position, trunkH = 14, spread = 1.0, dark = 0.5,
}: {
  position: [number, number, number]
  trunkH?: number
  spread?: number
  dark?: number
}) {
  // vary each tree slightly so the row feels organic
  const tC = `hsl(220,8%,${Math.round(dark * 7 + 3)}%)`
  const c1 = `hsl(140,${Math.round(dark * 14 + 4)}%,${Math.round(dark * 6 + 2)}%)`
  const c2 = `hsl(140,${Math.round(dark * 12 + 3)}%,${Math.round(dark * 5 + 3)}%)`
  const c3 = `hsl(140,${Math.round(dark * 10 + 2)}%,${Math.round(dark * 4 + 4)}%)`
  return (
    <group position={position}>
      {/* trunk */}
      <mesh position={[0, trunkH * 0.4, 0]}>
        <cylinderGeometry args={[0.18 * spread, 0.28 * spread, trunkH * 0.8, 5]} />
        <meshLambertMaterial color={tC} />
      </mesh>
      {/* tier 1 — wide base */}
      <mesh position={[0, trunkH * 0.65, 0]}>
        <coneGeometry args={[3.8 * spread, trunkH * 0.55, 6]} />
        <meshLambertMaterial color={c1} />
      </mesh>
      {/* tier 2 */}
      <mesh position={[0, trunkH * 0.80, 0]}>
        <coneGeometry args={[2.8 * spread, trunkH * 0.45, 6]} />
        <meshLambertMaterial color={c2} />
      </mesh>
      {/* tier 3 — spire */}
      <mesh position={[0, trunkH * 0.95, 0]}>
        <coneGeometry args={[1.4 * spread, trunkH * 0.35, 6]} />
        <meshLambertMaterial color={c3} />
      </mesh>
    </group>
  )
}

function MistyForest() {
  // ─ deterministic tree layout ─
  const trees = useMemo(() => {
    const out: Array<{
      x: number; y: number; z: number
      h: number; spread: number; dark: number
    }> = []

    // Safe corridor formula to ensure no trees intersect the camera path.
    // The camera path goes through:
    //   - Beat 8: [-24.7, 36.8, -81.5]
    //   - Beat 9: [-48.0, 30.0, -92.0]
    //   - Beat 10: [-68.0, 23.0, -108.0]
    const keepClearOfCamera = (x: number, z: number): number => {
      let expectedZ = -81.5
      if (x > -48 && x <= -24.7) {
        // segment from exit window to Beat 9
        const pct = (x - (-24.7)) / (-48 - (-24.7))
        expectedZ = -81.5 + pct * (-92.0 - (-81.5))
      } else if (x > -68 && x <= -48) {
        // segment from Beat 9 to Beat 10
        const pct = (x - (-48)) / (-68 - (-48))
        expectedZ = -92.0 + pct * (-108.0 - (-92.0))
      } else if (x <= -68) {
        // path extension deeper into the countryside forest
        const pct = (x - (-68)) / 20
        expectedZ = -108.0 + pct * (-16.0)
      } else {
        return z
      }

      const diff = z - expectedZ
      const minDistance = 14.0 // safety buffer
      if (Math.abs(diff) < minDistance) {
        return diff >= 0 ? expectedZ + minDistance : expectedZ - minDistance
      }
      return z
    }

    // ── Transitional trees close to window exit — framing the immediate countryside transition ──
    const transX = [-30, -35, -40, -45, -50, -52]
    const transZ = [-76, -79, -77, -81, -84, -80]
    transX.forEach((x, i) => {
      const seed = i * 9 + 42
      const rawZ = transZ[i]
      const h = 8 + seededRandom(seed) * 5
      out.push({
        x,
        y: 0,
        z: keepClearOfCamera(x, rawZ),
        h,
        spread: 0.65 + seededRandom(seed + 1) * 0.25,
        dark: 0.4 + seededRandom(seed + 2) * 0.2,
      })
    })

    // Front row  — close to camera path, large + dark (framing boundary on the right)
    const frontX = [-55, -65, -75, -85, -98, -112, -128, -145, -162]
    const frontZ = [-85, -88, -92, -89, -95, -98, -100, -103, -107]
    frontX.forEach((x, i) => {
      const seed = i * 17 + 3
      const rawZ = frontZ[i]
      out.push({
        x, y: 0, z: keepClearOfCamera(x, rawZ),
        h: 14 + seededRandom(seed) * 6,
        spread: 0.85 + seededRandom(seed + 1) * 0.25,
        dark: 0.3 + seededRandom(seed + 2) * 0.2,
      })
    })

    // Mid row — slightly behind, medium size (rich density countryside)
    const midCount = 24
    for (let i = 0; i < midCount; i++) {
      const seed = i * 23 + 50
      const rx = -58 - seededRandom(seed) * 120
      const rz = -92 - seededRandom(seed + 1) * 32
      out.push({
        x: rx,
        y: 0,
        z: keepClearOfCamera(rx, rz),
        h: 10 + seededRandom(seed + 2) * 8,
        spread: 0.65 + seededRandom(seed + 3) * 0.35,
        dark: 0.45 + seededRandom(seed + 4) * 0.25,
      })
    }

    // Back row — far, small + very dark silhouettes (depth layers)
    const backCount = 30
    for (let i = 0; i < backCount; i++) {
      const seed = i * 31 + 120
      const rx = -60 - seededRandom(seed) * 130
      const rz = -115 - seededRandom(seed + 1) * 40
      out.push({
        x: rx,
        y: 0,
        z: keepClearOfCamera(rx, rz),
        h: 8 + seededRandom(seed + 2) * 7,
        spread: 0.5 + seededRandom(seed + 3) * 0.3,
        dark: 0.65 + seededRandom(seed + 4) * 0.2,
      })
    }

    return out
  }, [])

  // Ground plane for the forest floor
  const floorY = 0

  return (
    <group>
      {/* ── FOREST FLOOR ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-100, floorY, -110]}>
        <planeGeometry args={[200, 120]} />
        <meshLambertMaterial color="#0a0d08" />
      </mesh>

      {/* ── TREES ── */}
      {trees.map((t, i) => (
        <MistyForestConifer
          key={i}
          position={[t.x, t.y, t.z]}
          trunkH={t.h}
          spread={t.spread}
          dark={t.dark}
        />
      ))}

      {/* ── FOG PLANES ──
            Layered translucent planes lit from behind, mimicking the
            reference photo’s soft luminous mist between tree layers.
            Pushed back to prevent clipping with the camera path. */}

      {/* Layer A — near, wide, bright */}
      <mesh position={[-130, 22, -145]} rotation={[0, Math.PI * 0.05, 0]}>
        <planeGeometry args={[160, 55]} />
        <meshLambertMaterial
          color="#c8d8e8"
          emissive="#b0c8e0"
          emissiveIntensity={0.55}
          transparent
          opacity={0.13}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Layer B — mid, shifted left, softer */}
      <mesh position={[-140, 18, -155]} rotation={[0, Math.PI * 0.04, 0]}>
        <planeGeometry args={[180, 45]} />
        <meshLambertMaterial
          color="#dce8f0"
          emissive="#c0d8ec"
          emissiveIntensity={0.45}
          transparent
          opacity={0.10}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Layer C — low ground mist, horizontal */}
      <mesh position={[-135, 8, -150]} rotation={[-Math.PI * 0.06, 0, 0]}>
        <planeGeometry args={[200, 60]} />
        <meshLambertMaterial
          color="#e0ecf4"
          emissive="#c8e0f0"
          emissiveIntensity={0.6}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Layer D — deep valley glow corridor */}
      <mesh position={[-145, 25, -165]} rotation={[0, Math.PI * 0.08, 0]}>
        <planeGeometry args={[140, 60]} />
        <meshLambertMaterial
          color="#ffffff"
          emissive="#d8eaf8"
          emissiveIntensity={0.7}
          transparent
          opacity={0.09}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* ── ATMOSPHERIC BACK-LIGHTS ── */}
      {/* Main fog glow — like diffuse sky behind the ridgeline */}
      <pointLight position={[-140, 30, -160]} intensity={28} distance={120} color="#c8dff0" decay={1.4} />
      {/* Secondary fill — spills onto near trees */}
      <pointLight position={[-100, 20, -130]} intensity={12} distance={80} color="#d0e8f4" decay={1.6} />
      {/* Deep valley glow */}
      <pointLight position={[-160, 18, -180]} intensity={18} distance={100} color="#b8d4ec" decay={1.5} />
    </group>
  )
}

// ─── DISTANT MOUNTAIN RANGE ───────────────────────────────────────────────
// Distant, low-poly mountain ridges placed deep in the background.
// They mimic massive peak silhouettes and dissolve gracefully into the overcast atmospheric fog.
function DistantMountain({
  position, scale, rotation = 0, color = '#12141a'
}: {
  position: [number, number, number]
  scale: [number, number, number]
  rotation?: number
  color?: string
}) {
  return (
    <mesh position={position} rotation={[0, rotation, 0]} scale={scale}>
      <coneGeometry args={[1, 1, 4]} />
      <meshLambertMaterial color={color} />
    </mesh>
  )
}

function MountainRange() {
  return (
    <group>
      {/* Mountain 1: Far left massive ridge */}
      <DistantMountain
        position={[-140, 0, -210]}
        scale={[200, 78, 45]}
        rotation={Math.PI * 0.15}
        color="#0b0d12"
      />
      {/* Mountain 2: Far right massive ridge */}
      <DistantMountain
        position={[90, 0, -240]}
        scale={[230, 85, 50]}
        rotation={-Math.PI * 0.08}
        color="#0a0c10"
      />
      {/* Mountain 3: Mid-left high peak */}
      <DistantMountain
        position={[-80, 0, -180]}
        scale={[130, 62, 35]}
        rotation={Math.PI * 0.05}
        color="#0e1016"
      />
      {/* Mountain 4: Far background gap filler */}
      <DistantMountain
        position={[-210, 0, -250]}
        scale={[160, 68, 40]}
        rotation={Math.PI * 0.22}
        color="#08090d"
      />
      {/* Mountain 5: Mid-right ridge */}
      <DistantMountain
        position={[30, 0, -190]}
        scale={[140, 56, 35]}
        rotation={-Math.PI * 0.12}
        color="#0d0f15"
      />
      {/* Mountain 6: Left-side hill for ending screen */}
      <DistantMountain
        position={[-160, 0, -130]}
        scale={[110, 48, 30]}
        rotation={Math.PI * 0.1}
        color="#0f1118"
      />
      {/* Mountain 7: Far-left hill for ending screen */}
      <DistantMountain
        position={[-195, 0, -150]}
        scale={[130, 54, 35]}
        rotation={Math.PI * 0.18}
        color="#0c0d13"
      />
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
      <directionalLight position={[10, 60, 40]} intensity={1.4} color="#d8e8f0" />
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
      camera={{ position: [0, 32, 75], fov: 60 }}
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
      <fog attach="fog" args={['#99aabb', 80, 300]} />
      <color attach="background" args={['#99aabb']} />

      <Lighting />
      <Street />
      <ForegroundBuildings />
      <CityGate />
      <StreetBlock />
      <MidgroundBuildings />
      <HeroBuilding />
      <DevRoom />
      <ExitPassage />
      <SceneDressing />
      <IconicBackgroundTowers />
      <BackgroundSkyline />
      <MountainRange />
      <MistyForest />
      <Rain />
      <CameraRig />
    </Canvas>
  )
}
