'use client'

import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'

// Room constants — must match CameraRig + HeroBuilding geometry
// World center: [-20, 38, -62]
// W=13  x: -26.5 → -13.5
// H=6.5 y:  34.75 → 41.25
// D=11  z: -67.5  → -56.5
// Front wall (z = +D/2 = +5.5 local, world z=-56.5) — OPEN for camera entry
// Left wall  (x = -W/2 = -6.5 local, world x=-26.5)  — GALLERY WALL
// Door: front-left corner, local x≈-5.5→-6.5, local z≈+4.0→+5.5

const W = 13
const H = 6.5
const D = 11

// ─── PROJECT FRAME ────────────────────────────────────────────────────────────
// Used for the gallery wall — each frame is a poster-style painting
function ProjectFrame({
  position,
  rotation,
  project,
  accent,
  posterTop,
  posterBot,
  frameW = 0.9,
  frameH = 1.05,
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  project: { title: string; desc: string; tech: string[] }
  accent: string
  posterTop: string
  posterBot: string
  frameW?: number
  frameH?: number
}) {
  const [hovered, setHovered] = useState(false)
  const refGroup = useRef<THREE.Group>(null)
  const refMat = useRef<THREE.MeshLambertMaterial>(null)

  useFrame(() => {
    if (!refGroup.current) return
    // Scale pop
    const scaleTarget = hovered ? 1.04 : 1.0
    refGroup.current.scale.x += (scaleTarget - refGroup.current.scale.x) * 0.1
    refGroup.current.scale.y += (scaleTarget - refGroup.current.scale.y) * 0.1
    refGroup.current.scale.z += (scaleTarget - refGroup.current.scale.z) * 0.1
    // Emissive glow
    if (refMat.current) {
      const emTarget = hovered ? 0.35 : 0.0
      refMat.current.emissiveIntensity += (emTarget - refMat.current.emissiveIntensity) * 0.1
    }
  })

  // sizing tweaks to create narrower, slightly taller, and more breathable posters
  const widthScale = 0.82  // portrait width
  const heightScale = 1.0  // no inflation — frameH is exact
  const innerW = frameW * widthScale
  const innerH = frameH * heightScale
  const t = 0.04 // ultra-thin matte frame thickness
  const depth = 0.02

  return (
    <group ref={refGroup} position={position} rotation={rotation ?? [0, 0, 0]}>
      {/* Thin matte-black frame (four slim bars) */}
      {(() => {
        // use computed innerW/innerH/t/depth from outer scope for consistent sizing
        return (
          <group renderOrder={10}>
            {/* Top */}
            <mesh position={[0, innerH / 2 + t / 2 - 0.01, depth]}>
              <boxGeometry args={[innerW + t * 2, t, depth]} />
              <meshLambertMaterial color="#0b0b0b" />
            </mesh>
            {/* Bottom */}
            <mesh position={[0, -innerH / 2 - t / 2 + 0.01, depth]}>
              <boxGeometry args={[innerW + t * 2, t, depth]} />
              <meshLambertMaterial color="#0b0b0b" />
            </mesh>
            {/* Left */}
            <mesh position={[-(innerW / 2) - t / 2 + 0.01, 0, depth]}>
              <boxGeometry args={[t, innerH + t * 2, depth]} />
              <meshLambertMaterial color="#0b0b0b" />
            </mesh>
            {/* Right */}
            <mesh position={[(innerW / 2) + t / 2 - 0.01, 0, depth]}>
              <boxGeometry args={[t, innerH + t * 2, depth]} />
              <meshLambertMaterial color="#0b0b0b" />
            </mesh>
          </group>
        )
      })()}

      {/* Poster canvas — hover target */}
      <mesh
        renderOrder={11}
        position={[0, 0, 0.03]}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
      >
        <planeGeometry args={[innerW - 0.025, innerH - 0.025]} />
        <meshLambertMaterial
          ref={refMat}
          color={posterBot}
          emissive={new THREE.Color(posterBot)}
          emissiveIntensity={0}
        />
      </mesh>

      {/* Subtle slim backing to lift the poster off the wall */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[innerW - 0.015, innerH - 0.015]} />
        <meshLambertMaterial color="#000000" transparent opacity={0.03} />
      </mesh>
      {/* Hover project detail card */}
      {hovered && (
        <Html position={[0, 0, 0.6]} center style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(12,12,14,0.86)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '8px',
            padding: '14px',
            width: '220px',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
            fontFamily: 'system-ui, sans-serif',
          }}>
            <div style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px', letterSpacing: '0.01em' }}>
              {project.title}
            </div>
            <div style={{ color: '#c7cbd6', fontSize: '0.74rem', lineHeight: 1.45, marginBottom: '10px' }}>
              {project.desc}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {project.tech.map((t) => (
                <span key={t} style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  borderRadius: '6px',
                  color: '#e6e8ec',
                  fontSize: '0.62rem',
                  padding: '4px 8px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}>{t}</span>
              ))}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ─── CURTAIN ──────────────────────────────────────────────────────────────────
function Curtain({ side }: { side: 'left' | 'right' }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((s) => {
    if (!ref.current) return
    ref.current.rotation.z =
      Math.sin(s.clock.elapsedTime * 0.35 + (side === 'right' ? 1 : 0)) * 0.012
  })
  return (
    <mesh ref={ref} position={[side === 'left' ? -0.85 : 0.85, 0.3, 0]}>
      <planeGeometry args={[0.85, 3.8, 1, 8]} />
      <meshLambertMaterial color="#8c4040" side={THREE.DoubleSide} transparent opacity={0.88} />
    </mesh>
  )
}

// ─── PENDANT LAMP ─────────────────────────────────────────────────────────────
function PendantLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 1.2, 5]} />
        <meshLambertMaterial color="#555560" />
      </mesh>
      <mesh>
        <coneGeometry args={[0.5, 0.6, 10, 1, true]} />
        <meshLambertMaterial color="#7a5535" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.28, 10]} />
        <meshLambertMaterial color="#fff8e0" emissive="#ffcc44" emissiveIntensity={4} />
      </mesh>
      <pointLight position={[0, -0.5, 0]} intensity={5} distance={9} color="#ffeeaa" decay={2} />
    </group>
  )
}

// ─── BOOKSHELF ────────────────────────────────────────────────────────────────
function Bookshelf({ position }: { position: [number, number, number] }) {
  const books = ['#8B2020', '#2a3a8a', '#2a7040', '#804010', '#602a80', '#7a3020', '#1a6060', '#904030', '#203a80']
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.32, 3.6, 1.9]} />
        <meshLambertMaterial color="#5c3a1e" />
      </mesh>
      {[-1.1, -0.15, 0.8].map((y, si) => (
        <group key={si}>
          <mesh position={[0.17, y - 0.06, 0]}>
            <boxGeometry args={[0.04, 0.07, 1.82]} />
            <meshLambertMaterial color="#7a5030" />
          </mesh>
          {books.slice(si * 3, si * 3 + 3).map((color, bi) => {
            const bh = 0.72 + bi * 0.08
            return (
              <mesh key={bi} position={[0.18, y + bh / 2 - 0.02, -0.65 + bi * 0.62]}>
                <boxGeometry args={[0.11, bh, 0.16]} />
                <meshLambertMaterial color={color} />
              </mesh>
            )
          })}
        </group>
      ))}
    </group>
  )
}

// ─── DESK SETUP ───────────────────────────────────────────────────────────────
function MonitorWallpaper({
  position,
  rotation = [0, 0, 0],
  size = [2.1, 1.2],
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  size?: [number, number]
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 292
    const ctx = canvas.getContext('2d')

    if (!ctx) return null

    const sky = ctx.createLinearGradient(0, 0, 0, 190)
    sky.addColorStop(0, '#4fb3de')
    sky.addColorStop(0.55, '#8acbe4')
    sky.addColorStop(1, '#cfdfdc')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    ctx.beginPath()
    ctx.ellipse(80, 95, 58, 32, -0.18, 0, Math.PI * 2)
    ctx.ellipse(425, 55, 86, 38, 0.05, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#7fa0aa'
    ctx.beginPath()
    ctx.moveTo(0, 180)
    ctx.lineTo(245, 58)
    ctx.lineTo(512, 174)
    ctx.lineTo(512, 230)
    ctx.lineTo(0, 230)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#f5ead2'
    ctx.beginPath()
    ctx.moveTo(138, 152)
    ctx.lineTo(244, 58)
    ctx.lineTo(375, 151)
    ctx.lineTo(306, 128)
    ctx.lineTo(282, 160)
    ctx.lineTo(249, 103)
    ctx.lineTo(214, 161)
    ctx.lineTo(194, 126)
    ctx.closePath()
    ctx.fill()

    ctx.strokeStyle = '#6e8d9c'
    ctx.lineWidth = 3
    ;[
      [[244, 70], [232, 126], [218, 158]],
      [[258, 88], [292, 134], [322, 155]],
      [[221, 100], [198, 137], [180, 158]],
      [[280, 103], [302, 122], [340, 146]],
    ].forEach((line) => {
      ctx.beginPath()
      line.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))
      ctx.stroke()
    })

    const field = ctx.createLinearGradient(0, 190, 0, 292)
    field.addColorStop(0, '#dfb15a')
    field.addColorStop(1, '#f0c46a')
    ctx.fillStyle = field
    ctx.fillRect(0, 190, 512, 102)

    ctx.strokeStyle = 'rgba(255,225,145,0.55)'
    ctx.lineWidth = 1
    for (let i = 0; i < 55; i++) {
      const x = (i * 37) % 512
      const y = 208 + ((i * 19) % 70)
      ctx.beginPath()
      ctx.moveTo(x, 292)
      ctx.lineTo(x + ((i % 5) - 2) * 3, y)
      ctx.stroke()
    }

    ctx.fillStyle = '#eff2ee'
    ctx.beginPath()
    ctx.roundRect(145, 213, 150, 36, 8)
    ctx.fill()
    ctx.fillStyle = '#d8dedc'
    ctx.beginPath()
    ctx.roundRect(178, 192, 82, 33, 10)
    ctx.fill()
    ctx.fillStyle = '#1c2730'
    ctx.fillRect(187, 199, 60, 18)
    ctx.fillStyle = '#1c1d22'
    ctx.beginPath()
    ctx.arc(170, 249, 14, 0, Math.PI * 2)
    ctx.arc(271, 249, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#d04436'
    ctx.beginPath()
    ctx.arc(153, 232, 6, 0, Math.PI * 2)
    ctx.arc(176, 232, 6, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#1c1b20'
    ctx.beginPath()
    ctx.arc(302, 185, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#22262c'
    ctx.fillRect(294, 196, 19, 44)
    ctx.fillStyle = '#5d86aa'
    ctx.fillRect(296, 235, 8, 42)
    ctx.fillRect(306, 235, 9, 42)
    ctx.strokeStyle = '#121418'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(296, 205)
    ctx.lineTo(282, 222)
    ctx.moveTo(312, 205)
    ctx.lineTo(328, 222)
    ctx.stroke()

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
    return texture
  }, [])

  if (!texture) return null

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function CodeScreen({
  position,
  rotation = [0, 0, 0],
  size = [1, 1],
}: {
  position: [number, number, number]
  rotation?: [number, number, number]
  size?: [number, number]
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 384
    const ctx = canvas.getContext('2d')

    if (!ctx) return null

    ctx.fillStyle = '#11141a'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#1f242d'
    ctx.fillRect(0, 0, canvas.width, 26)
    ctx.fillStyle = '#3aa7ff'
    ctx.fillRect(10, 8, 11, 11)
    ctx.fillStyle = '#c8d2dc'
    ctx.font = '10px monospace'
    ctx.fillText('DevRoom.tsx', 34, 17)

    const colors = ['#7dd3fc', '#c084fc', '#fbbf24', '#86efac', '#fca5a5', '#d1d5db']
    for (let i = 0; i < 30; i++) {
      const y = 46 + i * 10
      const indent = 16 + (i % 5) * 12
      const w = 42 + ((i * 29) % 116)
      ctx.fillStyle = colors[i % colors.length]
      ctx.globalAlpha = i % 7 === 0 ? 0.35 : 0.78
      ctx.fillRect(indent, y, w, 3)
      if (i % 3 === 0) {
        ctx.fillStyle = '#64748b'
        ctx.fillRect(12, y, 9, 3)
      }
    }
    ctx.globalAlpha = 1

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 4
    texture.needsUpdate = true
    return texture
  }, [])

  if (!texture) return null

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function DeskSetup({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Surface */}
      <mesh>
        <boxGeometry args={[5.4, 0.09, 2.1]} />
        <meshLambertMaterial color="#4a3018" />
      </mesh>
      {/* Legs */}
      {([-2.45, 2.45] as number[]).map((dx) =>
        ([-0.88, 0.88] as number[]).map((dz) => (
          <mesh key={`${dx}${dz}`} position={[dx, -0.78, dz]}>
            <boxGeometry args={[0.09, 1.56, 0.09]} />
            <meshLambertMaterial color="#301808" />
          </mesh>
        )),
      )}
      {/* Main monitor */}
      <mesh position={[0.5, 0.75, -0.6]}>
        <boxGeometry args={[2.36, 1.42, 0.16]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      <mesh position={[0.5, 0.12, -0.51]}>
        <boxGeometry args={[2.42, 0.18, 0.08]} />
        <meshLambertMaterial color="#080910" />
      </mesh>
      {/* Screen */}
      <MonitorWallpaper position={[0.5, 0.78, -0.505]} size={[2.04, 1.08]} />
      <mesh position={[0.5, 0.78, -0.498]}>
        <planeGeometry args={[2.04, 1.08]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} depthWrite={false} />
      </mesh>
      <mesh position={[0.5, 1.38, -0.49]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshLambertMaterial color="#050509" />
      </mesh>
      {/* Monitor stand */}
      <mesh position={[0.5, 0.04, -0.61]}>
        <boxGeometry args={[0.28, 0.34, 0.12]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      <mesh position={[0.5, 0.02, -0.42]} scale={[1.18, 1, 0.52]}>
        <cylinderGeometry args={[0.42, 0.5, 0.055, 24]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      <mesh position={[0.5, 0.052, -0.42]} scale={[1.08, 1, 0.46]}>
        <cylinderGeometry args={[0.38, 0.38, 0.018, 24]} />
        <meshLambertMaterial color="#252532" />
      </mesh>
      <mesh position={[0.5, 0.22, -0.6]}>
        <boxGeometry args={[0.46, 0.1, 0.1]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      {/* Side monitor */}
      <mesh position={[-1.55, 0.83, -0.55]} rotation={[0, 0.32, 0]}>
        <boxGeometry args={[0.95, 1.64, 0.09]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      <CodeScreen position={[-1.55, 0.83, -0.49]} rotation={[0, 0.32, 0]} size={[0.78, 1.42]} />
      <mesh position={[-1.55, 0.05, -0.52]} rotation={[0, 0.32, 0]}>
        <boxGeometry args={[0.22, 0.46, 0.06]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      <mesh position={[-1.55, -0.08, -0.36]} rotation={[0, 0.32, 0]}>
        <boxGeometry args={[0.7, 0.05, 0.38]} />
        <meshLambertMaterial color="#0e0e16" />
      </mesh>
      {/* Keyboard */}
      <mesh position={[0.5, 0.07, 0.28]}>
        <boxGeometry args={[1.85, 0.05, 0.62]} />
        <meshLambertMaterial color="#181822" />
      </mesh>
      {/* Mouse */}
      <mesh position={[1.82, 0.06, 0.27]}>
        <boxGeometry args={[0.27, 0.055, 0.43]} />
        <meshLambertMaterial color="#20202e" />
      </mesh>
      {/* Desk lamp */}
      <mesh position={[2.35, 0.38, -0.38]}>
        <cylinderGeometry args={[0.045, 0.065, 0.78, 6]} />
        <meshLambertMaterial color="#555565" />
      </mesh>
      <mesh position={[2.35, 0.85, -0.28]} rotation={[0.45, 0, 0]}>
        <coneGeometry args={[0.26, 0.42, 8, 1, true]} />
        <meshLambertMaterial color="#ffe0aa" emissive="#ffcc44" emissiveIntensity={0.8} side={THREE.BackSide} />
      </mesh>
      <pointLight position={[2.35, 0.65, -0.15]} intensity={4} distance={4} color="#ffdd88" decay={2} />
      {/* Plant */}
      <mesh position={[-2.35, 0.17, -0.55]}>
        <cylinderGeometry args={[0.2, 0.16, 0.34, 7]} />
        <meshLambertMaterial color="#7a5028" />
      </mesh>
      <mesh position={[-2.35, 0.47, -0.55]}>
        <sphereGeometry args={[0.3, 8, 7]} />
        <meshLambertMaterial color="#386028" />
      </mesh>
      {/* Coffee mug */}
      <mesh position={[1.95, 0.17, -0.28]}>
        <cylinderGeometry args={[0.12, 0.1, 0.3, 10]} />
        <meshLambertMaterial color="#e8e8f0" />
      </mesh>
      {/* Monitor blue glow */}
      <pointLight position={[0.5, 0.4, -0.18]} intensity={1.5} distance={3} color="#2244aa" decay={2} />
    </group>
  )
}

// ─── CHAIR ────────────────────────────────────────────────────────────────────
function Chair({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation ?? [0, 0, 0]}>
      <mesh><boxGeometry args={[1.45, 0.11, 1.45]} /><meshLambertMaterial color="#0d0d18" /></mesh>
      <mesh position={[0, 0.72, -0.62]}><boxGeometry args={[1.45, 1.44, 0.11]} /><meshLambertMaterial color="#0d0d18" /></mesh>
      <mesh position={[0, 1.55, -0.57]}><boxGeometry args={[0.95, 0.48, 0.11]} /><meshLambertMaterial color="#0d0d18" /></mesh>
      {([-0.68, 0.68] as number[]).map((x) => (
        <mesh key={x} position={[x, 0.28, 0]}><boxGeometry args={[0.1, 0.1, 1.45]} /><meshLambertMaterial color="#1a1a28" /></mesh>
      ))}
      <mesh position={[0, -0.52, 0]}><cylinderGeometry args={[0.07, 0.07, 1.0, 6]} /><meshLambertMaterial color="#333345" /></mesh>
      <mesh position={[0, -1.08, 0]}><cylinderGeometry args={[0.52, 0.52, 0.065, 5]} /><meshLambertMaterial color="#222235" /></mesh>
    </group>
  )
}

// ─── COUCH ────────────────────────────────────────────────────────────────────
function Couch({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation ?? [0, 0, 0]}>
      <mesh position={[0, 0, 0]}><boxGeometry args={[3.2, 0.45, 1.4]} /><meshLambertMaterial color="#6a7a8a" /></mesh>
      <mesh position={[0, 0.58, -0.6]}><boxGeometry args={[3.2, 1.15, 0.2]} /><meshLambertMaterial color="#6a7a8a" /></mesh>
      {([-1.55, 1.55] as number[]).map((x) => (
        <mesh key={x} position={[x, 0.22, -0.1]}><boxGeometry args={[0.22, 0.65, 1.2]} /><meshLambertMaterial color="#5a6a78" /></mesh>
      ))}
      <mesh position={[0, 0.28, 0.1]}><boxGeometry args={[2.7, 0.15, 1.1]} /><meshLambertMaterial color="#7a8a9a" /></mesh>
      {([-1.4, 1.4] as number[]).map((x) =>
        ([-0.55, 0.55] as number[]).map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.28, z]}><boxGeometry args={[0.14, 0.56, 0.14]} /><meshLambertMaterial color="#4a3520" /></mesh>
        )),
      )}
    </group>
  )
}

// ─── DEV ROOM ─────────────────────────────────────────────────────────────────
export default function DevRoom() {
  const [rx, ry, rz] = [-20, 38, -62]

  // 9 projects for gallery wall — you can fill in your real project details later
  const projects = [
    { title: 'AI Assistant', desc: 'Conversational AI with memory and tool use.', tech: ['Python', 'LangChain', 'FastAPI'] },
    { title: 'DevTrack', desc: 'Full-stack project management with real-time sync.', tech: ['Next.js', 'Prisma', 'WebSockets'] },
    { title: 'NeuralViz', desc: 'Interactive neural network visualizer for education.', tech: ['React', 'Three.js', 'TF.js'] },
    { title: 'PortfolioOS', desc: 'This very site — cinematic scroll portfolio.', tech: ['Next.js', 'Three.js', 'R3F'] },
    { title: 'DataPulse', desc: 'Real-time analytics dashboard with live charts.', tech: ['D3.js', 'Node', 'Socket.io'] },
    { title: 'SketchAI', desc: 'AI-powered whiteboard and diagram generator.', tech: ['Python', 'OpenAI', 'Canvas API'] },
    { title: 'GridLang', desc: 'Toy programming language with visual AST explorer.', tech: ['Rust', 'WASM', 'React'] },
    { title: 'PhysicsSim', desc: 'Browser-based rigid-body physics simulator.', tech: ['Three.js', 'Rapier', 'TypeScript'] },
    { title: 'OpenNotes', desc: 'Markdown knowledge base with graph view.', tech: ['Electron', 'SQLite', 'Tailwind'] },
  ]

  // Accent colours — vivid, bold, varied like real movie posters
  const accents = [
    '#c8382a', // bold red
    '#1a5fa8', // deep blue
    '#e8a020', // warm gold/yellow
    '#2a7a3a', // forest green
    '#8a2a8a', // purple
    '#c85a20', // burnt orange
    '#1a6a6a', // teal
    '#d4202a', // crimson
    '#2a3a9a', // navy blue
  ]

  // Poster-style gradient pairs [top color, bottom color] for each frame canvas
  const posterGradients = [
    ['#c8382a', '#1a0a0a'],
    ['#0a1a3a', '#1a5fa8'],
    ['#e8a020', '#2a1a00'],
    ['#0a2a10', '#2a7a3a'],
    ['#1a0a2a', '#8a2a8a'],
    ['#2a1000', '#c85a20'],
    ['#001a1a', '#1a6a6a'],
    ['#2a0005', '#d4202a'],
    ['#0a0a2a', '#2a3a9a'],
  ]

  // ── Gallery wall layout — BEHIND THE SOFA, centered at z=0 ────────────────
  // Sofa is at local z=0. Frames cluster around z=0 on the left wall.
  // 9 frames in 3 cols × 3 rows. Col z: -2.2, 0, +2.2  (tighter, above sofa)
  // Row y: top=+1.5, mid=-0.0, bot=-1.5  (sofa backrest top ≈ local y=-1.5)
  const galleryPositions: Array<{ x: number; y: number }> = [
    // TOP ROW
    { x: -1.35, y: 1.2 },
    { x: 0, y: 1.2 },
    { x: 1.35, y: 1.2 },

    // MIDDLE ROW
    { x: -1.35, y: 0 },
    { x: 0, y: 0 },
    { x: 1.35, y: 0 },

    // BOTTOM ROW
    { x: -1.35, y: -1.2 },
    { x: 0, y: -1.2 },
    { x: 1.35, y: -1.2 },
  ]

  // Door geometry on back wall (z = -D/2 local = -5.5)
  // Door opening: local x from -5.5 to -3.9 (shifted 1 unit right from original -6.5→-4.9)
  // Floor local y = -H/2 = -3.25   door top local y = -3.25+3.5 = 0.25
  const doorW = 1.6
  const doorH = 3.5
  const doorX = -W / 2 + doorW / 2 + 1.0  // = -4.7  (shifted 1 unit right)
  const doorBotY = -H / 2              // floor level
  const doorTopY = doorBotY + doorH    // = -3.25 + 3.5 = 0.25
  const doorCtrY = doorBotY + doorH / 2  // = -3.25 + 1.75 = -1.5

  // Front wall sections around the medium window (center) and door (left)
  // Window: local x center=0, half-width 2.2, center y=oy_local (from building group)
  // In room-local coords the opening is at local y ≈ 0 (matches oy=13 in building, which is world 38)
  // We don't render the front wall here — HeroBuilding handles that facade.
  // But we DO render the door frame on the front wall interior side.

  return (
    <group position={[rx, ry, rz]}>

      {/* ── FLOOR ── */}
      <mesh position={[0, -H / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshLambertMaterial color="#e8d5c4" />
      </mesh>
      {/* Rug under desk area */}
      <mesh position={[1.5, -H / 2 + 0.01, 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.8, 3.6]} />
        <meshLambertMaterial color="#b8607a" />
      </mesh>

      {/* ── CEILING ── */}
      <mesh position={[0, H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshLambertMaterial color="#fce8ee" />
      </mesh>

      {/* ── BACK WALL (z = -D/2) — split around door opening ──
           doorX=-4.7, doorW=1.6 → door spans x: -5.5 to -3.9
           doorTopY=0.25, floor=-3.25
      ── */}
      {/* Top strip — full width, above door lintel */}
      <mesh position={[0, (H / 2 + doorTopY) / 2, -D / 2]}>
        <planeGeometry args={[W, H / 2 - doorTopY]} />
        <meshLambertMaterial color="#f9dde6" />
      </mesh>
      {/* Left panel — left of door opening, full door height */}
      <mesh position={[(-W / 2 + doorX - doorW / 2) / 2, doorCtrY, -D / 2]}>
        <planeGeometry args={[doorX - doorW / 2 + W / 2, doorH]} />
        <meshLambertMaterial color="#f9dde6" />
      </mesh>
      {/* Right panel — right of door opening, full door height */}
      <mesh position={[(doorX + doorW / 2 + W / 2) / 2, doorCtrY, -D / 2]}>
        <planeGeometry args={[W / 2 - (doorX + doorW / 2), doorH]} />
        <meshLambertMaterial color="#f9dde6" />
      </mesh>

      {/* ── LEFT WALL (x = -W/2) — GALLERY WALL ── */}
      <mesh position={[-W / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshLambertMaterial color="#fad8e4" />
      </mesh>

      {/* ── RIGHT WALL (x = +W/2) ── */}
      <mesh position={[W / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[D, H]} />
        <meshLambertMaterial color="#f8dae5" />
      </mesh>

      {/* ── FRONT WALL — split around window (center) and door (left) ────────
           HeroBuilding renders the exterior facade.
           We render the INTERIOR side of the front wall so the room looks closed
           when camera is inside, except for the window opening and the door gap.
           Window opening: local x ±2.2, local y ≈ 0, half-height 2.0
           Door opening:   local x doorX ± doorW/2, local y doorCtrY ± doorH/2    ──*/}

      {/* Front interior — top strip (above window and above door) */}
      <mesh position={[0, H / 2 - 0.6, D / 2 - 0.08]}>
        <planeGeometry args={[W, 1.2]} />
        <meshLambertMaterial color="#fce0e8" side={THREE.BackSide} />
      </mesh>

      {/* Front interior — right of window */}
      <mesh position={[(2.2 + W / 2) / 2 + 0.1, 0, D / 2 - 0.08]}>
        <planeGeometry args={[W / 2 - 2.2 - 0.1, H - 1.2]} />
        <meshLambertMaterial color="#fce0e8" side={THREE.BackSide} />
      </mesh>

      {/* Front interior — left of window */}
      <mesh position={[(-2.2 + -W / 2) / 2, doorCtrY - 0.2, D / 2 - 0.08]}>
        <planeGeometry args={[W / 2 - 2.2, doorH]} />
        <meshLambertMaterial color="#fce0e8" side={THREE.BackSide} />
      </mesh>

      {/* ── DOOR FRAME (interior, BACK WALL) ── */}
      {/* Top bar */}
      <mesh position={[doorX, doorTopY + 0.1, -D / 2 + 0.55]}>
        <boxGeometry args={[doorW + 0.22, 0.2, 0.12]} />
        <meshLambertMaterial color="#8a6840" />
      </mesh>
      {/* Left jamb — clamped inside room (left wall x = -W/2 = -6.5) */}
      <mesh position={[doorX - doorW / 2 + 0.1, doorCtrY, -D / 2 + 0.55]}>
        <boxGeometry args={[0.14, doorH + 0.2, 0.12]} />
        <meshLambertMaterial color="#8a6840" />
      </mesh>
      {/* Right jamb */}
      <mesh position={[doorX + doorW / 2 + 0.07, doorCtrY, -D / 2 + 0.55]}>
        <boxGeometry args={[0.14, doorH + 0.2, 0.12]} />
        <meshLambertMaterial color="#8a6840" />
      </mesh>
      {/* Door leaf — slightly ajar so camera can see passage beyond */}
      <mesh position={[doorX + 0.05, doorCtrY, -D / 2 + 0.7]} rotation={[0, -0.35, 0]}>
        <boxGeometry args={[doorW - 0.14, doorH - 0.08, 0.07]} />
        <meshLambertMaterial color="#7a5c30" />
      </mesh>

      {/* ── RIGHT WALL WINDOW — glowing warm light ── */}
      <mesh position={[W / 2 - 0.015, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshLambertMaterial color="#fff0d0" emissive="#ffcc88" emissiveIntensity={2.5} />
      </mesh>
      {/* Window frame bars — right wall */}
      <mesh position={[W / 2 - 0.04, 2.1, 0]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[3.5, 0.12, 0.08]} /><meshLambertMaterial color="#9a8060" /></mesh>
      <mesh position={[W / 2 - 0.04, -1.1, 0]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[3.5, 0.12, 0.08]} /><meshLambertMaterial color="#9a8060" /></mesh>
      <mesh position={[W / 2 - 0.04, 0.5, -1.6]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[0.1, 3.4, 0.08]} /><meshLambertMaterial color="#9a8060" /></mesh>
      <mesh position={[W / 2 - 0.04, 0.5, 1.6]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[0.1, 3.4, 0.08]} /><meshLambertMaterial color="#9a8060" /></mesh>
      <mesh position={[W / 2 - 0.04, 0.5, 0.0]} rotation={[0, -Math.PI / 2, 0]}><boxGeometry args={[0.08, 3.4, 0.08]} /><meshLambertMaterial color="#9a8060" /></mesh>
      <pointLight position={[W / 2 - 2.5, 0.5, 0]} intensity={18} distance={16} color="#fff0d0" decay={1.5} />

      {/* ── PENDANT LAMPS ── */}
      <PendantLamp position={[-1.5, H / 2, 0.5]} />
      <PendantLamp position={[2.8, H / 2, -1.0]} />

      {/* ── ROOM FILL LIGHTS — warm pink tinted (optimized from 6 lights to 2) ── */}
      <pointLight position={[0, 2.5, 0]} intensity={35} distance={22} color="#ffe8f0" decay={1.0} />
      {/* Gallery wall lights — centered behind sofa */}
      <pointLight position={[-4.5, 1.5, 0]} intensity={26} distance={15} color="#ffe4f0" decay={1.0} />

      {/* ── DESK + CHAIR ── */}
      <DeskSetup position={[1.5, -H / 2 + 0.88, -1.7]} />
      <Chair position={[1.5, -H / 2 + 0.05, 0.5]} rotation={[0, Math.PI, 0]} />

      {/* ── BOOKSHELF — right wall, back area ── */}
      <Bookshelf position={[W / 2 - 0.32, -0.25, -3.2]} />

      {/* ── COUCH — below gallery, against left wall, facing desk (+x direction) ── */}
      <Couch position={[-W / 2 + 2.2, -H / 2 + 0.5, 0.0]} rotation={[0, Math.PI / 2, 0]} />

      {/* ── FLOOR LAMP — right-back corner ── */}
      {/* Base */}
      <mesh position={[W / 2 - 0.55, -H / 2 + 0.58, -D / 2 + 0.55]}>
        <cylinderGeometry args={[0.38, 0.32, 1.16, 8]} />
        <meshLambertMaterial color="#5a3a1e" />
      </mesh>
      {/* Base plate */}
      <mesh position={[W / 2 - 0.55, -H / 2 + 1.18, -D / 2 + 0.55]}>
        <cylinderGeometry args={[0.41, 0.41, 0.055, 8]} />
        <meshLambertMaterial color="#7a5030" />
      </mesh>
      {/* Pole */}
      <mesh position={[W / 2 - 0.55, -H / 2 + 1.65, -D / 2 + 0.55]}>
        <cylinderGeometry args={[0.055, 0.075, 0.88, 6]} />
        <meshLambertMaterial color="#aaa090" />
      </mesh>
      {/* Shade */}
      <mesh position={[W / 2 - 0.55, -H / 2 + 2.18, -D / 2 + 0.55]}>
        <coneGeometry args={[0.3, 0.5, 8, 1, true]} />
        <meshLambertMaterial color="#e8d8b0" emissive="#ffeecc" emissiveIntensity={0.55} side={THREE.BackSide} />
      </mesh>
      <pointLight position={[W / 2 - 0.55, -H / 2 + 2.0, -D / 2 + 0.55]} intensity={2.5} distance={5} color="#ffeecc" decay={2} />

      {/* ── GALLERY WALL — 9 project frames on left wall (x = -W/2) ──────────
           Each frame is positioned in room-local space.
           rotation [0, Math.PI/2, 0] makes them face +X (into the room).           ──*/}
      {galleryPositions.map((gp, i) => (
        <ProjectFrame
          key={i}
          position={[-W / 2 + 0.4, gp.y, gp.x]}
          rotation={[0, Math.PI / 2, 0]}
          project={projects[i]}
          accent={accents[i]}
          posterTop={posterGradients[i][0]}
          posterBot={posterGradients[i][1]}
        />
      ))}

      {/* ── GALLERY picture rail — spans z: -2.5 to +2.5 behind sofa ── */}
      <mesh position={[-W / 2 + 0.42, H / 2 - 0.8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[5.2, 0.055, 0.055]} />
        <meshLambertMaterial color="#9a7060" />
      </mesh>

    </group>
  )
}
