import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import reefNodes from '../data/reefNodes'
import './ReefPages.css'

const REGIONS = ['All', ...Array.from(new Set(reefNodes.map(node => node.region)))]
const STATUSES = ['All', 'Stable', 'Recovering', 'Needs Support']

function statusClass(status) {
  return `status-${status.replaceAll(' ', '-')}`
}

function mapPosition(node) {
  const x = Math.min(92, Math.max(8, ((node.lng + 180) / 360) * 100))
  const y = Math.min(86, Math.max(14, ((90 - node.lat) / 180) * 100))
  return { '--x': `${x}%`, '--y': `${y}%` }
}

function NodeCard({ node }) {
  const tiers = [
    ['Sensor', node.adoptionTiers.sensor],
    ['Node', node.adoptionTiers.node],
    ['Power', node.adoptionTiers.power],
  ]

  return (
    <article className="reef-card node-card">
      <div className="node-card-top">
        <div>
          <span className="reef-icon">🪸</span>
          <h3>{node.name}</h3>
          <p>{node.location}</p>
        </div>
        <span className={`status-pill ${statusClass(node.status)}`}>{node.status}</span>
      </div>

      <div className="metric-row">
        <div className="metric-box">
          <span className="metric-value">{node.skeletonGrowthPct}%</span>
          <span className="metric-label">growth</span>
        </div>
        <div className="metric-box">
          <span className="metric-value">{node.acousticRichnessScore}</span>
          <span className="metric-label">acoustic score</span>
        </div>
        <div className="metric-box">
          <span className="metric-value">{(node.skeletonGrowthPct / node.unassistedBaselinePct).toFixed(1)}x</span>
          <span className="metric-label">vs baseline</span>
        </div>
      </div>

      <div className="tiers">
        {tiers.map(([label, tier]) => (
          <div key={label} className={`tier ${tier.available ? '' : 'unavailable'}`}>
            <span>{label} sponsorship</span>
            <strong>{tier.available ? `$${tier.price}/mo` : 'Full'}</strong>
          </div>
        ))}
      </div>

      <div className="reef-actions">
        <Link className="reef-button primary" to={`/node/${node.id}`}>View Node</Link>
        <Link className="reef-button" to="/impact-trail">Trace Impact</Link>
      </div>
    </article>
  )
}

export default function AdoptPage() {
  const [region, setRegion] = useState('All')
  const [status, setStatus] = useState('All')
  const [sortBy, setSortBy] = useState('growth')

  useEffect(() => { window.scrollTo(0, 0) }, [])

  const nodes = useMemo(() => {
    return reefNodes
      .filter(node => region === 'All' || node.region === region)
      .filter(node => status === 'All' || node.status === status)
      .toSorted((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name)
        if (sortBy === 'price') return a.adoptionTiers.sensor.price - b.adoptionTiers.sensor.price
        if (sortBy === 'need') return a.status === 'Needs Support' ? -1 : b.status === 'Needs Support' ? 1 : 0
        return b.skeletonGrowthPct - a.skeletonGrowthPct
      })
  }, [region, status, sortBy])

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className="reef-badge">🪸 Reef Node Network</span>
        <h1>Adopt a <span className="gradient-text">Reef Node</span></h1>
        <p>Browse sponsor-ready NeuroBiorock nodes, choose a tier, and open a node-level view with recovery metrics and milestones.</p>
      </section>

      <div className="reef-page-inner">
        <section className="reef-panel">
          <div className="filter-bar">
            <div>
              <p className="reef-muted">Region</p>
              <div className="filter-pills">
                {REGIONS.map(item => (
                  <button key={item} className={`filter-pill ${region === item ? 'active' : ''}`} onClick={() => setRegion(item)}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="reef-muted">Status</p>
              <div className="filter-pills">
                {STATUSES.map(item => (
                  <button key={item} className={`filter-pill ${status === item ? 'active' : ''}`} onClick={() => setStatus(item)}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <label>
              <span className="reef-muted">Sort</span>
              <select className="reef-select" value={sortBy} onChange={event => setSortBy(event.target.value)}>
                <option value="growth">Growth</option>
                <option value="need">Needs support first</option>
                <option value="name">Name</option>
                <option value="price">Lowest tier</option>
              </select>
            </label>
          </div>

          <div className="split-layout">
            <div className="reef-grid">
              {nodes.map(node => <NodeCard key={node.id} node={node} />)}
            </div>

            <aside className="reef-panel node-geography" aria-label="Approximate reef node map">
              <div className="map-copy">
                <span className="reef-badge">Dummy ocean map</span>
                <h3>Node geography</h3>
                <p className="reef-muted">A stylized ocean map with approximate node spots, kept dependency-free for this frontend.</p>
              </div>

              <div className="dummy-ocean-map" role="img" aria-label="Stylized ocean map with reef node markers">
                <span className="map-current current-a" />
                <span className="map-current current-b" />
                <span className="map-land land-americas" />
                <span className="map-land land-africa" />
                <span className="map-land land-asia" />
                <span className="map-land land-australia" />
                <span className="map-equator" />
                {nodes.map(node => (
                  <Link
                    key={node.id}
                    className={`map-pin ${statusClass(node.status)}`}
                    to={`/node/${node.id}`}
                    title={`${node.name} - ${node.location}`}
                    style={mapPosition(node)}
                  >
                    <span className="map-pin-core" />
                    <span className="map-pin-label">{node.name}</span>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  )
}
