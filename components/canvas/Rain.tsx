'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Rain() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count = 800
  const positionsRef = useRef<Float32Array>(new Float32Array(count * 3))
  const speedsRef = useRef<Float32Array>(new Float32Array(count))
  const matrixRef = useRef(new THREE.Matrix4())
  const positionRef = useRef(new THREE.Vector3())

  // Initialize all raindrop positions and speeds once after mount.
  useEffect(() => {
    const positions = positionsRef.current
    const speeds = speedsRef.current

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 200  // x — spread wide
      positions[i * 3 + 1] = Math.random() * 80           // y — random height
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200  // z — spread deep
      speeds[i] = Math.random() * 0.4 + 0.2               // fall speed
    }
  }, [count])

  // Move every raindrop downward every frame
  useFrame(() => {
    if (!meshRef.current) return

    const positions = positionsRef.current
    const speeds = speedsRef.current
    const matrix = matrixRef.current
    const position = positionRef.current

    for (let i = 0; i < count; i++) {
      // Move down
      positions[i * 3 + 1] -= speeds[i]

      // If it hits the ground, reset to top
      if (positions[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = 80
      }

      position.set(
        positions[i * 3],
        positions[i * 3 + 1],
        positions[i * 3 + 2]
      )

      matrix.makeTranslation(position.x, position.y, position.z)
      meshRef.current.setMatrixAt(i, matrix)
    }

    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      {/* Each raindrop is a thin tall rectangle */}
      <planeGeometry args={[0.02, 0.6]} />
      <meshBasicMaterial
        color="#c8d8e8"
        transparent
        opacity={0.5}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  )
}