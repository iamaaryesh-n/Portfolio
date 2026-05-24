'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { useScroll } from '@/components/ui/ScrollManager'
import * as THREE from 'three'

const HOLD_SECONDS = 2
const MAX_PROGRESS_PER_SECOND = 0.085
const HOLD_POINTS = [
  3 / 10, // desk view after entering the room
  4 / 10, // gallery wall view
]

// ── World coordinates reference ──────────────────────────────────────────────
// HeroBuilding group   : [-20, 25, -62]    (height=50, width=13, depth=11)
// Building occupies:
//   x: -26.5 to -13.5  |  y: 0 to 50  |  z: -67.5 to -56.5
//
// FRONT face (camera enters) : z = -56.5  ← window center x=-20, y=38
// BACK  face (camera exits)  : z = -67.5  ← door center  x=-24.7
// Passage                    : z: -67.5 → -79.0  (window at z=-79.0)
//
// 11-beat journey (10 segments) — compact cinematic pacing:
//   0 — City wallpaper: road center, gate behind, city framing
//   1 — City gate pass-through, approaching hero building
//   2 — Locked onto window, about to enter (merged approach)
//   3 — Inside room: full interior + desk
//   4 — Gallery close-up: all posters
//   5 — Pull back, pivot toward back door
//   6 — Door threshold — looking into passage
//   7 — Mid-passage, heading to window
//   8 — Through passage window, outside
//   9 — Pan LEFT, forest edge reveals
//  10 — Final frame: deep into misty forest

const KEYFRAMES = [
  // ── Beat 0 — High-angle aerial skyline ──────────────────────────────────
  // Massive establishing shot tilted down, showing full city scale and depth layers.
  {
    position: new THREE.Vector3(0, 32, 75),
    target:   new THREE.Vector3(0, 5, -50),
  },

  // ── Beat 1 — Passing city gate, road mid-point ───────────────────────────
  // Camera moves through the gate overpass, city block opens up.
  {
    position: new THREE.Vector3(-4, 16, -8),
    target:   new THREE.Vector3(-12, 22, -80),
  },

  // ── Beat 2 — Locked on hero building window ──────────────────────────────
  // Camera aligns with the front window. Clear approach vector.
  {
    position: new THREE.Vector3(-20, 37.2, -47),
    target:   new THREE.Vector3(-20, 38.0, -57),
  },

  // ── Beat 3 — Inside the room, desk visible ───────────────────────────────
  // Camera has passed through the window and settles inside.
  {
    position: new THREE.Vector3(-19.8, 37.4, -60.4),
    target:   new THREE.Vector3(-18.5, 35.9, -63.7),
  },

  // ── Beat 4 — Gallery close-up: all 9 posters ─────────────────────────────
  {
    position: new THREE.Vector3(-21.0, 38.8, -62),
    target:   new THREE.Vector3(-26.5, 38.2, -62),
  },

  // ── Beat 5 — Pull back, pivot toward back wall door ──────────────────────
  // Door world: x=-24.7, y=36.5, z=-67.5
  {
    position: new THREE.Vector3(-21.0, 37.5, -63.5),
    target:   new THREE.Vector3(-24.7, 36.8, -67.5),
  },

  // ── Beat 6 — At back-wall door threshold, looking into passage ───────────
  {
    position: new THREE.Vector3(-24.7, 36.8, -66.2),
    target:   new THREE.Vector3(-24.7, 36.5, -74.0),
  },

  // ── Beat 7 — Mid-passage ──────────────────────────────────────────────────
  {
    position: new THREE.Vector3(-24.7, 36.5, -72.0),
    target:   new THREE.Vector3(-24.7, 36.5, -79.0),
  },

  // ── Beat 8 — Through passage window (outside) ────────────────────────────
  {
    position: new THREE.Vector3(-24.7, 36.8, -81.5),
    target:   new THREE.Vector3(-24.7, 36.8, -89.0),
  },

  // ── Beat 9 — Pan LEFT, forest edge begins to reveal ────────────────────
  // Camera drifts left, maintaining passage height to overlook the misty forest.
  {
    position: new THREE.Vector3(-48, 36.5, -92),
    target:   new THREE.Vector3(-80, 35.0, -110),
  },

  // ── Beat 10 — Final frame: deep into the misty forest ────────────────────
  // Wide, contemplative shot — maintaining height for a panoramic countryside view.
  {
    position: new THREE.Vector3(-68, 36.5, -108),
    target:   new THREE.Vector3(-110, 34.0, -135),
  },
]

export default function CameraRig() {
  const { camera } = useThree()
  const { progress } = useScroll()
  const currentPos = useRef(new THREE.Vector3(0, 32, 75))
  const currentTarget = useRef(new THREE.Vector3(0, 5, -50))
  const cameraProgress = useRef(0)
  const holdTimer = useRef(0)
  const heldPoints = useRef(new Set<number>())
  const lastProgress = useRef(0)

  useFrame((_, delta) => {
    const previousCameraProgress = cameraProgress.current
    const progressDelta = progress - previousCameraProgress
    const direction = Math.sign(progressDelta)

    if (direction < 0) {
      HOLD_POINTS.forEach((point) => {
        if (progress < point - 0.025) {
          heldPoints.current.delete(point)
        }
      })
    }

    if (holdTimer.current > 0) {
      holdTimer.current = Math.max(0, holdTimer.current - delta)
    } else if (Math.abs(progressDelta) > 0.0001) {
      const maxStep = MAX_PROGRESS_PER_SECOND * delta
      const nextProgress = previousCameraProgress + THREE.MathUtils.clamp(progressDelta, -maxStep, maxStep)
      const holdPoint = direction > 0
        ? HOLD_POINTS.find((point) => (
          !heldPoints.current.has(point) &&
          previousCameraProgress < point &&
          nextProgress >= point
        ))
        : undefined

      if (holdPoint !== undefined) {
        cameraProgress.current = holdPoint
        heldPoints.current.add(holdPoint)
        holdTimer.current = HOLD_SECONDS
      } else {
        cameraProgress.current = nextProgress
      }
    }

    const total = KEYFRAMES.length - 1   // 10 segments (11 frames)
    const scaled = cameraProgress.current * total        // 0 → 10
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

    // Tighter follow when inside room (beats 2.5–5.5), looser outside/passage
    const insideRoom = scaled > 2.5 && scaled < 5.5
    let lerpSpeed = insideRoom ? 0.04 : 0.055

    // Prevent corner-cutting when scrolling backwards through the passage
    if (lastProgress.current > cameraProgress.current && scaled > 5.0 && scaled < 9.0) {
      lerpSpeed = 0.2 // much tighter follow on the way back to avoid clipping
    }
    lastProgress.current = cameraProgress.current

    currentPos.current.lerp(targetPos, lerpSpeed)
    currentTarget.current.lerp(targetLook, lerpSpeed)

    camera.position.copy(currentPos.current)
    camera.lookAt(currentTarget.current)
  })

  return null
}
