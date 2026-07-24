import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './ReefPages.css'

const MISSIONS = [
  { id: 'learn', icon: '📘', title: 'Mission 01: Ocean Literacy', cost: 'Free', desc: 'Understand Biorock, bioacoustics, and adaptive reef infrastructure.', cta: { label: 'Explore Science', to: '/learn' } },
  { id: 'pledge', icon: '🤝', title: 'Mission 02: Public Pledge', cost: 'Free', desc: 'Signal community demand for transparent, hardware-backed restoration.', cta: { label: 'Take the Pledge', action: 'pledge' } },
  { id: 'volunteer', icon: '🌊', title: 'Mission 03: Field / Data Volunteer', cost: 'Free', desc: 'Help validate data, tag sound clips, or join local cleanups.', cta: { label: 'Volunteer', action: 'volunteer' } },
  { id: 'adopt', icon: '🧡', title: 'Mission 04: Adopt a Reef Node', cost: '$25–$150/mo', desc: 'Sponsor hardware and unlock node-level telemetry and impact trails.', cta: { label: 'Adopt Node', to: '/adopt' } },
]

export default function GetInvolvedPage() {
  const [activeForm, setActiveForm] = useState(null)
  const [done, setDone] = useState(() => ({
    pledge: localStorage.getItem('coral_pledge') === 'true',
    volunteer: localStorage.getItem('coral_volunteer') === 'true',
  }))

  useEffect(() => { window.scrollTo(0, 0) }, [])

  function submit(event, id) {
    event.preventDefault()
    localStorage.setItem(`coral_${id}`, 'true')
    setDone(current => ({ ...current, [id]: true }))
    setActiveForm(null)
  }

  return (
    <main className="reef-page">
      <section className="reef-hero">
        <span className="reef-badge">🚀 Ocean Mission System</span>
        <h1>Power the <span className="gradient-text">Restoration Circuit</span></h1>
        <p>Every action lights up part of the restoration network. Start with learning, pledge support, volunteer, or sponsor a node.</p>
      </section>

      <section className="reef-page-inner">
        <div className="reef-grid">
          {MISSIONS.map(mission => (
            <article key={mission.id} className="reef-card">
              <span className="reef-icon">{mission.icon}</span>
              <h3>{mission.title}</h3>
              <p className="reef-muted">{mission.cost}</p>
              <p>{mission.desc}</p>
              <div className="reef-actions">
                {mission.cta.to ? (
                  <Link className="reef-button primary" to={mission.cta.to}>{mission.cta.label}</Link>
                ) : done[mission.id] ? (
                  <span className="reef-button">✅ Mission Accomplished</span>
                ) : (
                  <button className="reef-button primary" onClick={() => setActiveForm(mission.id)}>{mission.cta.label}</button>
                )}
              </div>
              {activeForm === mission.id && (
                <form className="mission-form" onSubmit={event => submit(event, mission.id)}>
                  <input required placeholder="Your name" />
                  <input required type="email" placeholder="Your email" />
                  <button className="reef-button primary" type="submit">Join the Circuit</button>
                </form>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
