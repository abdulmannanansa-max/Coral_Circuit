import { useEffect } from 'react'
import './ReefPages.css'

const ROADMAP = [
  ['Phase 1', 'Current', 'Dashboard Prototype', 'Simulated telemetry, complete UI patterns, and a frontend architecture ready for real node data.'],
  ['Phase 2', 'Q3 2026', 'Real IoT Integration', 'ESP32 edge nodes, biosensors, WebSocket telemetry, and renewable buoy uplinks.'],
  ['Phase 3', 'Q1 2027', 'Scale & Public API', 'Multi-site sensor networks, public research APIs, and richer acoustic analysis.'],
]

export default function AboutPage() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className="reef-badge">🌊 Mission</span>
        <h1>About <span className="gradient-text">Coral Circuit</span></h1>
        <p>We’re building transparent, hardware-backed reef restoration: real nodes, live telemetry, and proof loops donors can inspect.</p>
      </section>

      <div className="reef-page-inner">
        <section className="reef-panel">
          <h2>Our Mission</h2>
          <p>Reef restoration funding often gives donors a certificate, not an ongoing trust loop. Coral Circuit reframes sponsorship around specific hardware, sensor telemetry, AI decisions, and visible ecological recovery.</p>
          <div className="about-pillars">
            {['🔧 Hardware-backed', '📊 Live data', '🔍 Transparent impact', '🧠 AI-adaptive'].map(item => (
              <div className="pillar" key={item}>{item}</div>
            ))}
          </div>
        </section>

        <section className="reef-panel" style={{ marginTop: '1rem' }}>
          <h2>Simulated Now, Real Later</h2>
          <p className="reef-muted">This prototype keeps the donor project’s credibility note: dashboard interactions and data shapes are real implementation work; telemetry and payments are simulated until real nodes come online.</p>
          <div className="reef-grid">
            <article className="reef-card">
              <h3>Real right now</h3>
              <p>UI flows, node data model, dashboard structure, impact trail, and route architecture.</p>
            </article>
            <article className="reef-card">
              <h3>Phase 2 swap points</h3>
              <p>Sensor streams, hydrophone data, AI control logs, payment processing, and deployment records.</p>
            </article>
          </div>
        </section>

        <section className="reef-grid" style={{ marginTop: '1rem' }}>
          {ROADMAP.map(([phase, date, title, copy]) => (
            <article className="reef-card" key={phase}>
              <span className="reef-badge">{phase} · {date}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
