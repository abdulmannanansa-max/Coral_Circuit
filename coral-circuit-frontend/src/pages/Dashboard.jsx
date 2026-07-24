import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  NODE_INFO,
  INITIAL_TELEMETRY,
  AI_STATES,
  IMPACT_BREAKDOWN,
  fluctuate,
  generateHistory,
} from '../data/mockNodeData'
import './Dashboard.css'

/* ──────────────────────────────────────────
   INTERSECTION OBSERVER HOOK (local copy)
   ────────────────────────────────────────── */
function useInView(ref, threshold = 0.15) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

/* ──────────────────────────────────────────
   ANIMATED COUNTER
   ────────────────────────────────────────── */
function AnimCounter({ target, prefix = '', suffix = '', duration = 1800, inView }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!inView) return
    const start = performance.now()
    function tick(now) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [inView, target, duration])
  return <span>{prefix}{value}{suffix}</span>
}

/* ──────────────────────────────────────────
   SVG SPARKLINE (tiny area chart)
   ────────────────────────────────────────── */
function Sparkline({ data, color = 'var(--electric-cyan)', width = 120, height = 40 }) {
  if (!data || data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const step = width / (data.length - 1)

  const points = data.map((v, i) => {
    const x = i * step
    const y = height - ((v - min) / range) * (height * 0.85) - 2
    return `${x},${y}`
  }).join(' ')

  const areaPath = `M0,${height} ` +
    data.map((v, i) => {
      const x = i * step
      const y = height - ((v - min) / range) * (height * 0.85) - 2
      return `L${x},${y}`
    }).join(' ') +
    ` L${width},${height} Z`

  const gradId = `sparkGrad-${Math.random().toString(36).slice(2, 8)}`

  return (
    <svg className="dash-sparkline" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dot on latest point */}
      {data.length > 0 && (() => {
        const lastX = (data.length - 1) * step
        const lastY = height - ((data[data.length - 1] - min) / range) * (height * 0.85) - 2
        return <circle cx={lastX} cy={lastY} r="2.5" fill={color} />
      })()}
    </svg>
  )
}

/* ──────────────────────────────────────────
   WAVEFORM BARS GENERATOR
   ────────────────────────────────────────── */
function generateBars(count = 48) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    low: 0.15 + Math.random() * 0.25,
    high: 0.5 + Math.random() * 0.5,
    delay: (i * 0.06) % 1.8,
    duration: 1.4 + Math.random() * 0.8,
  }))
}

/* ══════════════════════════════════════════
   DASHBOARD COMPONENT
   ══════════════════════════════════════════ */
export default function Dashboard() {
  // ── Section refs for scroll reveal ──
  const headerRef = useRef(null)
  const telemRef = useRef(null)
  const aiRef = useRef(null)
  const bioRef = useRef(null)
  const growthRef = useRef(null)
  const impactRef = useRef(null)
  const ctaRef = useRef(null)

  const headerInView = useInView(headerRef)
  const telemInView = useInView(telemRef)
  const aiInView = useInView(aiRef)
  const bioInView = useInView(bioRef)
  const growthInView = useInView(growthRef)
  const impactInView = useInView(impactRef)
  const ctaInView = useInView(ctaRef)

  // ── Live telemetry state ──
  const [telemetry, setTelemetry] = useState(() => {
    const t = {}
    for (const [key, cfg] of Object.entries(INITIAL_TELEMETRY)) {
      t[key] = {
        ...cfg,
        history: generateHistory(cfg.value, cfg.min, cfg.max, 20),
        justUpdated: false,
      }
    }
    return t
  })

  // Tick telemetry every 2.5s
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry(prev => {
        const next = {}
        for (const [key, cfg] of Object.entries(prev)) {
          const newVal = fluctuate(cfg.value, cfg.min, cfg.max)
          const newHistory = [...cfg.history.slice(1), newVal]
          next[key] = { ...cfg, value: newVal, history: newHistory, justUpdated: true }
        }
        return next
      })
      // Clear justUpdated after animation
      setTimeout(() => {
        setTelemetry(prev => {
          const next = {}
          for (const [key, cfg] of Object.entries(prev)) {
            next[key] = { ...cfg, justUpdated: false }
          }
          return next
        })
      }, 500)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  // ── AI Engine state ──
  const [aiIndex, setAiIndex] = useState(0)
  const [aiTimestamp, setAiTimestamp] = useState(() => new Date())
  useEffect(() => {
    const interval = setInterval(() => {
      setAiIndex(prev => (prev + 1) % AI_STATES.length)
      setAiTimestamp(new Date())
    }, 6000)
    return () => clearInterval(interval)
  }, [])
  const aiState = AI_STATES[aiIndex]

  // ── Impact trail animation ──
  const [impactAnimated, setImpactAnimated] = useState(false)
  useEffect(() => {
    if (impactInView) {
      const t = setTimeout(() => setImpactAnimated(true), 200)
      return () => clearTimeout(t)
    }
  }, [impactInView])

  // ── Waveform bars (memoized) ──
  const waveBars = useMemo(() => generateBars(48), [])

  // ── Scroll to top on mount ──
  useEffect(() => { window.scrollTo(0, 0) }, [])

  /* ════════════════ RENDER ════════════════ */
  return (
    <div className="dash-page">

      {/* ── Ambient background orbs ── */}
      <div className="dash-ambient" aria-hidden="true">
        <div className="dash-ambient-orb orb-1" />
        <div className="dash-ambient-orb orb-2" />
        <div className="dash-ambient-orb orb-3" />
      </div>

      {/* ── Top bar ── */}
      <div className="dash-topbar">
        <Link to="/" className="dash-back-link">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Coral Circuit
        </Link>
        <div className="dash-live-badge">
          <span className="dash-live-dot" />
          Live Data
        </div>
      </div>

      <div className="dash-content">

        {/* ═══════════════════════════
            1. NODE HEADER
           ═══════════════════════════ */}
        <div ref={headerRef} className={`dash-section dash-node-header ${headerInView ? 'in-view' : ''}`}>
          <div className="dash-node-id">{NODE_INFO.id} · Reef Node</div>
          <h1 className="dash-node-name">{NODE_INFO.name}</h1>
          <div className="dash-node-location">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1C5.24 1 3 3.24 3 6c0 3.75 5 9 5 9s5-5.25 5-9c0-2.76-2.24-5-5-5z" stroke="var(--electric-cyan)" strokeWidth="1.2" fill="none" />
              <circle cx="8" cy="6" r="1.5" fill="var(--electric-cyan)" />
            </svg>
            {NODE_INFO.location} ({NODE_INFO.coords})
          </div>
          <div className="dash-header-badges">
            <div className="dash-health-badge thriving">
              <div className="dash-health-ring">
                <svg width="36" height="36" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15" stroke="rgba(255,255,255,0.08)" strokeWidth="3" fill="none" />
                  <circle cx="18" cy="18" r="15" stroke="var(--bioluminescent)" strokeWidth="3" fill="none"
                    strokeDasharray={`${(NODE_INFO.healthScore / 100) * 94.25} 94.25`}
                    strokeLinecap="round" />
                </svg>
                <span className="dash-health-ring-text">{NODE_INFO.healthScore}</span>
              </div>
              {NODE_INFO.healthLabel}
            </div>
            <div className="dash-adopters">
              Adopted by <strong>{NODE_INFO.adopterCount}+ people</strong>
            </div>
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            2. LIVE WATER TELEMETRY
           ═══════════════════════════ */}
        <div ref={telemRef} className={`dash-section dash-telemetry-section ${telemInView ? 'in-view' : ''}`}>
          <div className="dash-section-label">
            <span className="dash-label-dot" />
            Water Telemetry
          </div>
          <div className="dash-section-title">Live Sensor Readings</div>
          <div className="dash-telemetry-grid">
            {Object.entries(telemetry).map(([key, cfg]) => (
              <div className="dash-card dash-telem-card" key={key}>
                <div className={`dash-telem-pulse ${cfg.justUpdated ? 'active' : ''}`} />
                <div className="dash-telem-label">{cfg.label}</div>
                <div className="dash-telem-value-row">
                  <span className={`dash-telem-value ${cfg.justUpdated ? 'just-updated' : ''}`}>
                    {cfg.value.toFixed(1)}
                  </span>
                  <span className="dash-telem-unit">{cfg.unit}</span>
                </div>
                <Sparkline
                  data={cfg.history}
                  color={
                    key === 'temp' ? 'var(--coral-accent)' :
                      key === 'ph' ? 'var(--electric-cyan)' :
                        key === 'oxygen' ? 'var(--bioluminescent)' :
                          'var(--ocean-light)'
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            3. AI ELECTROLYSIS ENGINE
           ═══════════════════════════ */}
        <div ref={aiRef} className={`dash-section dash-ai-section ${aiInView ? 'in-view' : ''}`}>
          <div className="dash-section-label">
            <span className="dash-label-dot" />
            AI Electrolysis Engine
          </div>
          <div className="dash-section-title">Adaptive Control Status</div>
          <div className="dash-card dash-ai-card">
            <div className="dash-ai-indicator" style={{ background: `${aiState.color}15` }}>
              <span style={{ fontSize: '1.6rem' }}>{aiState.icon}</span>
              <div className="dash-ai-indicator-ring" style={{ borderColor: aiState.color }} />
              <div className="dash-ai-indicator-ring ring-2" style={{ borderColor: aiState.color }} />
            </div>
            <div className="dash-ai-body">
              <div className="dash-ai-headline">{aiState.headline}</div>
              <div className="dash-ai-action">
                → <strong>{aiState.action}</strong>
                <span className={`dash-ai-detail ${aiState.severity}`}>{aiState.detail}</span>
              </div>
              <div className="dash-ai-timestamp">
                Last update: {aiTimestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            4. BIOACOUSTICS WAVEFORM
           ═══════════════════════════ */}
        <div ref={bioRef} className={`dash-section dash-bio-section ${bioInView ? 'in-view' : ''}`}>
          <div className="dash-section-label">
            <span className="dash-label-dot" />
            Bioacoustics
          </div>
          <div className="dash-section-title">Live Reef Soundscape</div>
          <div className="dash-card dash-bio-card">
            <div className="dash-bio-top">
              <div className="dash-bio-left">
                <div className="dash-hydrophone-icon">
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                    <circle cx="11" cy="11" r="4" stroke="var(--electric-cyan)" strokeWidth="1.5" />
                    <path d="M11 2v3M11 17v3M2 11h3M17 11h3" stroke="var(--electric-cyan)" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
                    <circle cx="11" cy="11" r="1.5" fill="var(--electric-cyan)" />
                  </svg>
                  <div className="dash-hydrophone-pulse" />
                  <div className="dash-hydrophone-pulse p2" />
                </div>
                <div>
                  <div className="dash-bio-index">
                    Acoustic Activity Index: 74
                    <span className="dash-bio-index-up">↑12% this month</span>
                  </div>
                  <div className="dash-bio-subtitle">Hydrophone CC-014-A · 8m depth</div>
                </div>
              </div>
            </div>

            {/* Waveform Visualizer */}
            <div className="dash-waveform" aria-label="Audio waveform visualization">
              {waveBars.map(bar => (
                <div
                  key={bar.id}
                  className="dash-wave-bar"
                  style={{
                    height: `${bar.high * 80}px`,
                    '--bar-low': bar.low,
                    '--bar-high': bar.high,
                    animationDelay: `${bar.delay}s`,
                    animationDuration: `${bar.duration}s`,
                  }}
                />
              ))}
            </div>

            <p className="dash-bio-caption">
              Snapping shrimp, fish activity, and reef noise — rising volume signals returning life.
            </p>
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            5. GROWTH MILESTONE
           ═══════════════════════════ */}
        <div ref={growthRef} className={`dash-section dash-growth-section ${growthInView ? 'in-view' : ''}`}>
          <div className="dash-section-label">
            <span className="dash-label-dot" />
            Growth Milestone
          </div>
          <div className="dash-section-title">Coral Coverage Progress</div>
          <div className="dash-card dash-growth-card">
            <div className="dash-growth-stat">
              <div className="dash-growth-number">
                +<AnimCounter target={NODE_INFO.coralGrowth} suffix="%" inView={growthInView} duration={2200} />
              </div>
              <div className="dash-growth-label">since adoption</div>
            </div>
            <div className="dash-growth-body">
              <div className="dash-growth-title">
                Coral coverage +{NODE_INFO.coralGrowth}% since adoption ({NODE_INFO.adoptionDate})
              </div>
              <p className="dash-growth-desc">
                Biorock&apos;s low-voltage mineral accretion accelerates skeleton formation,
                enabling 3–5× faster growth compared to unassisted reef recovery.
              </p>
              <div className="dash-growth-compare">
                <div className="dash-compare-item">
                  {/* Sparse coral icon */}
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M16 28v-10" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M16 18c-2-3-6-4-6-8 0-2 1-3 3-3s3 2 3 4" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" fill="none" />
                    <path d="M16 20c2-2 5-3 5-6 0-1.5-1-2.5-2.5-2.5S16 13 16 14.5" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" fill="none" />
                  </svg>
                  <span className="dash-compare-label before">Before</span>
                </div>
                <span className="dash-compare-arrow">→</span>
                <div className="dash-compare-item">
                  {/* Dense coral icon */}
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M16 28v-10" stroke="var(--bioluminescent)" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M16 18c-2-3-6-4-6-8 0-2 1-3 3-3s3 2 3 4" stroke="var(--bioluminescent)" strokeWidth="1.2" fill="none" />
                    <path d="M16 20c2-2 5-3 5-6 0-1.5-1-2.5-2.5-2.5S16 13 16 14.5" stroke="var(--bioluminescent)" strokeWidth="1.2" fill="none" />
                    <path d="M12 22c-1.5-2-4-3-4-5.5 0-1 .7-1.8 1.8-1.8s1.7 1 2.2 2.3" stroke="var(--electric-cyan)" strokeWidth="1" fill="none" opacity="0.7" />
                    <path d="M20 22c1.5-2 4-3 4-5.5 0-1-.7-1.8-1.8-1.8s-1.7 1-2.2 2.3" stroke="var(--electric-cyan)" strokeWidth="1" fill="none" opacity="0.7" />
                    <circle cx="10" cy="20" r="1" fill="var(--bioluminescent)" opacity="0.4" />
                    <circle cx="22" cy="19" r="1.2" fill="var(--electric-cyan)" opacity="0.35" />
                    <circle cx="16" cy="16" r="0.8" fill="var(--bioluminescent)" opacity="0.5" />
                  </svg>
                  <span className="dash-compare-label after">After</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            6. IMPACT TRAIL
           ═══════════════════════════ */}
        <div ref={impactRef} className={`dash-section dash-impact-section ${impactInView ? 'in-view' : ''}`}>
          <div className="dash-section-label">
            <span className="dash-label-dot" />
            Impact Trail
          </div>
          <div className="dash-section-title">Where Your Money Goes</div>
          <div className="dash-card dash-impact-card">
            <div className="dash-impact-bars">
              {IMPACT_BREAKDOWN.map((item, i) => (
                <div className="dash-impact-row" key={i}>
                  <div className="dash-impact-label">{item.label}</div>
                  <div
                    className="dash-impact-track"
                    role="img"
                    aria-label={`${item.label}: ${item.pct}% of sponsorship`}
                  >
                    <div
                      className="dash-impact-fill"
                      style={{
                        width: impactAnimated ? `${item.pct}%` : '0%',
                        background: item.color,
                        transitionDelay: `${i * 0.15}s`,
                      }}
                    >
                      {impactAnimated && (
                        <span className="dash-impact-pct">{item.pct}%</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="dash-divider" />

        {/* ═══════════════════════════
            7. CTA FOOTER
           ═══════════════════════════ */}
        <div ref={ctaRef} className={`dash-section dash-cta-section ${ctaInView ? 'in-view' : ''}`}>
          <h2 className="dash-cta-title">Ready to Adopt {NODE_INFO.name}?</h2>
          <p className="dash-cta-subtitle">
            Your sponsorship powers real restoration hardware — scaffolds, sensors, AI compute — tracked in real time.
          </p>
          <div className="dash-cta-buttons">
            <Link to="/adopt" className="dash-cta-adopt" id="dash-adopt-btn">
              Adopt this Node
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 9h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link to="/" className="dash-cta-back">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back to Coral Circuit
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
