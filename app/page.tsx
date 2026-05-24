'use client'

import dynamic from 'next/dynamic'
import ScrollManager from '@/components/ui/ScrollManager'
import Overlay from '@/components/ui/Overlay'

const Scene = dynamic(() => import('@/components/canvas/Scene'), { ssr: false })

export default function Home() {
  return (
    <ScrollManager>
      {/* Tall page — scroll height drives camera */}
      <div style={{ height: '500vh', background: '#0a0a14' }}>

        {/* Fixed 3D canvas */}
        <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
          <Scene />
        </div>

        {/* Fixed UI overlay */}
        <div style={{ position: 'fixed', inset: 0, zIndex: 10 }}>
          <Overlay />
        </div>

      </div>
    </ScrollManager>
  )
}