# Coral Circuit

Coral Circuit is an interactive frontend concept for transparent, technology-backed coral reef restoration. Visitors can explore how NeuroBiorock reef infrastructure works, inspect simulated node telemetry, follow sponsorship impact, and adopt a reef node or restoration tier.

This repository contains the complete frontend experience. It uses local mock data and browser-only interactions; there is no backend or payment integration.

## Highlights

- Scroll-driven ocean landing experience with preloaded frame animation.
- Live-style reef node dashboard with simulated telemetry, growth metrics, AI state, bioacoustics, and impact allocation.
- Adopt page with region/status filtering, working sort controls, sponsorship tiers, and an approximate node map.
- Node detail pages with milestones, recovery metrics, and sponsorship links.
- Impact Trail showing how sponsorship moves through restoration stages.
- Learn page explaining mineral accretion, adaptive control, and bioacoustics.
- Get Involved page with pledge and volunteer forms persisted in `localStorage`.
- Responsive layouts for desktop, tablet, and mobile screens.

## Tech stack

- React 19
- React Router 7
- Vite 8
- Plain CSS with shared design tokens and responsive styles
- Oxlint

## Requirements

- Node.js 18 or newer
- npm

## Getting started

From this directory:

```bash
npm install
npm run dev
```

Vite will print the local development URL, normally `http://localhost:5173`.

## Available scripts

```bash
npm run dev       # Start the Vite development server
npm run lint      # Run Oxlint
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build locally
```

Before handoff or deployment, run:

```bash
npm run lint
npm run build
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Scroll-driven Coral Circuit landing page |
| `/dashboard` | Live-style telemetry and impact dashboard |
| `/adopt` | Filter, sort, and browse reef nodes |
| `/node/:id` | Detail view for an individual reef node |
| `/impact-trail` | Sponsorship impact flow |
| `/get-involved` | Pledge and volunteer missions |
| `/learn` | Biorock and bioacoustics explainer |
| `/about` | Project mission and platform overview |

## Project structure

```text
src/
├── App.jsx                 # Landing page and scroll experience
├── main.jsx                # Router and application entry point
├── components/
│   ├── RoutedPage.jsx      # Shared routed-page shell
│   └── SiteHeader.jsx      # Shared navigation
├── data/
│   ├── reefNodes.js        # Reef node and sponsorship data
│   └── mockNodeData.js     # Dashboard telemetry and impact data
└── pages/
    ├── AdoptPage.jsx
    ├── Dashboard.jsx
    ├── NodeDetailPage.jsx
    ├── ImpactTrailPage.jsx
    ├── GetInvolvedPage.jsx
    ├── LearnPage.jsx
    └── AboutPage.jsx
public/frames/              # Landing-page animation frames
```

## Data and behavior notes

- Dashboard telemetry is intentionally simulated in the browser using mock data and small periodic fluctuations.
- Reef nodes, metrics, milestones, sponsorship tiers, and impact percentages are defined in `src/data/`.
- Pledge and volunteer completion state is stored locally under `coral_pledge` and `coral_volunteer`.
- Sponsorship buttons currently navigate through the frontend and do not process payments.
- The map is a dependency-free stylized visualization with approximate node positions.

## Deployment

Build the site with:

```bash
npm run build
```

Deploy the generated `dist/` directory to any static hosting provider. Because the app uses client-side routing, configure the host to serve `index.html` as the fallback for routes such as `/dashboard` and `/adopt`.

## Status

This is a polished frontend prototype intended for demos, product exploration, and visual validation. A production release would still need a backend, authentication, real telemetry ingestion, payment processing, CMS/content management, and production monitoring.
