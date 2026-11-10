import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './index.css'
import App from './App.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy.jsx'
import TermsOfService from './pages/TermsOfService.jsx'
import RefundPolicy from './pages/RefundPolicy.jsx'
import CancellationPolicy from './pages/CancellationPolicy.jsx'

function Router() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onNav = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onNav)
    window.addEventListener('locationchange', onNav)
    return () => {
      window.removeEventListener('popstate', onNav)
      window.removeEventListener('locationchange', onNav)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  // Legacy routes — home, scroll to work for former "other / custom builds"
  if (['/other', '/custom-builds'].includes(path)) {
    sessionStorage.setItem('scrollTarget', 'work')
    history.replaceState({}, '', '/')
    return <App />
  }

  // Ads/SEO and old dedicated AI pages stay redirected home
  if (['/websites-seo', '/ads-marketing', '/ai-agents', '/ai-training'].includes(path)) {
    history.replaceState({}, '', '/')
    return <App />
  }

  if (path === '/privacy' || path === '/privacy-policy') return <PrivacyPolicy />
  if (path === '/terms' || path === '/terms-of-service') return <TermsOfService />
  if (path === '/refund-policy') return <RefundPolicy />
  if (path === '/cancellation-policy') return <CancellationPolicy />
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Honors prefers-reduced-motion across every Framer Motion animation. */}
    <MotionConfig reducedMotion="user">
      <Router />
    </MotionConfig>
  </StrictMode>
)
