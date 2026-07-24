import { useEffect } from 'react'
import './ReefPages.css'

const PROCESS = [
  ['01', 'Renewable power', 'Solar and wave energy feed a safe low-voltage circuit.'],
  ['02', 'Mineral accretion', 'Seawater minerals crystallize onto a conductive scaffold.'],
  ['03', 'Coral attachment', 'Coral fragments and larvae get a stable growth surface.'],
  ['04', 'Adaptive control', 'Sensor feedback tunes the current as conditions change.'],
]

const BIO_SOUND_DATA = [
  { x: 4, low: 72, high: 58 },
  { x: 14, low: 68, high: 44 },
  { x: 24, low: 74, high: 49 },
  { x: 34, low: 70, high: 32 },
  { x: 44, low: 73, high: 38 },
  { x: 54, low: 69, high: 24 },
  { x: 64, low: 71, high: 29 },
  { x: 74, low: 67, high: 20 },
  { x: 84, low: 72, high: 25 },
  { x: 96, low: 70, high: 16 },
]

function pointsFor(key) {
  return BIO_SOUND_DATA.map(point => `${point.x},${point[key]}`).join(' ')
}

export default function LearnPage() {
  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className="reef-badge">🔬 Ocean Literacy</span>
        <h1>The Science Behind <span className="gradient-text">Coral Circuit</span></h1>
        <p>Proven mineral accretion, adaptive AI, and bioacoustic monitoring come together to make reef recovery visible and measurable.</p>
      </section>

      <div className="reef-page-inner">
        <section className="reef-panel">
          <h2>What is Biorock?</h2>
          <p className="reef-muted">Biorock uses a gentle electrical current to grow limestone-like minerals on submerged steel frames, creating structure that corals can colonize.</p>
          <div className="science-diagram">
            {PROCESS.map(([num, title, copy]) => (
              <article key={num} className="diagram-step">
                <span className="reef-badge">{num}</span>
                <h3>{title}</h3>
                <p className="reef-muted">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="reef-panel bioacoustics-panel" style={{ marginTop: '1rem' }}>
          <div className="bioacoustics-header">
            <div>
              <span className="reef-badge">Live sound signature</span>
              <h2>Why Bioacoustics?</h2>
              <p className="reef-muted">A recovering reef gets louder and richer as snapping shrimp, fish, and other reef life return. Sound becomes an independent recovery signal.</p>
            </div>
            <div className="sound-legend">
              <span><i className="legend-high" /> High reef sound</span>
              <span><i className="legend-low" /> Low reef sound</span>
            </div>
          </div>

          <div className="bio-sound-graph" aria-label="Bioacoustics graph comparing high and low reef sound lines">
            <svg viewBox="0 0 100 84" preserveAspectRatio="none" role="img">
              <defs>
                <linearGradient id="highSoundFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(45, 212, 168, 0.34)" />
                  <stop offset="100%" stopColor="rgba(45, 212, 168, 0)" />
                </linearGradient>
              </defs>
              <path className="sound-area" d={`M4,84 L${pointsFor('high')} L96,84 Z`} />
              <polyline className="sound-line high" points={pointsFor('high')} />
              <polyline className="sound-line low" points={pointsFor('low')} />
              <text x="4" y="18" className="sound-axis-label">rich recovering reef</text>
              <text x="4" y="78" className="sound-axis-label">quiet degraded reef</text>
            </svg>
            <div className="sound-bars" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  className="sound-bar"
                  style={{
                    '--bar-height': `${30 + ((i * 19) % 62)}%`,
                    '--bar-delay': `${i * 0.045}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="reef-grid" style={{ marginTop: '1rem' }}>
          <article className="reef-card">
            <span className="reef-icon">⚙️</span>
            <h3>Fixed Voltage</h3>
            <p>Traditional systems set current once and hope conditions remain stable.</p>
          </article>
          <article className="reef-card">
            <span className="reef-icon">🧠</span>
            <h3>NeuroBiorock Loop</h3>
            <p>Sensors detect heat, pH, oxygen, and conductivity changes so control can adapt.</p>
          </article>
          <article className="reef-card">
            <span className="reef-icon">📈</span>
            <h3>Underused Potential</h3>
            <p>Biorock has decades of validation, but transparent funding and monitoring can help it scale.</p>
          </article>
        </section>
      </div>
    </main>
  )
}
