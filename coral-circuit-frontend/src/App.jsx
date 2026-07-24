import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import './App.css'

/* ──────────────────────────────────────────
   DEEP SEA BACKGROUND CONFIGURATION
   ────────────────────────────────────────── */
const RAYS = [
  { left: 18, rot: -10, duration: 52, delay: 0 },
  { left: 54, rot: 7, duration: 58, delay: -26 },
]

const TENDRILS = [
  { rot: -24, height: 80, duration: 8, delay: -1 },
  { rot: -8, height: 110, duration: 9.5, delay: -3 },
  { rot: 8, height: 95, duration: 8.8, delay: -2 },
  { rot: 24, height: 120, duration: 9, delay: -4.5 },
]

const RING_COUNT = 3
const SNOW_COUNT = 22

/* ──────────────────────────────────────────
   FRAME CONFIGURATION
   ────────────────────────────────────────── */
const TOTAL_FRAMES = 630
const SCROLL_HEIGHT_VH = 700 // total scrollable vh for the dive

// Build frame paths: p1-001..p1-300, p2-001..p2-300, p3-001..p3-030
function buildFramePaths() {
  const paths = []
  for (let i = 1; i <= 300; i++) paths.push(`/frames/p1-${String(i).padStart(3, '0')}.jpg`)
  for (let i = 1; i <= 300; i++) paths.push(`/frames/p2-${String(i).padStart(3, '0')}.jpg`)
  for (let i = 1; i <= 30; i++) paths.push(`/frames/p3-${String(i).padStart(3, '0')}.jpg`)
  return paths
}

const FRAME_PATHS = buildFramePaths()

/* ──────────────────────────────────────────
   CHECKPOINT DEFINITIONS
   ────────────────────────────────────────── */
const CHECKPOINTS = [
  {
    id: 'power',
    frameStart: 35,
    frameEnd: 100,
    position: 'left',
    icon: '⚡',
    label: 'Power Generation',
    title: 'Solar + Wave Energy Buoy',
    desc: 'A floating buoy houses solar panels and a wave-energy converter, generating renewable DC power on-site — no grid connection needed.',
  },
  {
    id: 'uplink',
    frameStart: 130,
    frameEnd: 195,
    position: 'right',
    icon: '📡',
    label: 'Data Uplink',
    title: 'Reef-to-Cloud Transmission',
    desc: 'Processed sensor data travels from the underwater node up to the buoy, then to the cloud via satellite link for real-time dashboard updates.',
  },
  {
    id: 'sensors',
    frameStart: 230,
    frameEnd: 310,
    position: 'left',
    icon: '🔬',
    label: 'Sensor Array',
    title: 'Embedded Biosensors',
    desc: 'Continuous temperature, pH, dissolved oxygen, and conductivity readings from the structure itself — the reef\'s vital signs, 24/7.',
  },
  {
    id: 'ai',
    frameStart: 350,
    frameEnd: 420,
    position: 'right',
    icon: '🧠',
    label: 'AI Control Loop',
    title: 'Adaptive Electrolysis Engine',
    desc: 'AI adjusts voltage and pulse timing in real time: boosting stimulation during heat stress, conserving energy when conditions are stable.',
  },
  {
    id: 'acoustics',
    frameStart: 440,
    frameEnd: 510,
    position: 'left',
    icon: '🎵',
    label: 'Bioacoustics',
    title: 'Hydrophone Monitoring',
    desc: 'A recovering reef is louder and richer. Acoustic activity over time works as an independent proxy for ecosystem recovery.',
  },
  {
    id: 'scaffold',
    frameStart: 540,
    frameEnd: 600,
    position: 'right',
    icon: '🪸',
    label: 'Reef Node',
    title: 'Biorock Scaffold',
    desc: 'Low-voltage current crystallizes dissolved minerals onto steel frames — 3–5× faster coral skeleton growth versus unassisted recovery.',
  },
]

/* ──────────────────────────────────────────
   HELPER: INTERSECTION OBSERVER HOOK
   ────────────────────────────────────────── */
function useInView(ref, threshold = 0.2) {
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
function AnimatedNumber({ target, suffix = '', prefix = '', duration = 2000, inView }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!inView) return
    const start = performance.now()
    function tick(now) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [inView, target, duration])
  return <span>{prefix}{value}{suffix}</span>
}

/* ──────────────────────────────────────────
   MAIN APP COMPONENT
   ────────────────────────────────────────── */
export default function App() {
  const canvasRef = useRef(null)
  const canvasCtxRef = useRef(null)
  const canvasSizeRef = useRef({ w: 0, h: 0 })
  const imagesRef = useRef([])
  const [loadProgress, setLoadProgress] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)

  // Animation state kept in refs (hot path — no re-renders)
  const currentFrameRef = useRef(0)
  const displayedFrameRef = useRef(-1)
  const targetFrameRef = useRef(0)
  const diveProgressRef = useRef(0)
  const rafRef = useRef(null)
  const scrollSpacerRef = useRef(null)

  // These are updated via a throttled setState for the UI overlays
  const [uiState, setUiState] = useState({
    currentFrame: 0,
    diveProgress: 0,
    navScrolled: false,
  })
  const uiUpdateRef = useRef(null)

  // Refs for in-view reveal
  const statsRef = useRef(null)
  const howRef = useRef(null)
  const tiersRef = useRef(null)
  const uspRef = useRef(null)
  const ctaRef = useRef(null)

  const statsInView = useInView(statsRef)
  const howInView = useInView(howRef)
  const tiersInView = useInView(tiersRef)
  const uspInView = useInView(uspRef)
  const ctaInView = useInView(ctaRef)

  /* ── Deep Sea Marine Snow Particles ── */
  const marineSnow = useMemo(
    () =>
      Array.from({ length: SNOW_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 1 + Math.random() * 1.8,
        duration: 24 + Math.random() * 22,
        delay: -Math.random() * 40,
        opacity: 0.12 + Math.random() * 0.33,
        dx: Math.random() * 50 - 25,
        color: Math.random() > 0.6 ? 'rgba(143,185,201,0.9)' : 'rgba(234,244,242,0.9)',
      })),
    []
  )

  /* ── Preload all frames ── */
  useEffect(() => {
    let loaded = 0
    const images = []

    FRAME_PATHS.forEach((src, i) => {
      const img = new Image()
      img.src = src
      img.onload = img.onerror = () => {
        loaded++
        setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100))
        if (loaded === TOTAL_FRAMES) {
          setTimeout(() => setIsLoaded(true), 400)
        }
      }
      images[i] = img
    })

    imagesRef.current = images
  }, [])

  /* ── Draw a single frame to canvas (no resize) ── */
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current
    const ctx = canvasCtxRef.current
    const img = imagesRef.current[frameIndex]
    if (!canvas || !ctx || !img || !img.complete) return

    const cw = canvas.width
    const ch = canvas.height

    // Cover-fit the image to the canvas
    const canvasAspect = cw / ch
    const imgAspect = img.naturalWidth / img.naturalHeight

    let drawW, drawH, drawX, drawY
    if (imgAspect > canvasAspect) {
      drawH = ch
      drawW = drawH * imgAspect
      drawX = (cw - drawW) / 2
      drawY = 0
    } else {
      drawW = cw
      drawH = drawW / imgAspect
      drawX = 0
      drawY = (ch - drawH) / 2
    }

    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(img, drawX, drawY, drawW, drawH)
    displayedFrameRef.current = frameIndex
  }, [])

  /* ── Resize canvas to match viewport ── */
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    if (
      canvasSizeRef.current.w === w &&
      canvasSizeRef.current.h === h &&
      canvasSizeRef.current.dpr === dpr
    )
      return
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    canvasSizeRef.current = { w, h, dpr }
    // Re-draw current frame at new size
    drawFrame(currentFrameRef.current)
  }, [drawFrame])

  /* ── Continuous RAF animation loop ── */
  useEffect(() => {
    if (!isLoaded) return

    // Get canvas context once
    const canvas = canvasRef.current
    if (canvas) {
      canvasCtxRef.current = canvas.getContext('2d', { alpha: false })
    }

    // Initial size
    resizeCanvas()
    // Draw first frame
    drawFrame(0)

    // Compute target frame from scroll position
    function computeTargetFrame() {
      const scrollY = window.scrollY
      const spacer = scrollSpacerRef.current
      if (!spacer) return 0
      const maxScroll = spacer.offsetHeight - window.innerHeight
      if (maxScroll <= 0) return 0
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1)
      diveProgressRef.current = progress
      return Math.min(Math.round(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1)
    }

    // The main animation loop — runs every frame regardless of scroll events
    function tick() {
      // Read the current target from scroll
      targetFrameRef.current = computeTargetFrame()

      // Snap directly to target (no lerp — scroll position IS the source of truth)
      const frame = targetFrameRef.current
      currentFrameRef.current = frame

      // Only redraw if the frame actually changed
      if (frame !== displayedFrameRef.current) {
        drawFrame(frame)
      }

      // Throttled UI state update (~15fps is plenty for overlay text)
      if (!uiUpdateRef.current) {
        uiUpdateRef.current = setTimeout(() => {
          setUiState({
            currentFrame: currentFrameRef.current,
            diveProgress: diveProgressRef.current,
            navScrolled: window.scrollY > 80,
          })
          uiUpdateRef.current = null
        }, 66) // ~15fps for React state
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    // Handle resize
    function onResize() { resizeCanvas() }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (uiUpdateRef.current) clearTimeout(uiUpdateRef.current)
      window.removeEventListener('resize', onResize)
    }
  }, [isLoaded, drawFrame, resizeCanvas])

  /* ── Derive overlay visibility from throttled UI state ── */
  const { currentFrame, diveProgress, navScrolled } = uiState

  const visibleCheckpoints = CHECKPOINTS.map(cp => ({
    ...cp,
    visible: currentFrame >= cp.frameStart && currentFrame <= cp.frameEnd,
  }))

  const heroVisible = currentFrame < 30
  const diveActive = diveProgress < 1

  return (
    <>
      {/* ── Loading Screen ── */}
      <div className={`loading-screen ${isLoaded ? 'loaded' : ''}`}>
        <div className="loading-logo">Coral Circuit</div>
        <div className="loading-bar-track">
          <div className="loading-bar-fill" style={{ width: `${loadProgress}%` }} />
        </div>
        <div className="loading-percent">{loadProgress}%</div>
      </div>

      {/* ── Canvas ── */}
      <canvas ref={canvasRef} className="dive-canvas" id="dive-canvas" />

      {/* ── Navbar ── */}
      <nav className={`navbar ${navScrolled ? 'scrolled' : ''}`} id="navbar">
        <div className="nav-brand">
          <div className="nav-brand-icon">🌊</div>
          Coral Circuit
        </div>
        <ul className="nav-links">
          <li><a href="#how-it-works">How It Works</a></li>
          <li><Link to="/adopt">Adopt</Link></li>
          <li><Link to="/impact-trail">Impact</Link></li>
          <li><Link to="/get-involved">Get Involved</Link></li>
          <li><Link to="/learn">Learn</Link></li>
          <li><Link to="/about">About</Link></li>
          <li><Link to="/adopt" className="nav-cta">Adopt a Reef</Link></li>
        </ul>
      </nav>

      {/* ── Scroll Spacer (drives the dive animation) ── */}
      <div
        ref={scrollSpacerRef}
        className="scroll-spacer"
        style={{ height: `${SCROLL_HEIGHT_VH}vh` }}
      >
        {/* ── Hero Overlay ── */}
        <div className={`hero-overlay ${!heroVisible ? 'hidden' : ''}`} id="hero">
          <div className="hero-tagline-top">Ocean Conservation, Reimagined</div>
          <h1 className="hero-title">
            <span className="title-gradient">Coral Circuit</span>
          </h1>
          <p className="hero-subtitle">
            <span>Adopt.</span> Track. <span>Trust.</span>
          </p>
          <div className="hero-scroll-cta">
            <span className="hero-scroll-text">Dive In</span>
            <div className="hero-scroll-arrow" />
          </div>
        </div>

        {/* ── Checkpoint Overlays ── */}
        <div className="checkpoint-overlay">
          {visibleCheckpoints.map(cp => (
            <div
              key={cp.id}
              className={`checkpoint-card ${cp.position} ${cp.visible ? 'visible' : ''}`}
              style={cp.position === 'center' ? {} : { top: '50%', transform: cp.visible ? 'translateY(-50%)' : 'translateY(calc(-50% + 20px))' }}
            >
              <div className="checkpoint-icon">{cp.icon}</div>
              <div className="checkpoint-label">{cp.label}</div>
              <h3 className="checkpoint-title">{cp.title}</h3>
              <p className="checkpoint-desc">{cp.desc}</p>
            </div>
          ))}
        </div>

        {/* ── Depth Indicator ── */}
        <div className={`depth-indicator ${!diveActive || currentFrame < 5 ? 'hidden' : ''}`}>
          <span className="depth-label">Depth</span>
          <div className="depth-track">
            <div className="depth-fill" style={{ height: `${diveProgress * 100}%` }} />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
          CONTENT SECTIONS (below the dive)
         ══════════════════════════════════ */}
      <div className="content-sections">

        {/* ── Deep-Sea Light Rays ── */}
        <div className="dsb-rays-layer" aria-hidden="true">
          {RAYS.map((r, i) => (
            <div
              key={i}
              className="dsb-ray"
              style={{
                left: `${r.left}%`,
                transform: `rotate(${r.rot}deg)`,
                '--rot': `${r.rot}deg`,
                animation: `dsbRayDrift ${r.duration}s ease-in-out ${r.delay}s infinite alternate`,
              }}
            />
          ))}
        </div>

        {/* ── Marine Snow Drift ── */}
        <div className="dsb-particles-layer" aria-hidden="true">
          {marineSnow.map((p) => (
            <div
              key={p.id}
              className="dsb-snow"
              style={{
                left: `${p.left}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                background: p.color,
                '--o': p.opacity,
                '--dx': `${p.dx}px`,
                animation: `dsbSnow ${p.duration}s linear ${p.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* ── Dark Vignette ── */}
        <div className="dsb-vignette" aria-hidden="true" />

        {/* ── Bioluminescent Glow Stage Layer ── */}
        <div className="dsb-glow-layer" aria-hidden="true">
          <div className="dsb-pulse-wrap">
            <div className="dsb-outer-glow" />
            <div className="dsb-core-glow" />
          </div>

          {Array.from({ length: RING_COUNT }, (_, i) => (
            <div
              key={i}
              className="dsb-ring"
              style={{
                animation: `dsbRing 7.2s ease-out ${-(i * 2.4)}s infinite`,
              }}
            />
          ))}

          {TENDRILS.map((t, i) => (
            <div
              key={i}
              className="dsb-tendril"
              style={{
                height: `${t.height}px`,
                transform: `translateX(-50%) rotate(${t.rot}deg)`,
                '--base-rot': `${t.rot}deg`,
                animation: `dsbSway ${t.duration}s ease-in-out ${t.delay}s infinite alternate`,
              }}
            />
          ))}
        </div>

        {/* ── Floating Bubbles Background ── */}
        <div className="bubbles-container" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <div key={i} className="bubble" style={{
              left: `${5 + (i * 5.3) % 90}%`,
              animationDelay: `${(i * 1.7) % 12}s`,
              animationDuration: `${10 + (i * 1.3) % 8}s`,
              width: `${3 + (i % 5) * 2}px`,
              height: `${3 + (i % 5) * 2}px`,
              opacity: 0.08 + (i % 4) * 0.04,
            }} />
          ))}
        </div>

        {/* ── SVG Wave Divider: top ── */}
        <div className="wave-divider wave-top">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,60 C240,120 480,0 720,60 C960,120 1200,0 1440,60 L1440,120 L0,120 Z" fill="hsl(210, 58%, 10%)" />
            <path d="M0,80 C360,30 720,110 1080,50 C1260,30 1380,70 1440,80 L1440,120 L0,120 Z" fill="hsl(215, 55%, 6%)" opacity="0.7" />
          </svg>
        </div>

        {/* ── Stats Section ── */}
        <section className="stats-section" ref={statsRef} id="impact">
          <div className={`reveal ${statsInView ? 'in-view' : ''}`}>
            <div className="stats-header">
              <div className="section-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3" fill="var(--electric-cyan)" /><circle cx="8" cy="8" r="6" stroke="var(--electric-cyan)" strokeWidth="1" opacity="0.4" /><circle cx="8" cy="8" r="8" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.2" /></svg>
                <span>Live Impact</span>
              </div>
              <h2>The <span className="gradient-text">Coral Circuit</span></h2>
              <p>Real impact, measured in real time, not promises.</p>
            </div>
            <div className="stats-grid">
              {[
                {
                  target: 5, suffix: '×', label: 'Faster coral growth', icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <path d="M16 4 L20 12 L28 14 L22 20 L24 28 L16 24 L8 28 L10 20 L4 14 L12 12 Z" stroke="var(--electric-cyan)" strokeWidth="1.5" fill="none" opacity="0.6" />
                      <path d="M16 10 L18 14 L22 15 L19 18 L20 22 L16 20 L12 22 L13 18 L10 15 L14 14 Z" fill="var(--electric-cyan)" opacity="0.3" />
                    </svg>
                  )
                },
                {
                  target: 24, suffix: '/7', label: 'Live monitoring', icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <circle cx="16" cy="16" r="10" stroke="var(--electric-cyan)" strokeWidth="1.5" opacity="0.4" />
                      <polyline points="8,16 12,16 14,10 18,22 20,16 24,16" stroke="var(--electric-cyan)" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )
                },
                {
                  target: 100, suffix: '%', label: 'Renewable powered', icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <circle cx="16" cy="16" r="10" stroke="var(--bioluminescent)" strokeWidth="1.5" opacity="0.4" />
                      <path d="M16 6 L16 10 M26 16 L22 16 M16 26 L16 22 M6 16 L10 16" stroke="var(--bioluminescent)" strokeWidth="1.5" strokeLinecap="round" />
                      <circle cx="16" cy="16" r="4" stroke="var(--bioluminescent)" strokeWidth="1.5" fill="none" />
                    </svg>
                  )
                },
              ].map((stat, i) => (
                <div className="stat-card" key={i}>
                  <div className="stat-pulse-ring" />
                  <div className="stat-icon-wrap">{stat.icon}</div>
                  <div className="stat-number">
                    <AnimatedNumber target={stat.target} suffix={stat.suffix} inView={statsInView} />
                  </div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SVG Wave Divider ── */}
        <div className="wave-divider">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
            <path d="M0,40 Q360,80 720,40 Q1080,0 1440,40 L1440,80 L0,80 Z" fill="var(--ocean-abyss)" />
          </svg>
        </div>

        {/* ── How It Works ── */}
        <section className="how-section" ref={howRef} id="how-it-works">
          <div className={`reveal ${howInView ? 'in-view' : ''}`}>
            <div className="how-header">
              <div className="section-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h12M8 2v12" stroke="var(--coral-accent)" strokeWidth="1.5" strokeLinecap="round" /></svg>
                <span>The Process</span>
              </div>
              <h2>How <span className="gradient-text">It Works</span></h2>
              <p>Three steps from screen to seabed. No app download, no hassle.</p>
            </div>

            {/* Creative timeline layout */}
            <div className="timeline">
              {/* Animated SVG connector line */}
              <svg className="timeline-connector" viewBox="0 0 4 600" preserveAspectRatio="none" aria-hidden="true">
                <line x1="2" y1="0" x2="2" y2="600" stroke="url(#timelineGrad)" strokeWidth="2" strokeDasharray="6 4" />
                <defs>
                  <linearGradient id="timelineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--electric-cyan)" />
                    <stop offset="50%" stopColor="var(--bioluminescent)" />
                    <stop offset="100%" stopColor="var(--coral-accent)" />
                  </linearGradient>
                </defs>
              </svg>

              {[
                {
                  num: '01', title: 'Adopt', color: 'cyan',
                  desc: 'Choose a Reef Node, a real, org-owned Biorock unit deployed at an active reef site. Name it, claim it, make it yours.',
                  icon: (
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                      <rect x="8" y="12" width="24" height="18" rx="3" stroke="var(--electric-cyan)" strokeWidth="1.5" />
                      <path d="M8 18h24" stroke="var(--electric-cyan)" strokeWidth="1" opacity="0.5" />
                      <circle cx="20" cy="25" r="3" stroke="var(--electric-cyan)" strokeWidth="1.5" />
                      <path d="M20 8v4" stroke="var(--electric-cyan)" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M14 10l6-2 6 2" stroke="var(--electric-cyan)" strokeWidth="1" fill="none" opacity="0.6" />
                    </svg>
                  ),
                },
                {
                  num: '02', title: 'Track', color: 'teal',
                  desc: 'Watch your node\'s live dashboard: water chemistry, AI engine status, bioacoustic waveforms, and growth milestones, all in real time.',
                  icon: (
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                      <rect x="6" y="8" width="28" height="24" rx="3" stroke="var(--bioluminescent)" strokeWidth="1.5" />
                      <polyline points="10,28 15,20 19,24 24,14 30,18" stroke="var(--bioluminescent)" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="15" cy="20" r="2" fill="var(--bioluminescent)" opacity="0.4" />
                      <circle cx="24" cy="14" r="2" fill="var(--bioluminescent)" opacity="0.4" />
                    </svg>
                  ),
                },
                {
                  num: '03', title: 'Trust', color: 'coral',
                  desc: 'The Impact Trail traces your money to every hardware component - scaffold materials, sensor array, AI compute, power unit. Radical transparency.',
                  icon: (
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                      <path d="M20 6l4 8h8l-6 5 2 9-8-5-8 5 2-9-6-5h8z" stroke="var(--coral-accent)" strokeWidth="1.5" fill="none" />
                      <path d="M20 12l2 4h4l-3 2.5 1 4.5-4-2.5-4 2.5 1-4.5-3-2.5h4z" fill="var(--coral-accent)" opacity="0.2" />
                    </svg>
                  ),
                },
              ].map((step, i) => (
                <div className={`timeline-item ${i % 2 === 1 ? 'right' : 'left'}`} key={i}>
                  <div className={`timeline-node node-${step.color}`}>
                    <span>{step.num}</span>
                    <div className="node-ring" />
                    <div className="node-ring ring-2" />
                  </div>
                  <div className="timeline-card">
                    <div className="timeline-card-icon">{step.icon}</div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                    <div className={`timeline-card-accent accent-${step.color}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Circuit Pattern Divider ── */}
        <div className="circuit-divider" aria-hidden="true">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
            <line x1="0" y1="30" x2="600" y2="30" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.15" />
            <circle cx="620" cy="30" r="4" fill="none" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.3" />
            <line x1="640" y1="30" x2="720" y2="30" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.15" />
            <circle cx="720" cy="30" r="6" fill="var(--electric-cyan)" fillOpacity="0.08" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.3" />
            <line x1="740" y1="30" x2="820" y2="30" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.15" />
            <circle cx="840" cy="30" r="4" fill="none" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.3" />
            <line x1="860" y1="30" x2="1440" y2="30" stroke="var(--electric-cyan)" strokeWidth="0.5" opacity="0.15" />
          </svg>
        </div>

        {/* ── Adoption Tiers ── */}
        <section className="tiers-section" ref={tiersRef} id="adopt">
          {/* Background animated gradient orb */}
          <div className="tiers-bg-orb" aria-hidden="true" />
          <div className={`reveal ${tiersInView ? 'in-view' : ''}`}>
            <div className="tiers-header">
              <div className="section-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L15 5v6l-7 4-7-4V5z" stroke="var(--electric-cyan)" strokeWidth="1" fill="none" /></svg>
                <span>Adoption Tiers</span>
              </div>
              <h2>Choose Your <span className="gradient-text">Impact</span></h2>
              <p>Every tier sponsors real hardware. Pick the level that fits you.</p>
            </div>
            <div className="tiers-grid">
              {/* Tier 1 */}
              <div className="tier-card">
                <div className="tier-shine" />
                <div className="tier-icon-wrap">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="24" r="16" stroke="var(--ocean-surface)" strokeWidth="1" opacity="0.3" />
                    <circle cx="24" cy="24" r="8" stroke="var(--ocean-surface)" strokeWidth="1.5" />
                    <circle cx="24" cy="24" r="3" fill="var(--ocean-surface)" />
                    <path d="M24 4v6M24 38v6M4 24h6M38 24h6" stroke="var(--ocean-surface)" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
                  </svg>
                </div>
                <h3>Name a Sensor Pod</h3>
                <div className="tier-price">$25 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Name a biosensor pod</li>
                  <li>Monthly sensor data reports</li>
                  <li>Digital adoption certificate</li>
                  <li>Community dashboard access</li>
                </ul>
                <Link to="/adopt" className="tier-btn secondary" id="tier-sensor-btn">
                  Get Started
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
              </div>

              {/* Tier 2 — Featured */}
              <div className="tier-card featured">
                <div className="tier-shine" />
                <div className="tier-badge">Most Popular</div>
                <div className="tier-icon-wrap">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <path d="M24 8l3 6h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z" stroke="var(--electric-cyan)" strokeWidth="1.5" fill="var(--electric-cyan)" fillOpacity="0.1" />
                    <circle cx="24" cy="24" r="18" stroke="var(--electric-cyan)" strokeWidth="0.5" strokeDasharray="4 3" opacity="0.3" />
                    <path d="M24 30v8M18 35l6 3 6-3" stroke="var(--electric-cyan)" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
                  </svg>
                </div>
                <h3>Adopt a Reef Node</h3>
                <div className="tier-price">$75 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Full Reef Pulse dashboard</li>
                  <li>Live water-chemistry graphs</li>
                  <li>AI engine status feed</li>
                  <li>Bioacoustic waveform access</li>
                  <li>Growth milestone updates</li>
                </ul>
                <Link to="/adopt" className="tier-btn primary" id="tier-node-btn">
                  Adopt Now
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
              </div>

              {/* Tier 3 */}
              <div className="tier-card">
                <div className="tier-shine" />
                <div className="tier-icon-wrap">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="20" r="10" stroke="var(--coral-accent)" strokeWidth="1.5" fill="none" />
                    <path d="M19 26l-3 14h16l-3-14" stroke="var(--coral-accent)" strokeWidth="1" fill="none" opacity="0.5" />
                    <path d="M20 16l4-4 4 4" stroke="var(--coral-accent)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                    <line x1="24" y1="12" x2="24" y2="28" stroke="var(--coral-accent)" strokeWidth="1" opacity="0.3" />
                  </svg>
                </div>
                <h3>Fund a Power Unit</h3>
                <div className="tier-price">$150 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Everything in Reef Node</li>
                  <li>Sponsor the solar + wave unit</li>
                  <li>Impact Trail visualization</li>
                  <li>Quarterly video updates</li>
                  <li>Name on the buoy plaque</li>
                </ul>
                <Link to="/adopt" className="tier-btn secondary" id="tier-power-btn">
                  Fund Now
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── USP Strip ── */}
        <section className="usp-section" ref={uspRef}>
          <div className={`reveal ${uspInView ? 'in-view' : ''}`}>
            <div className="usp-grid">
              {[
                {
                  title: 'Live Data',
                  desc: 'Not a static certificate — real sensor telemetry you can check any time.',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <polyline points="2,20 7,14 11,17 16,8 20,12 26,6" stroke="var(--electric-cyan)" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="16" cy="8" r="2" fill="var(--electric-cyan)" opacity="0.4" />
                    </svg>
                  ),
                },
                {
                  title: 'Zero Friction',
                  desc: 'No app download required. Fully browser-based, instant access.',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <circle cx="14" cy="14" r="10" stroke="var(--bioluminescent)" strokeWidth="1.5" />
                      <path d="M14 4a10 10 0 0 1 0 20" stroke="var(--bioluminescent)" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.5" />
                      <path d="M9 14h10M14 9v10" stroke="var(--bioluminescent)" strokeWidth="1" opacity="0.4" />
                    </svg>
                  ),
                },
                {
                  title: 'Full Transparency',
                  desc: 'Impact Trail maps every dollar to specific hardware components.',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <path d="M14 4l10 6v8l-10 6-10-6V10z" stroke="var(--coral-accent)" strokeWidth="1.5" fill="none" />
                      <path d="M14 4v20M4 10l10 6 10-6" stroke="var(--coral-accent)" strokeWidth="0.8" opacity="0.4" />
                    </svg>
                  ),
                },
                {
                  title: 'Proven Tech',
                  desc: 'Biorock is scientifically validated — not speculative. Underused at scale.',
                  icon: (
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <path d="M14 2l3 6h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z" stroke="var(--electric-glow)" strokeWidth="1.5" fill="none" />
                      <circle cx="14" cy="14" r="3" fill="var(--electric-glow)" opacity="0.2" />
                    </svg>
                  ),
                },
              ].map((usp, i) => (
                <div className="usp-item" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="usp-icon-wrap">{usp.icon}</div>
                  <h4>{usp.title}</h4>
                  <p>{usp.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="final-cta-section" ref={ctaRef}>
          {/* Animated rings background */}
          <div className="cta-rings" aria-hidden="true">
            <svg viewBox="0 0 600 600" className="cta-ring-svg">
              <circle cx="300" cy="300" r="80" stroke="var(--electric-cyan)" strokeWidth="0.5" fill="none" opacity="0.15">
                <animateTransform attributeName="transform" type="rotate" dur="20s" from="0 300 300" to="360 300 300" repeatCount="indefinite" />
              </circle>
              <circle cx="300" cy="300" r="140" stroke="var(--electric-cyan)" strokeWidth="0.5" fill="none" opacity="0.1" strokeDasharray="8 6">
                <animateTransform attributeName="transform" type="rotate" dur="30s" from="360 300 300" to="0 300 300" repeatCount="indefinite" />
              </circle>
              <circle cx="300" cy="300" r="200" stroke="var(--coral-accent)" strokeWidth="0.5" fill="none" opacity="0.08" strokeDasharray="4 8">
                <animateTransform attributeName="transform" type="rotate" dur="25s" from="0 300 300" to="360 300 300" repeatCount="indefinite" />
              </circle>
              <circle cx="300" cy="300" r="260" stroke="var(--bioluminescent)" strokeWidth="0.3" fill="none" opacity="0.05" strokeDasharray="2 10">
                <animateTransform attributeName="transform" type="rotate" dur="35s" from="360 300 300" to="0 300 300" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
          <div className={`reveal ${ctaInView ? 'in-view' : ''}`}>
            <div className="cta-content">
              <div className="section-badge cta-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1l2 5h5l-4 3 1.5 5L8 11 3.5 14 5 9 1 6h5z" fill="var(--coral-accent)" /></svg>
                <span>Join the Movement</span>
              </div>
              <h2>Ready to Make a <span className="gradient-text">Real Difference</span>?</h2>
              <p>Join the circuit. Your sponsorship powers real restoration hardware, tracked in real time.</p>
              <div className="cta-buttons">
                <Link to="/adopt" className="cta-btn-primary" id="final-cta-adopt">
                  <span>Adopt a Reef Node</span>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 9h10m-4-4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Link>
                <Link to="/learn" className="cta-btn-secondary" id="final-cta-learn">Learn More</Link>
                <Link to="/dashboard" className="cta-btn-secondary" id="final-cta-dashboard">Explore the Live Dashboard →</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="footer" id="footer">
          <div className="footer-wave" aria-hidden="true">
            <svg viewBox="0 0 1440 40" preserveAspectRatio="none">
              <path d="M0,20 C480,40 960,0 1440,20 L1440,40 L0,40 Z" fill="var(--ocean-deep)" />
            </svg>
          </div>
          <div className="footer-content">
            <div className="footer-brand">
              <div className="footer-logo">
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <circle cx="14" cy="14" r="12" stroke="var(--electric-cyan)" strokeWidth="1" opacity="0.4" />
                  <circle cx="14" cy="14" r="6" stroke="var(--electric-cyan)" strokeWidth="1.5" />
                  <circle cx="14" cy="14" r="2" fill="var(--electric-cyan)" />
                </svg>
                <h3>Coral Circuit</h3>
              </div>
              <p>The ocean conservation platform that adapts, monitors, and proves its impact in real time through Biorock technology.</p>
              <div className="footer-social">
                {['X', 'In', 'Gh'].map((s, i) => (
                  <a href="#" className="social-link" key={i}>{s}</a>
                ))}
              </div>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <ul>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#adopt">Adopt a Reef</a></li>
                <li><a href="#impact">Impact Dashboard</a></li>
                <li><a href="#learn">Learn</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Get Involved</h4>
              <ul>
                <li><a href="#adopt">Sponsor a Node</a></li>
                <li><a href="#">Volunteer</a></li>
                <li><a href="#">Partner With Us</a></li>
                <li><a href="#">For Researchers</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>About</h4>
              <ul>
                <li><a href="#">Our Mission</a></li>
                <li><a href="#">Team</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 Coral Circuit. Built for the reefs. Powered by the ocean.</p>
          </div>
        </footer>
      </div>
    </>
  )
}
