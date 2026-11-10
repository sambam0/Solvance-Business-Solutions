import { useEffect } from 'react'
import { useSmoothScroll } from '../lib/scroll.js'
import Nav from './Nav.jsx'
import Footer from './Footer.jsx'
import FadeIn from './FadeIn.jsx'

export const LEGAL = {
  entity: 'Solvance LLC',
  address: '16192 Coastal Highway, Lewes, Delaware 19958',
  email: 'sam@solvance.net',
  site: 'solvance.net',
  effectiveDate: 'November 9, 2026',
  governingLaw: 'the Commonwealth of Massachusetts',
}

export function LegalSection({ number, title, children }) {
  return (
    <FadeIn>
      <div className="privacy-section">
        <h2>{number}. {title}</h2>
        {children}
      </div>
    </FadeIn>
  )
}

export default function LegalPage({ title, intro, children }) {
  useEffect(() => {
    document.title = `${title} — Solvance`
    return () => { document.title = 'Solvance — Find the bottleneck. Build the fix.' }
  }, [title])

  useSmoothScroll()

  return (
    <>
      <Nav />
      <main className="privacy-page">
        <div className="wrap">
          <FadeIn>
            <span className="eyebrow"><span className="dot" /> {LEGAL.entity}</span>
            <h1 className="section-title" style={{ marginTop: 14 }}>{title}</h1>
            <p className="section-sub" style={{ marginTop: 10 }}>
              {LEGAL.entity}. Effective Date: {LEGAL.effectiveDate}
            </p>
            {intro && <p className="section-sub" style={{ marginTop: 18, maxWidth: '62ch' }}>{intro}</p>}
          </FadeIn>

          <div className="privacy-body">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
