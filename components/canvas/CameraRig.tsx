'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { useScroll } from '@/components/ui/ScrollManager'
import * as THREE from 'three'

// ── World coordinates reference ──────────────────────────────────────────────
// HeroBuilding group   : [-20, 25, -62]    (height=50, width=13, depth=11)
// Building occupies:
//   x: -26.5 to -13.5
//   y:  0    to  50
//   z: -67.5 to -56.5
//
// FRONT face (camera enters) : z = -56.5   ← window here, window at world y=38
// BACK  face (camera exits)  : z = -67.5   ← door here at world x=-24.7 (shifted 1 right)
// Entry window center : x=-20, y=38, z=-56.5
// Exit door center    : x=-24.7, y≈36.2, z=-67.5
// Passage             : x=-24.7, z: -67.5 → -79.0  (length 11.5)
// Passage far window  : x=-24.7, z=-79.0
//
// 12-beat journey (11 segments):
//   0 — Street: road center, looking toward building
//   1 — Moving up road, aligning with window
//   2 — Close to front face, level with window
//   3 — Through window, entering room
//   4 — Settle: full interior view, desk visible
//   5 — Pivot left toward gallery wall
//   6 — Gallery close view — all 9 posters
//   7 — Pulling back from gallery, turning to door
//   8 — At door threshold (back wall)
//   9 — Mid-passage
//  10 — Through passage window
//  11 — Rising to sky

const KEYFRAMES = [
  // ── Beat 0 — Street Canyon Wallpaper (road center x=0, looking straight ahead) ──
  {
    position: new THREE.Vector3(0, 6, 50),
    target: new THREE.Vector3(0, 6, -50),
  },

  // ── Beat 1 — Center of the road near the 2nd building (z = -20) ───────────
  {
    position: new THREE.Vector3(0, 18, -20),
    target: new THREE.Vector3(0, 18, -120),
  },

  // ── Beat 2 — Aligned with HeroBuilding, close to front face, at window y ──
  {
    position: new THREE.Vector3(-20, 37.2, -49),
    target: new THREE.Vector3(-20, 38.0, -57),
  },

  // ── Beat 3 — Through window, just inside room (window at z=-56.5) ─────────
  {
    position: new THREE.Vector3(-20, 38, -59),
    target: new THREE.Vector3(-20, 37.5, -66),
  },

  // ── Beat 4 — Settle: full room interior, desk visible ─────────────────────
  {
    position: new THREE.Vector3(-20, 38.0, -60.5),
    target: new THREE.Vector3(-20, 37.5, -67),
  },

  // ── Beat 5 — Pivot left: gallery wall (world x=-26.5) comes into view ─────
  // Gallery world y range: 36.2→39.65. Camera y=39 sees all rows.
  {
    position: new THREE.Vector3(-19.5, 39.0, -62),
    target: new THREE.Vector3(-26.5, 38.5, -62),
  },

  // ── Beat 6 — Gallery close: 5 units from left wall, all 9 posters ─────────
  {
    position: new THREE.Vector3(-21.0, 38.8, -62),
    target: new THREE.Vector3(-26.5, 38.2, -62),
  },

  // ── Beat 7 — Pull back from gallery, turn toward back wall door ───────────
  // Door world: x=-24.7, y=36.5, z=-67.5
  {
    position: new THREE.Vector3(-21.0, 37.5, -63.5),
    target: new THREE.Vector3(-24.7, 36.8, -67.5),
  },

  // ── Beat 8 — At back wall door threshold ─────────────────────────────────
  // Camera just inside room, looking through door into passage
  {
    position: new THREE.Vector3(-24.7, 36.8, -66.2),
    target: new THREE.Vector3(-24.7, 36.5, -74.0),
  },

  // ── Beat 9 — Mid-passage (passage z: -67.5 → -79.0, center -73.25) ───────
  // Passage center x=-24.7, width=2.4
  {
    position: new THREE.Vector3(-24.7, 36.5, -72.0),
    target: new THREE.Vector3(-24.7, 36.5, -79.0),
  },

  // ── Beat 10 — Passing through the window frame (z = -79.0) ───────────────
  // Camera is centered exactly in the window opening (x=-24.7, y=36.8, z=-81.5)
  {
    position: new THREE.Vector3(-24.7, 36.8, -81.5),
    target: new THREE.Vector3(-24.7, 36.8, -89.0),
  },

  // ── Beat 11 — Rising to the sky and turning back to look at the skyline ──
  {
    position: new THREE.Vector3(-24.7, 54, -98),
    target: new THREE.Vector3(-20, 72, -82),
  },
]

export default function CameraRig() {
  const { camera } = useThree()
  const { progress } = useScroll()
  const currentPos = useRef(new THREE.Vector3(0, 4, 35))
  const currentTarget = useRef(new THREE.Vector3(-10, 18, -30))

  useFrame(() => {
    const total = KEYFRAMES.length - 1   // 10
    const scaled = progress * total        // 0 → 10
    const indexA = Math.min(Math.floor(scaled), total - 1)
    const indexB = Math.min(indexA + 1, total)
    const t = scaled - indexA

    // Smooth ease in-out per segment
    const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t

    const targetPos = new THREE.Vector3().lerpVectors(
      KEYFRAMES[indexA].position, KEYFRAMES[indexB].position, eased,
    )
    const targetLook = new THREE.Vector3().lerpVectors(
      KEYFRAMES[indexA].target, KEYFRAMES[indexB].target, eased,
    )

    // Tighter follow when inside room (beats 3–8), looser outside/passage
    const insideRoom = scaled > 2.5 && scaled < 8.0
    const lerpSpeed = insideRoom ? 0.04 : 0.055

    currentPos.current.lerp(targetPos, lerpSpeed)
    currentTarget.current.lerp(targetLook, lerpSpeed)

    camera.position.copy(currentPos.current)
    camera.lookAt(currentTarget.current)
  })

  return null
}