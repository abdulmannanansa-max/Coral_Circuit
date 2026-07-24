import { Link, NavLink } from 'react-router-dom'
import '../pages/ReefPages.css'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/adopt', label: 'Adopt' },
  { to: '/impact-trail', label: 'Impact' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
]

export default function SiteHeader() {
  return (
    <header className="reef-site-header" aria-label="Site header">
      <Link to="/" className="reef-site-brand" aria-label="Coral Circuit home">
        <span className="reef-site-brand-icon">🌊</span>
        <span>Coral Circuit</span>
      </Link>

      <nav className="reef-site-nav" aria-label="Main navigation">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => isActive ? 'active' : undefined}
          >
            {link.label}
          </NavLink>
        ))}
        <NavLink to="/adopt" className="reef-site-cta">Adopt a Reef</NavLink>
      </nav>
    </header>
  )
}
