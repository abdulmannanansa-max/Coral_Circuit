import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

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
    title: 'NeuroBiorock Scaffold',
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
  const imagesRef = useRef([])
  const [loadProgress, setLoadProgress] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [navScrolled, setNavScrolled] = useState(false)
  const [diveProgress, setDiveProgress] = useState(0)
  const rafRef = useRef(null)
  const scrollSpacerRef = useRef(null)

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
          // Draw the first frame immediately
          setTimeout(() => setIsLoaded(true), 400)
        }
      }
      images[i] = img
    })

    imagesRef.current = images
  }, [])

  /* ── Draw frame to canvas ── */
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const img = imagesRef.current[frameIndex]
    if (!canvas || !ctx || !img || !img.complete) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    // Cover-fit the image to the canvas
    const canvasAspect = canvas.width / canvas.height
    const imgAspect = img.naturalWidth / img.naturalHeight

    let drawW, drawH, drawX, drawY
    if (imgAspect > canvasAspect) {
      drawH = canvas.height
      drawW = drawH * imgAspect
      drawX = (canvas.width - drawW) / 2
      drawY = 0
    } else {
      drawW = canvas.width
      drawH = drawW / imgAspect
      drawX = 0
      drawY = (canvas.height - drawH) / 2
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH)
  }, [])

  /* ── Scroll handler → frame index ── */
  useEffect(() => {
    if (!isLoaded) return

    // Draw first frame immediately
    drawFrame(0)

    function onScroll() {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const scrollY = window.scrollY
        const spacerHeight = scrollSpacerRef.current?.offsetHeight || 1
        const viewportH = window.innerHeight
        const maxScroll = spacerHeight - viewportH
        const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1)

        const frameIndex = Math.min(Math.round(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1)

        setCurrentFrame(frameIndex)
        setDiveProgress(progress)
        setNavScrolled(scrollY > 80)

        drawFrame(frameIndex)
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', () => drawFrame(currentFrame), { passive: true })

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', () => drawFrame(currentFrame))
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isLoaded, drawFrame, currentFrame])

  /* ── Determine which checkpoints are visible ── */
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
          <li><a href="#adopt">Adopt</a></li>
          <li><a href="#impact">Impact</a></li>
          <li><a href="#learn">Learn</a></li>
          <li><a href="#adopt" className="nav-cta">Adopt a Reef</a></li>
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

        {/* ── Stats Section ── */}
        <section className="stats-section" ref={statsRef} id="impact">
          <div className={`reveal ${statsInView ? 'in-view' : ''}`}>
            <div className="stats-header">
              <h2>The <span className="gradient-text">Reef Pulse</span></h2>
              <p>Real impact, measured in real time — not promises.</p>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">
                  <AnimatedNumber target={5} suffix="×" inView={statsInView} />
                </div>
                <div className="stat-label">Faster coral growth</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  <AnimatedNumber target={24} suffix="/7" inView={statsInView} />
                </div>
                <div className="stat-label">Live monitoring</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  <AnimatedNumber target={100} suffix="%" inView={statsInView} />
                </div>
                <div className="stat-label">Renewable powered</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="how-section" ref={howRef} id="how-it-works">
          <div className={`reveal ${howInView ? 'in-view' : ''}`}>
            <div className="how-header">
              <h2>How <span className="gradient-text">It Works</span></h2>
              <p>Three steps from screen to seabed. No app download, no hassle.</p>
            </div>
            <div className="how-steps">
              <div className="how-step">
                <div className="step-number step-1">1</div>
                <div className="step-icon">🪸</div>
                <h3>Adopt</h3>
                <p>Choose a Reef Node — a real, org-owned NeuroBiorock unit deployed at an active reef site.</p>
              </div>
              <div className="how-step">
                <div className="step-number step-2">2</div>
                <div className="step-icon">📊</div>
                <h3>Track</h3>
                <p>Watch your node's live dashboard: water chemistry, AI engine status, bioacoustic waveform, growth milestones.</p>
              </div>
              <div className="how-step">
                <div className="step-number step-3">3</div>
                <div className="step-icon">✨</div>
                <h3>Trust</h3>
                <p>The Impact Trail traces your money to every hardware component — radical transparency, not abstract stats.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Adoption Tiers ── */}
        <section className="tiers-section" ref={tiersRef} id="adopt">
          <div className={`reveal ${tiersInView ? 'in-view' : ''}`}>
            <div className="tiers-header">
              <h2>Choose Your <span className="gradient-text">Impact</span></h2>
              <p>Every tier sponsors real hardware. Pick the level that fits you.</p>
            </div>
            <div className="tiers-grid">
              {/* Tier 1 */}
              <div className="tier-card">
                <div className="tier-icon">📡</div>
                <h3>Name a Sensor Pod</h3>
                <div className="tier-price">$25 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Name a biosensor pod</li>
                  <li>Monthly sensor data reports</li>
                  <li>Digital adoption certificate</li>
                  <li>Community dashboard access</li>
                </ul>
                <button className="tier-btn secondary" id="tier-sensor-btn">Get Started</button>
              </div>

              {/* Tier 2 — Featured */}
              <div className="tier-card featured">
                <div className="tier-badge">Most Popular</div>
                <div className="tier-icon">🪸</div>
                <h3>Adopt a Reef Node</h3>
                <div className="tier-price">$75 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Full Reef Pulse dashboard</li>
                  <li>Live water-chemistry graphs</li>
                  <li>AI engine status feed</li>
                  <li>Bioacoustic waveform access</li>
                  <li>Growth milestone updates</li>
                </ul>
                <button className="tier-btn primary" id="tier-node-btn">Adopt Now</button>
              </div>

              {/* Tier 3 */}
              <div className="tier-card">
                <div className="tier-icon">☀️</div>
                <h3>Fund a Power Unit</h3>
                <div className="tier-price">$150 <span>/month</span></div>
                <ul className="tier-features">
                  <li>Everything in Reef Node</li>
                  <li>Sponsor the solar + wave unit</li>
                  <li>Impact Trail visualization</li>
                  <li>Quarterly video updates</li>
                  <li>Name on the buoy plaque</li>
                </ul>
                <button className="tier-btn secondary" id="tier-power-btn">Fund Now</button>
              </div>
            </div>
          </div>
        </section>

        {/* ── USP Strip ── */}
        <section className="usp-section" ref={uspRef}>
          <div className={`reveal ${uspInView ? 'in-view' : ''}`}>
            <div className="usp-grid">
              <div className="usp-item">
                <div className="usp-icon">📈</div>
                <h4>Live Data</h4>
                <p>Not a static certificate — real sensor telemetry you can check any time.</p>
              </div>
              <div className="usp-item">
                <div className="usp-icon">🌐</div>
                <h4>Zero Friction</h4>
                <p>No app download required. Fully browser-based, instant access.</p>
              </div>
              <div className="usp-item">
                <div className="usp-icon">🔍</div>
                <h4>Full Transparency</h4>
                <p>Impact Trail maps every dollar to specific hardware components.</p>
              </div>
              <div className="usp-item">
                <div className="usp-icon">🔋</div>
                <h4>Proven Tech</h4>
                <p>Biorock is scientifically validated — not speculative. Underused at scale.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="final-cta-section" ref={ctaRef}>
          <div className={`reveal ${ctaInView ? 'in-view' : ''}`}>
            <div className="cta-content">
              <h2>Ready to Make a <span className="gradient-text">Real Difference</span>?</h2>
              <p>Join the circuit. Your sponsorship powers real restoration hardware, tracked in real time.</p>
              <div className="cta-buttons">
                <button className="cta-btn-primary" id="final-cta-adopt">Adopt a Reef Node</button>
                <button className="cta-btn-secondary" id="final-cta-learn">Learn More</button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="footer" id="footer">
          <div className="footer-content">
            <div className="footer-brand">
              <h3>Coral Circuit</h3>
              <p>The ocean conservation platform that adapts, monitors, and proves its impact in real time through NeuroBiorock technology.</p>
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
