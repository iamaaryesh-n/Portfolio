'use client'

import { useScroll } from './ScrollManager'
import { useEffect, useRef, useState } from 'react'

const FOREST_EXIT_PROGRESS = 8 / 10
const CONTACT_REVEAL_DELAY = 1.5
const CONTACT_FADE_SECONDS = 0.6
const OVERLAY_PROGRESS_PER_SECOND = 0.085
const OVERLAY_HOLD_SECONDS = 2
const OVERLAY_HOLD_POINTS = [3 / 10, 4 / 10]

// ─── PROGRESS RANGES (each section = 1/7 ≈ 0.143 of total scroll) ──────────
//  0.000 – 0.143  Section 0 — Arrival / hero name
//  0.143 – 0.286  Section 1 — Who I am
//  0.286 – 0.429  Section 2 — Selected Work
//  0.429 – 0.571  Section 3 — Inside room at desk (cinematic only — no overlay)
//  0.571 – 0.714  Section 4 — Gallery wall (hint label only)
//  0.714 – 0.857  Section 5 — Contact / sky exit
//  0.857 – 1.000  Section 6 — Misty forest ending

// ─── VIGNETTE ───────────────────────────────────────────────────────────────
function Vignette({ children, align = 'center' }: {
  children: React.ReactNode
  align?: 'center' | 'left' | 'right'
}) {
  const gradientMap = {
    center: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(4,6,16,0.82) 0%, rgba(4,6,16,0.52) 55%, transparent 100%)',
    left:   'radial-gradient(ellipse 65% 65% at 20% 50%, rgba(4,6,16,0.85) 0%, rgba(4,6,16,0.52) 55%, transparent 100%)',
    right:  'radial-gradient(ellipse 65% 65% at 80% 50%, rgba(4,6,16,0.85) 0%, rgba(4,6,16,0.52) 55%, transparent 100%)',
  }
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: gradientMap[align],
      display: 'flex',
      flexDirection: 'column',
      alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
      padding:
        align === 'left'  ? '0 0 0 clamp(2rem,8vw,8rem)' :
        align === 'right' ? '0 clamp(2rem,8vw,8rem) 0 0' :
        '0',
    }}>
      {children}
    </div>
  )
}

// ─── SECTION 0 — Arrival ────────────────────────────────────────────────────
function Section0({ active }: { active: boolean }) {
  const [vis, setVis] = useState(false)
  useEffect(() => {
    if (active) {
      const t = setTimeout(() => setVis(true), 200)
      return () => clearTimeout(t)
    } else {
      setVis(false)
    }
  }, [active])

  const fadeIn = (delay = 0): React.CSSProperties => ({
    opacity: vis ? 1 : 0,
    transform: vis ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 1.2s ease ${delay}s, transform 1.2s ease ${delay}s`,
  })

  return (
    <Vignette align="center">
      <h1 style={{
        ...fadeIn(0),
        fontSize: 'clamp(2.2rem, 7vw, 5.5rem)',
        fontWeight: 200,
        color: '#f0ece4',
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        margin: 0,
        fontFamily: '"Georgia", serif',
        textShadow: '0 2px 40px rgba(0,0,0,0.9)',
      }}>
        Aaryesh Namdeo
      </h1>

      <div style={{
        ...fadeIn(0.4),
        width: '60px',
        height: '1px',
        background: 'rgba(200,180,140,0.6)',
        margin: '1.4rem auto',
      }} />

      <p style={{
        ...fadeIn(0.6),
        fontSize: 'clamp(0.8rem, 1.4vw, 1rem)',
        color: '#c8ccd4',
        letterSpacing: '0.28em',
        textTransform: 'uppercase',
        margin: 0,
        fontFamily: 'system-ui, sans-serif',
        textShadow: '0 1px 20px rgba(0,0,0,0.95)',
      }}>
        Building intelligent systems &amp; immersive experiences
      </p>

      {/* Scroll indicator */}
      <div style={{
        ...fadeIn(1.2),
        position: 'fixed',
        bottom: '7vh',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        animation: vis ? 'bob 2.2s ease-in-out infinite' : 'none',
      }}>
        <p style={{
          color: '#a0aab4',
          fontSize: '0.7rem',
          letterSpacing: '0.22em',
          textTransform: 'uppercase',
          margin: 0,
          fontFamily: 'system-ui, sans-serif',
          textShadow: '0 1px 12px rgba(0,0,0,0.9)',
        }}>
          Scroll to explore
        </p>
        <svg width="18" height="26" viewBox="0 0 18 26" fill="none">
          <rect x="1" y="1" width="16" height="24" rx="8" stroke="#a0aab4" strokeWidth="1.4"/>
          <rect x="8" y="4" width="2" height="5" rx="1" fill="#a0aab4"/>
        </svg>
      </div>
    </Vignette>
  )
}

// ─── SECTION 1 — Who I am ───────────────────────────────────────────────────
function Section1() {
  const skills = [
    'AI & Machine Learning',
    'Full Stack Dev',
    'React / Next.js',
    'Python',
    'System Design',
    'Three.js',
  ]
  return (
    <Vignette align="left">
      <p style={{
        color: '#c8a882',
        fontSize: '0.72rem',
        letterSpacing: '0.35em',
        textTransform: 'uppercase',
        margin: '0 0 0.8rem',
        fontFamily: 'system-ui, sans-serif',
      }}>
        Who I am
      </p>
      <h2 style={{
        fontSize: 'clamp(1.8rem, 4.5vw, 3.8rem)',
        fontWeight: 200,
        color: '#f0ece4',
        margin: '0 0 1.6rem',
        lineHeight: 1.15,
        maxWidth: '12ch',
        fontFamily: '"Georgia", serif',
        textShadow: '0 2px 30px rgba(0,0,0,0.8)',
      }}>
        Engineer.<br />Builder.<br />Thinker.
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '280px' }}>
        {skills.map((s) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '20px', height: '1px', background: 'rgba(200,168,130,0.5)' }} />
            <span style={{
              color: '#c0c8d0',
              fontSize: '0.8rem',
              letterSpacing: '0.1em',
              fontFamily: 'system-ui, sans-serif',
              textShadow: '0 1px 10px rgba(0,0,0,0.9)',
            }}>
              {s}
            </span>
          </div>
        ))}
      </div>
    </Vignette>
  )
}

// ─── SECTION 2 — Selected Work ──────────────────────────────────────────────
function Section2() {
  const [hovered, setHovered] = useState<number | null>(null)

  const projects = [
    { title: 'AI Assistant', tag: 'AI',  desc: 'Conversational AI with memory' },
    { title: 'DevTrack',     tag: 'Dev', desc: 'Real-time project management'  },
    { title: 'NeuralViz',   tag: 'Lab', desc: 'Neural network visualizer'      },
  ]

  return (
    <Vignette align="right">
      <p style={{
        color: '#c8a882',
        fontSize: '0.72rem',
        letterSpacing: '0.35em',
        textTransform: 'uppercase',
        margin: '0 0 1.2rem',
        fontFamily: 'system-ui, sans-serif',
      }}>
        Selected Work
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '270px', pointerEvents: 'all' }}>
        {projects.map((p, i) => (
          <div
            key={p.title}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{
              padding: '16px 20px',
              border: `1px solid ${hovered === i ? 'rgba(200,168,130,0.5)' : 'rgba(200,168,130,0.18)'}`,
              borderRadius: '3px',
              background: hovered === i ? 'rgba(8,10,20,0.7)' : 'rgba(8,10,20,0.45)',
              backdropFilter: 'blur(10px)',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              transform: hovered === i ? 'translateX(-4px)' : 'translateX(0)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
              <span style={{ color: '#f0ece4', fontSize: '0.9rem', fontFamily: 'system-ui, sans-serif', fontWeight: 400 }}>
                {p.title}
              </span>
              <span style={{ color: '#c8a882', fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'system-ui, sans-serif' }}>
                {p.tag}
              </span>
            </div>
            <p style={{ color: '#8899aa', fontSize: '0.75rem', margin: 0, fontFamily: 'system-ui, sans-serif' }}>
              {p.desc}
            </p>
          </div>
        ))}
      </div>
    </Vignette>
  )
}

// ─── SECTION 3 — Desk / room interior (pure cinematic — no overlay text) ────
// Camera settles at desk. Let the 3D environment speak. No UI here.

// ─── SECTION 4 — Gallery wall hint ─────────────────────────────────────────
function Section4Hint() {
  return (
    <div style={{
      position: 'fixed',
      bottom: '8vh',
      left: '50%',
      transform: 'translateX(-50%)',
      pointerEvents: 'none',
      textAlign: 'center',
    }}>
      <p style={{
        color: 'rgba(200,180,150,0.75)',
        fontSize: '0.68rem',
        letterSpacing: '0.28em',
        textTransform: 'uppercase',
        margin: 0,
        fontFamily: 'system-ui, sans-serif',
        textShadow: '0 1px 12px rgba(0,0,0,0.9)',
      }}>
        Hover the frames · Projects
      </p>
    </div>
  )
}

// ─── SECTION 5 — Contact / sky ──────────────────────────────────────────────
function SocialLink({ name, url, icon }: { name: string; url: string; icon: React.ReactNode }) {
  const [hover, setHover] = useState(false)
  return (
    <a
      href={url}
      target={url.startsWith('mailto:') ? '_self' : '_blank'}
      rel="noopener noreferrer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        border: `1px solid ${hover ? 'rgba(200, 168, 130, 0.8)' : 'rgba(200, 168, 130, 0.28)'}`,
        background: hover ? 'rgba(200, 168, 130, 0.15)' : 'rgba(8, 10, 20, 0.5)',
        color: hover ? '#f0ece4' : '#c8a882',
        boxShadow: hover ? '0 0 15px rgba(200, 168, 130, 0.35)' : 'none',
        pointerEvents: 'all',
        transition: 'all 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
        transform: hover ? 'translateY(-3px) scale(1.08)' : 'translateY(0) scale(1)',
      }}
      title={name}
    >
      {icon}
    </a>
  )
}

function Section5() {
  const [hov, setHov] = useState(false)

  const SOCIAL_LINKS = [
    {
      name: 'GitHub',
      url: 'https://github.com/iamaaryesh-n',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      )
    },
    {
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/aaryesh-namdeo-29294a1b4/',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      )
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/iamaaryesh_n/',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      )
    },
    {
      name: 'Email',
      url: 'mailto:aaryesh364@gmail.com',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
        </svg>
      )
    }
  ]

  return (
    <Vignette align="center">
      <p style={{
        color: '#c8a882',
        fontSize: '0.72rem',
        letterSpacing: '0.35em',
        textTransform: 'uppercase',
        margin: '0 0 1rem',
        fontFamily: 'system-ui, sans-serif',
      }}>
        Get in touch
      </p>
      <h2 style={{
        fontSize: 'clamp(1.6rem, 4vw, 3.2rem)',
        fontWeight: 200,
        color: '#f0ece4',
        margin: '0 0 0.6rem',
        letterSpacing: '0.06em',
        fontFamily: '"Georgia", serif',
        textShadow: '0 2px 30px rgba(0,0,0,0.7)',
      }}>
        Let&apos;s build something.
      </h2>
      <p style={{
        color: '#a0aab4',
        fontSize: '0.82rem',
        margin: '0 0 2rem',
        fontFamily: 'system-ui, sans-serif',
        letterSpacing: '0.06em',
        textShadow: '0 1px 16px rgba(0,0,0,0.9)',
      }}>
        Open to new projects and collaborations.
      </p>
      
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
      }}>
        <a
          href="mailto:aaryesh364@gmail.com"
          style={{
            padding: '12px 36px',
            border: `1px solid ${hov ? 'rgba(200,168,130,0.7)' : 'rgba(200,168,130,0.5)'}`,
            borderRadius: '2px',
            color: '#e8dcc8',
            fontSize: '0.78rem',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            textDecoration: 'none',
            fontFamily: 'system-ui, sans-serif',
            background: hov ? 'rgba(200,168,130,0.15)' : 'rgba(8,10,20,0.5)',
            backdropFilter: 'blur(10px)',
            pointerEvents: 'all',
            display: 'block',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={() => setHov(true)}
          onMouseLeave={() => setHov(false)}
        >
          aaryesh364@gmail.com
        </a>

        <div style={{
          display: 'flex',
          gap: '16px',
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'all',
        }}>
          {SOCIAL_LINKS.map((link) => (
            <SocialLink key={link.name} {...link} />
          ))}
        </div>
      </div>
    </Vignette>
  )
}

// ─── MAIN OVERLAY ────────────────────────────────────────────────────────────
export default function Overlay() {
  const { progress } = useScroll()
  const [contactOpacity, setContactOpacity] = useState(0)
  const cinematicProgressRef = useRef(0)
  const forestExitElapsed = useRef(0)
  const holdTimer = useRef(0)
  const heldPoints = useRef(new Set<number>())

  // --- Intro / Cinematic states ---
  const [loading, setLoading] = useState(true)
  const [loadingFade, setLoadingFade] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [welcomeFade, setWelcomeFade] = useState(false)
  const [introComplete, setIntroComplete] = useState(false)
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    let frame = 0
    let lastTime = performance.now()

    const tick = (time: number) => {
      const delta = Math.min(0.05, (time - lastTime) / 1000)
      lastTime = time

      const current = cinematicProgressRef.current
      const progressDelta = progress - current
      const direction = Math.sign(progressDelta)

      if (direction < 0) {
        OVERLAY_HOLD_POINTS.forEach((point) => {
          if (progress < point - 0.025) {
            heldPoints.current.delete(point)
          }
        })
      }

      if (holdTimer.current > 0) {
        holdTimer.current = Math.max(0, holdTimer.current - delta)
      } else if (Math.abs(progressDelta) > 0.0001) {
        const maxStep = OVERLAY_PROGRESS_PER_SECOND * delta
        const clampedStep = Math.max(-maxStep, Math.min(maxStep, progressDelta))
        const nextProgress = current + clampedStep
        const holdPoint = direction > 0
          ? OVERLAY_HOLD_POINTS.find((point) => (
            !heldPoints.current.has(point) &&
            current < point &&
            nextProgress >= point
          ))
          : undefined

        cinematicProgressRef.current = holdPoint ?? nextProgress

        if (holdPoint !== undefined) {
          heldPoints.current.add(holdPoint)
          holdTimer.current = OVERLAY_HOLD_SECONDS
        }

      }

      if (cinematicProgressRef.current >= FOREST_EXIT_PROGRESS) {
        forestExitElapsed.current += delta
      } else {
        forestExitElapsed.current = 0
      }

      const nextContactOpacity = Math.max(
        0,
        Math.min(1, (forestExitElapsed.current - CONTACT_REVEAL_DELAY) / CONTACT_FADE_SECONDS)
      )
      setContactOpacity(nextContactOpacity)

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [progress])

  useEffect(() => {
    // Lock scroll on page load
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    // Animate percentage loader
    const interval = setInterval(() => {
      setPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + Math.floor(Math.random() * 15) + 5
      })
    }, 100)

    // Fade out loading screen at 1.2 seconds
    const fadeOutTimeout = setTimeout(() => {
      setLoadingFade(true)
    }, 1200)

    // Remove loading screen and trigger Welcome Message at 1.8 seconds
    const removeTimeout = setTimeout(() => {
      setLoading(false)
      document.body.style.overflow = 'auto'
      document.documentElement.style.overflow = 'auto'
      setShowWelcome(true)
    }, 1800)

    return () => {
      clearInterval(interval)
      clearTimeout(fadeOutTimeout)
      clearTimeout(removeTimeout)
      document.body.style.overflow = 'auto'
      document.documentElement.style.overflow = 'auto'
    }
  }, [])

  useEffect(() => {
    if (showWelcome) {
      // Fade in Welcome Message
      const welcomeIn = setTimeout(() => {
        setWelcomeFade(true)
      }, 100)

      // Fade out Welcome Message after 2.5s
      const welcomeOut = setTimeout(() => {
        setWelcomeFade(false)
      }, 2600)

      // Hide Welcome Message container and mark intro complete (3.4s)
      const welcomeRemove = setTimeout(() => {
        setShowWelcome(false)
        setIntroComplete(true)
      }, 3400)

      return () => {
        clearTimeout(welcomeIn)
        clearTimeout(welcomeOut)
        clearTimeout(welcomeRemove)
      }
    }
  }, [showWelcome])

  // Scroll skip logic: if user scrolls at any time, skip and mark intro as complete instantly
  useEffect(() => {
    if (progress > 0.005) {
      setLoading(false)
      setLoadingFade(true)
      setWelcomeFade(false)
      setShowWelcome(false)
      setIntroComplete(true)
      document.body.style.overflow = 'auto'
      document.documentElement.style.overflow = 'auto'
    }
  }, [progress])

  // Bell-curve opacity for sections 0–2 (each spans 1/6 of scroll).
  // Peak at section centre, falls off quickly outside its window.
  const sec = (target: number): number => {
    // centre of section `target` in [0,1] space
    const centre = (target + 0.5) / 6
    const dist   = Math.abs(progress - centre)
    return Math.max(0, 1 - dist * 14)   // 14 = sharpness (falls to 0 half a section away)
  }

  // Section 3 — desk view (0.43–0.57): pure cinematic, hide all text
  const inDesk    = progress > 0.42 && progress < 0.57

  // Section 4 — gallery (0.57–0.714)
  const galleryOp = progress > 0.57 && progress < 0.714
    ? Math.min(1, (progress - 0.57) / 0.025)
    : 0

  // Section 5: contact appears 1.5s after the camera exits the passage window.
  const contactOp = contactOpacity

  // Section 6 — forest ending (0.857–1.0)
  const forestOp  = progress >= 0.857
    ? Math.min(1, (progress - 0.857) / 0.03)
    : 0

  return (
    <>
      <style>{`
        @keyframes bob {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(8px); }
        }
      `}</style>

      {/* ─── STEP 1: CINEMATIC LOADING OVERLAY ─── */}
      {loading && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: '#07070a',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: loadingFade ? 0 : 1,
          transition: 'opacity 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
          pointerEvents: 'all',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}>
          {/* Subtle noise grain filter overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.035,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            pointerEvents: 'none',
          }} />

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: '300px',
            width: '80%',
            textAlign: 'center',
            zIndex: 10,
          }}>
            {/* Minimalist Skyline Emblem */}
            <svg width="42" height="42" viewBox="0 0 40 40" fill="none" style={{ marginBottom: '24px', opacity: 0.85 }}>
              <path d="M6 34 L6 20 L12 20 L12 10 L18 10 L18 6 L22 6 L22 14 L28 14 L28 22 L34 22 L34 34 Z" stroke="#c8b48c" strokeWidth="1.2" fill="none" />
              <line x1="2" y1="34" x2="38" y2="34" stroke="#c8b48c" strokeWidth="1.2" />
            </svg>

            <h2 style={{
              fontSize: '0.9rem',
              fontWeight: 200,
              color: '#e2dcd0',
              letterSpacing: '0.45em',
              textTransform: 'uppercase',
              margin: '0 0 8px 0.45em',
            }}>
              NORTHLINE
            </h2>

            <p style={{
              fontSize: '0.55rem',
              fontWeight: 400,
              color: '#8b8b98',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              margin: '0 0 32px 0.3em',
            }}>
              Immersive Studio
            </p>

            {/* Thin loading progress line */}
            <div style={{
              width: '100%',
              height: '1px',
              background: 'rgba(255,255,255,0.06)',
              position: 'relative',
              marginBottom: '16px',
            }}>
              <div style={{
                position: 'absolute',
                left: 0,
                top: 0,
                height: '100%',
                background: 'linear-gradient(90deg, rgba(200,180,140,0.2) 0%, rgba(200,180,140,0.85) 50%, rgba(200,180,140,0.2) 100%)',
                width: `${Math.min(100, percent)}%`,
                transition: 'width 0.1s ease-out',
              }} />
            </div>

            <span style={{
              fontSize: '0.5rem',
              color: '#c8b48c',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              opacity: 0.6,
            }}>
              Initializing {Math.min(100, percent)}%
            </span>
          </div>
        </div>
      )}

      {/* ─── STEP 3: ELEGANT TYPOGRAPHY WELCOME MESSAGE ─── */}
      {showWelcome && (
        <div style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          pointerEvents: 'none',
          opacity: welcomeFade ? 1 : 0,
          transition: 'opacity 1.0s cubic-bezier(0.25, 1, 0.5, 1)',
          fontFamily: 'system-ui, sans-serif',
        }}>
          <div style={{ textAlign: 'center', padding: '0 20px' }}>
            <p style={{
              color: '#c8a882',
              fontSize: '0.7rem',
              letterSpacing: '0.45em',
              textTransform: 'uppercase',
              margin: '0 0 16px 0.45em',
              opacity: 0.85,
            }}>
              Established 2026
            </p>

            <h1 style={{
              fontSize: 'clamp(1.5rem, 5vw, 3.2rem)',
              fontWeight: 200,
              color: '#f0ece4',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              margin: '0 0 16px 0.22em',
              fontFamily: '"Georgia", serif',
              textShadow: '0 2px 25px rgba(0,0,0,0.6)',
            }}>
              WELCOME TO NORTHLINE
            </h1>

            <div style={{
              width: '40px',
              height: '1px',
              background: 'rgba(200,180,140,0.4)',
              margin: '0 auto 16px',
            }} />

            <p style={{
              fontSize: 'clamp(0.7rem, 1.2vw, 0.9rem)',
              color: '#c8ccd4',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              margin: '0',
              textShadow: '0 1px 15px rgba(0,0,0,0.8)',
            }}>
              Built by Aaryesh Namdeo
            </p>
          </div>
        </div>
      )}

      {/* Sections 0–2: street / city / exterior — fade in/out by progress bell */}
      {!inDesk && galleryOp === 0 && contactOp === 0 && forestOp === 0 && (
        <>
          <div style={{ opacity: introComplete ? sec(0) : 0, transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
            <Section0 active={introComplete && sec(0) > 0} />
          </div>
          <div style={{ opacity: introComplete ? sec(1) : 0, transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
            <Section1 />
          </div>
          <div style={{ opacity: introComplete ? sec(2) : 0, transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
            <Section2 />
          </div>
        </>
      )}

      {/* Section 3: no overlay — camera enters room, let it breathe */}

      {/* Section 4: gallery hint */}
      {galleryOp > 0 && (
        <div style={{ opacity: galleryOp, transition: 'opacity 0.5s ease', pointerEvents: 'none' }}>
          <Section4Hint />
        </div>
      )}

      {/* Section 5: contact */}
      {contactOp > 0 && (
        <div style={{ opacity: contactOp, transition: 'opacity 0.6s ease', pointerEvents: 'none' }}>
          <Section5 />
        </div>
      )}

      {/* Section 6: forest ending — pure cinematic, no overlay */}
    </>
  )
}
