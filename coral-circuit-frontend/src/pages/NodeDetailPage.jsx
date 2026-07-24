import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import reefNodes from '../data/reefNodes'
import './ReefPages.css'

function healthScore(node) {
  const tempScore = Math.max(0, 100 - Math.abs(node.currentTemp - 27) * 15)
  const phScore = Math.max(0, 100 - Math.abs(node.currentPH - 8.1) * 100)
  const doScore = Math.max(0, Math.min(100, (node.currentDO / 7.5) * 100))
  return Math.round(((tempScore + phScore + doScore) / 3) * 0.4 + node.acousticRichnessScore * 0.35 + Math.min(100, node.skeletonGrowthPct * 2.2) * 0.25)
}

export default function NodeDetailPage() {
  const { id } = useParams()
  const node = useMemo(() => reefNodes.find(item => item.id === id), [id])

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  if (!node) {
    return (
      <main className="reef-page">
        <section className="reef-hero">
          <h1>Reef Node Not Found</h1>
          <p>No active node matches “{id}”.</p>
          <div className="reef-actions" style={{ justifyContent: 'center' }}>
            <Link className="reef-button primary" to="/adopt">Return to Network</Link>
          </div>
        </section>
      </main>
    )
  }

  const score = healthScore(node)
  const telemetry = [
    ['Temperature', `${node.currentTemp}°C`, 'Optimal target: 27°C'],
    ['pH', node.currentPH.toFixed(2), 'Healthy reef range: 7.9–8.3'],
    ['Dissolved Oxygen', `${node.currentDO} mg/L`, 'Higher supports reef life'],
    ['Conductivity', `${node.currentConductivity} mS/cm`, 'Seawater mineral context'],
  ]

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className={`status-pill ${statusClass(node.status)}`}>{node.status}</span>
        <h1>{node.name}</h1>
        <p>{node.location} · {node.region}</p>
      </section>

      <div className="reef-page-inner">
        <section className="reef-panel">
          <div className="filter-bar">
            <div>
              <p className="reef-muted">Composite Health Score</p>
              <h2 className="gradient-text">{score}/100</h2>
            </div>
            <div className="reef-actions">
              <Link className="reef-button" to="/adopt">All Nodes</Link>
              <Link className="reef-button primary" to="/impact-trail">Trace Sponsorship</Link>
            </div>
          </div>

          <div className="reef-grid">
            {telemetry.map(([label, value, note]) => (
              <article className="reef-card" key={label}>
                <span className="metric-value">{value}</span>
                <h3>{label}</h3>
                <p className="reef-muted">{note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="split-layout" style={{ marginTop: '1rem' }}>
          <article className="reef-panel">
            <span className="reef-badge">Node Story</span>
            <h2>{node.story.title}</h2>
            <p>{node.story.narrative}</p>
            <div className="metric-row" style={{ marginTop: '1rem' }}>
              <div className="metric-box">
                <span className="metric-value">{node.skeletonGrowthPct}%</span>
                <span className="metric-label">skeleton growth</span>
              </div>
              <div className="metric-box">
                <span className="metric-value">{node.unassistedBaselinePct}%</span>
                <span className="metric-label">baseline</span>
              </div>
              <div className="metric-box">
                <span className="metric-value">{node.acousticRichnessScore}</span>
                <span className="metric-label">acoustic richness</span>
              </div>
            </div>
          </article>

          <aside className="reef-panel">
            <span className="reef-badge">Coordinates</span>
            <h2>{node.lat.toFixed(3)}, {node.lng.toFixed(3)}</h2>
            <p className="reef-muted">Map dependencies were not added to the main project; this keeps the page lightweight while preserving location content.</p>
          </aside>
        </section>

        <section className="reef-panel" style={{ marginTop: '1rem' }}>
          <h2>Growth Timeline</h2>
          <div className="timeline">
            {node.story.milestones.map(item => (
              <article className="timeline-item" key={`${item.date}-${item.label}`}>
                <strong>{item.date}</strong>
                <div>
                  <h3>{item.label}</h3>
                  <p className="reef-muted">{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

function statusClass(status) {
  return `status-${status.replaceAll(' ', '-')}`
}
