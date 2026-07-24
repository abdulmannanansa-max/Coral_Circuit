# Coral Circuit — Full Idea Context

Self-contained project brief. Everything needed to understand the idea from scratch — problem, solution, technology, flow, and structure.

---

## The Problem

Reef restoration today has two disconnected failures:

**Restoration efforts are static.** Major NGOs (Oceana, Ocean Conservancy, Coral Reef Alliance) run donation-first pages built around abstract global statistics, not trackable individual action. Citizen-science tools like SPOTTERON or NOAA's shoreline debris program require an app download and a rigid data-collection protocol — overkill for someone who just landed on a marketing page. Real "adopt-a-coral" programs (Reef Renewal Bonaire, Coral Gardeners, Coral Restoration Foundation) send a one-time certificate and maybe an occasional photo — impact feels frozen at the moment of donation, not ongoing. And most restoration funding still goes toward manual coral transplanting, even though Biorock (mineral accretion) technology has been scientifically validated for decades and is comparatively underused.

**People are disconnected.** Donors have no ongoing relationship with the reef they funded — no proof loop, no growth story, nothing to check back on. Trust is a documented weak point across the nonprofit sector broadly: people don't know where their money actually goes.

## The Solution: Coral Circuit

**Tagline:** Adopt. Track. Trust. — The ocean conservation platform that adapts, monitors, and proves its impact in real time.

Coral Circuit is the consumer-facing web platform for an organization deploying NeuroBiorock-style hardware at real reef sites. Instead of donating into a void, a visitor sponsors a specific, org-owned piece of hardware — a **Reef Node** — and gets a living dashboard of what that sponsorship is doing, backed by sensor and acoustic data (simulated for the hackathon demo; architected so it becomes real IoT data in Phase 2).

## The Technology Underneath: NeuroBiorock

- **Smart Electro-Scaffold** — steel frames installed at a reef site, driving Biorock mineral accretion: a validated process where a low-voltage current causes dissolved minerals in seawater to crystallize onto the structure, forming a limestone-like base coral can attach to and grow on.
- **Embedded biosensors** — continuous temperature, pH, dissolved oxygen, and conductivity readings from the structure itself.
- **Distributed underwater sensor network with edge processing** — lightweight local processing before data is sent up.
- **AI-Controlled Electrolysis Engine** — adjusts voltage, duration, and pulse timing of the current in real time based on incoming sensor data: boosting stimulation during heat-stress events, shifting to energy-saving mode when conditions are stable. This is a closed feedback loop, not a fixed setting.
- **AI-Driven Bioacoustics Monitoring** — hydrophones record the reef's ambient soundscape. A recovering reef is measurably louder and acoustically richer than a degraded one, so acoustic activity over time works as an independent, non-visual proxy for ecosystem recovery — separate confirmation from the water-chemistry numbers.
- **Renewable Energy Supply** — a floating buoy above the node houses solar panels and a wave-energy converter, generating low-voltage DC power on-site with a battery bank for storage. No grid connection or land power needed.
- **Expected impact** — 3–5x faster coral skeleton growth vs. unassisted recovery; ongoing restoration once deployed.
- **Feasibility** — Biorock is already scientifically validated technology; the systems are low-voltage, modular, and scalable — not speculative.

## Full System Flow (Buoy → Scaffold → Dashboard)

1. **Power generation (buoy)** — solar + wave energy generate DC power on-site, stored in an onboard battery for nighttime/low-wave periods.
2. **Power delivery** — a subsea cable carries current down to the underwater electro-scaffold, driving mineral accretion.
3. **Sensing layer** — biosensors + hydrophones on the scaffold continuously read water chemistry and reef sound, pre-processed at the edge.
4. **AI control loop** — the Electrolysis Engine reads sensor data and adjusts the current in real time (heat stress → boost; stable → conserve). Sensors inform the AI, the AI adjusts power back into the scaffold — a closed loop.
5. **Data transmission** — processed data travels from the node up to the buoy via a signal transmitter, then off to the cloud via cellular/satellite link.
6. **Cloud & app layer** — the backend stores telemetry and runs analysis, including acoustic pattern recognition (e.g. flagging new species presence).
7. **User-facing dashboard** — an adopter's Node Detail page shows live water-quality graphs, AI engine status, the bioacoustic waveform, and growth milestones. The Impact Trail visually maps their money to each hardware component in this chain.

## Core Pillars

1. **Adopt a Reef Node** — sponsor a specific, org-owned NeuroBiorock unit (not "the ocean" itself — this resolves the legal/ethical problem of claiming to sell ocean or coral).
2. **Reef Pulse Dashboard** — live-feel telemetry: water chemistry graphs, AI engine status messages, bioacoustic waveform.
3. **Impact Trail** — animated transparency visualization tracing a user's money to specific hardware: scaffold materials, sensor array, AI compute, renewable power unit.
4. **Tiered Micro-Actions** — Learn → Pledge → Volunteer → Adopt, removing the single high-friction "donate" button and giving casual visitors a low-effort way in.

**Adoption tiers** (mirrors real coral-adoption programs): Name a Sensor Pod (cheapest) → Adopt a Reef Node (full dashboard access) → Fund a Power Unit (solar/wave supply).

## Key Differentiators (USPs)

1. Live data, not a static certificate
2. Zero-friction entry, no app required
3. Radical funding transparency (Impact Trail)
4. Hardware-backed, not symbolic ownership
5. AI-adaptive restoration, not passive monitoring
6. Proven tech (Biorock), underused at scale
7. Emotional + rational hook in one experience
8. Gamified without the gimmick — progression tied to real tiered actions, not leaderboards

## Site Structure

1. **Home** — the scroll "dive" experience, live pulse ticker, reef map preview
2. **Adopt a Reef** — filterable grid/map of Reef Node cards
3. **Node Detail** — live dashboard + node story + adopt/volunteer CTA
4. **Get Involved** — the tiered action ladder
5. **Impact Trail** — the transparency visualization
6. **Learn** — ocean literacy explainers
7. **About/Team**

## The Frontend Experience

The home page is a scroll-driven "dive" — a frame-by-frame animation taking the visitor from the sunlit surface (buoy) down to the seabed (Biorock scaffold), mirroring the real system top to bottom. The animation alternates between **scrub zones** (motion tied directly to scroll) and **hold zones/checkpoints** (a short idle loop while a text card explains that part of the system — power generation, live data uplink, sensors, the AI engine, bioacoustics, final growth results) before dissolving into the real dashboard UI at the bottom.

## Tech Stack

React + Vite, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger (scroll scrubbing), Recharts (dashboard graphs), react-leaflet (node map, no API key needed), simulated telemetry via mock JSON + setInterval. Phase 2 roadmap: real ESP32 IoT nodes, embedded biosensors, live electrolysis engine, live hydrophone data.

## Brand

**Name:** Coral Circuit — "Circuit" nods to both the electrical current loop of the electro-scaffold and the ongoing feedback loop of the AI system; "Coral" keeps the ecological anchor. (An earlier name, "Reef Pulse," was dropped — it conflicts with an existing French startup, reef-pulse.com.)
