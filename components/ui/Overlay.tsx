'use client'

import { useScroll } from './ScrollManager'
import { useEffect, useState } from 'react'

// ─── PROGRESS RANGES (each section = 1/6 ≈ 0.167 of total scroll) ──────────
//  0.000 – 0.167  Section 0 — Arrival / hero name
//  0.167 – 0.333  Section 1 — Who I am
//  0.333 – 0.500  Section 2 — Selected Work
//  0.500 – 0.667  Section 3 — Inside room at desk (cinematic only — no overlay)
//  0.667 – 0.833  Section 4 — Gallery wall (hint label only)
//  0.833 – 1.000  Section 5 — Contact / sky exit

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
function Section0() {
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVis(true), 500)
    return () => clearTimeout(t)
  }, [])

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
function Section5() {
  const [hov, setHov] = useState(false)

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
      <a
        href="mailto:aaryesh@example.com"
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
        aaryesh@example.com
      </a>
    </Vignette>
  )
}

// ─── MAIN OVERLAY ────────────────────────────────────────────────────────────
export default function Overlay() {
  const { progress } = useScroll()

  // Bell-curve opacity for sections 0–2 (each spans 1/6 of scroll).
  // Peak at section centre, falls off quickly outside its window.
  const sec = (target: number): number => {
    // centre of section `target` in [0,1] space
    const centre = (target + 0.5) / 6
    const dist   = Math.abs(progress - centre)
    return Math.max(0, 1 - dist * 14)   // 14 = sharpness (falls to 0 half a section away)
  }

  // Section 3 — desk view (0.50–0.67): pure cinematic, hide all text
  const inDesk    = progress > 0.49 && progress < 0.67

  // Section 4 — gallery (0.67–0.833)
  const galleryOp = progress > 0.67 && progress < 0.833
    ? Math.min(1, (progress - 0.67) / 0.03)
    : 0

  // Section 5 — contact / sky (0.833–1.0)
  const contactOp = progress >= 0.833
    ? Math.min(1, (progress - 0.833) / 0.04)
    : 0

  return (
    <>
      <style>{`
        @keyframes bob {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50%       { transform: translateX(-50%) translateY(8px); }
        }
      `}</style>

      {/* Sections 0–2: street / city / exterior — fade in/out by progress bell */}
      {!inDesk && galleryOp === 0 && contactOp === 0 && (
        <>
          <div style={{ opacity: sec(0), transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
            <Section0 />
          </div>
          <div style={{ opacity: sec(1), transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
            <Section1 />
          </div>
          <div style={{ opacity: sec(2), transition: 'opacity 0.35s ease', pointerEvents: 'none' }}>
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
    </>
  )
}