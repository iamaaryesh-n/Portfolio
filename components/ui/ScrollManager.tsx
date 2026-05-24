'use client'

import { createContext, useContext, useEffect, useState } from 'react'

interface ScrollContextType {
  progress: number   // 0 to 1 — how far down the page
  section: number    // 0–5 — which of the 6 sections
}

const ScrollContext = createContext<ScrollContextType>({ progress: 0, section: 0 })

export function useScroll() {
  return useContext(ScrollContext)
}

export default function ScrollManager({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState(0)
  const [section, setSection]   = useState(0)

  useEffect(() => {
    // Give the page enough scrollable height for 6 cinematic sections.
    // 600vh means the user scrolls 5× the viewport height — smooth and unhurried.
    document.body.style.height = '600vh'

    const handleScroll = () => {
      const scrollY    = window.scrollY
      const maxScroll  = document.body.scrollHeight - window.innerHeight
      const p          = maxScroll > 0 ? scrollY / maxScroll : 0
      setProgress(p)
      // 6 sections: 0=arrival, 1=who I am, 2=work, 3=desk/room, 4=gallery wall, 5=contact/sky
      setSection(Math.min(5, Math.floor(p * 6)))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // initialise on mount

    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.body.style.height = '' // clean up on unmount
    }
  }, [])

  return (
    <ScrollContext.Provider value={{ progress, section }}>
      {children}
    </ScrollContext.Provider>
  )
}