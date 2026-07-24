import { useEffect, useMemo, useState } from 'react'
import './ReefPages.css'

const TRAIL_STEPS = [
  { label: 'Solar Power', icon: '☀️', cost: 6, pct: 8, desc: 'Surface sunlight powers the restoration loop.' },
  { label: 'Energy Storage', icon: '🔋', cost: 5.5, pct: 7, desc: 'A LiFePO4 battery bank keeps the buoy stable overnight.' },
  { label: 'Subsea Cable', icon: '📡', cost: 3.5, pct: 5, desc: 'DC power moves from buoy to reef node.' },
  { label: 'AI Engine', icon: '🧠', cost: 11.25, pct: 15, desc: 'Telemetry is interpreted into control decisions.' },
  { label: 'Electrolysis', icon: '⚡', cost: 5, pct: 7, desc: 'Low-voltage current triggers mineral accretion.' },
  { label: 'Mineral Accretion', icon: '🪨', cost: 18.75, pct: 25, desc: 'Limestone deposits form on the scaffold.' },
  { label: 'Coral Growth', icon: '🪸', cost: 20, pct: 27, desc: 'Coral skeleton growth accelerates.' },
  { label: 'Fish Habitat', icon: '🐠', cost: 5, pct: 6, desc: 'Biodiversity returns and is tracked acoustically.' },
]

export default function ImpactTrailPage() {
  const [activeIndex, setActiveIndex] = useState(0)
  const total = useMemo(() => TRAIL_STEPS.reduce((sum, step) => sum + step.cost, 0), [])

  useEffect(() => {
    window.scrollTo(0, 0)
    const timer = setInterval(() => {
      setActiveIndex(current => current >= TRAIL_STEPS.length - 1 ? current : current + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className="reef-badge">🔍 Radical Transparency</span>
        <h1>The <span className="gradient-text">Impact Trail</span></h1>
        <p>Watch exactly how a monthly sponsorship turns into power, sensors, mineral accretion, coral growth, and habitat recovery.</p>
      </section>

      <section className="reef-page-inner reef-panel">
        <div className="filter-bar">
          <div>
            <p className="reef-muted">Monthly Sponsorship</p>
            <h2>${total.toFixed(2)}</h2>
          </div>
          <button className="reef-button primary" onClick={() => setActiveIndex(0)}>Replay Flow</button>
        </div>

        <div className="trail-path">
          {TRAIL_STEPS.map((step, index) => (
            <article key={step.label} className={`trail-step ${index <= activeIndex ? 'active' : ''}`}>
              <span className="reef-icon">{step.icon}</span>
              <div>
                <h3>{step.label}</h3>
                <p className="reef-muted">{step.desc}</p>
                <div className="progress-track" aria-label={`${step.pct}% allocation`}>
                  <div className="progress-fill" style={{ '--pct': `${step.pct}%` }} />
                </div>
              </div>
              <div>
                <span className="metric-value">${step.cost.toFixed(2)}</span>
                <span className="metric-label">{step.pct}% allocation</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
