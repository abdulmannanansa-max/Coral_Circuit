import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AdoptPage from './pages/AdoptPage.jsx'
import ImpactTrailPage from './pages/ImpactTrailPage.jsx'
import GetInvolvedPage from './pages/GetInvolvedPage.jsx'
import LearnPage from './pages/LearnPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NodeDetailPage from './pages/NodeDetailPage.jsx'
import RoutedPage from './components/RoutedPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/dashboard" element={<RoutedPage><Dashboard /></RoutedPage>} />
        <Route path="/adopt" element={<RoutedPage><AdoptPage /></RoutedPage>} />
        <Route path="/impact-trail" element={<RoutedPage><ImpactTrailPage /></RoutedPage>} />
        <Route path="/get-involved" element={<RoutedPage><GetInvolvedPage /></RoutedPage>} />
        <Route path="/learn" element={<RoutedPage><LearnPage /></RoutedPage>} />
        <Route path="/about" element={<RoutedPage><AboutPage /></RoutedPage>} />
        <Route path="/node/:id" element={<RoutedPage><NodeDetailPage /></RoutedPage>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
