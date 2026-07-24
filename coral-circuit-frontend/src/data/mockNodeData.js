/* ──────────────────────────────────────────
   MOCK NODE DATA — Coral Circuit Dashboard
   ────────────────────────────────────────── */

export const NODE_INFO = {
  name: 'Manta Ridge',
  id: 'CC-014',
  location: 'Andaman Sea',
  coords: '12.9°N, 92.7°E',
  healthScore: 87,
  healthLabel: 'Thriving',
  adopterCount: 340,
  adoptionDate: 'March 2026',
  coralGrowth: 23,
}

export const INITIAL_TELEMETRY = {
  temp: { value: 28.4, unit: '°C', label: 'Water Temp', min: 27.8, max: 29.2 },
  ph: { value: 8.1, unit: '', label: 'pH Level', min: 7.95, max: 8.25 },
  oxygen: { value: 6.4, unit: 'mg/L', label: 'Dissolved O₂', min: 6.0, max: 6.9 },
  conductivity: { value: 52.0, unit: 'mS/cm', label: 'Conductivity', min: 51.2, max: 53.1 },
}

export const AI_STATES = [
  {
    icon: '🔥',
    severity: 'alert',
    headline: 'Heat stress detected',
    action: 'boosted stimulation mode',
    detail: '+18% voltage',
    color: 'var(--coral-accent)',
  },
  {
    icon: '✅',
    severity: 'stable',
    headline: 'Conditions stable',
    action: 'energy-saving mode',
    detail: '-12% voltage',
    color: 'var(--bioluminescent)',
  },
  {
    icon: '🌊',
    severity: 'stable',
    headline: 'Optimal tidal flow',
    action: 'standard stimulation',
    detail: 'baseline voltage',
    color: 'var(--electric-cyan)',
  },
  {
    icon: '🔥',
    severity: 'alert',
    headline: 'Elevated salinity spike',
    action: 'compensatory pulse mode',
    detail: '+9% frequency',
    color: 'var(--coral-accent)',
  },
]

export const IMPACT_BREAKDOWN = [
  { label: 'Scaffold Materials', pct: 40, color: 'var(--electric-cyan)' },
  { label: 'Sensor Array', pct: 25, color: 'var(--bioluminescent)' },
  { label: 'AI Compute & Cloud', pct: 20, color: 'var(--coral-accent)' },
  { label: 'Renewable Power Unit', pct: 15, color: 'var(--coral-warm)' },
]

/**
 * Generate a small random fluctuation for a telemetry value,
 * keeping it clamped within its min/max range.
 */
export function fluctuate(current, min, max) {
  const range = max - min
  const delta = (Math.random() - 0.5) * range * 0.3
  const next = current + delta
  return Math.round(Math.min(max, Math.max(min, next)) * 100) / 100
}

/**
 * Generate historical sparkline data (last 20 points).
 */
export function generateHistory(base, min, max, count = 20) {
  const points = []
  let v = base
  for (let i = 0; i < count; i++) {
    v = fluctuate(v, min, max)
    points.push(v)
  }
  return points
}
