import { motion } from 'framer-motion'
import { LEGAL } from './LegalPage.jsx'
import { goToSection, navigate } from '../lib/scroll.js'

// Plain clicks route in-app; modified clicks (new tab, etc.) stay native.
const spaLink = (href) => (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  navigate(href)
}

const LinkedInIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)

const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
  </svg>
)

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
  </svg>
)

const siteLinks = [
  { href: '#work', label: 'Work' },
  { href: '#why-now', label: 'Why Now' },
  { href: '#security', label: 'Security' },
]

const legalLinks = [
  { href: '/terms-of-service', label: 'Terms of Service' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/refund-policy', label: 'Refund Policy' },
  { href: '/cancellation-policy', label: 'Cancellation Policy' },
]

const socials = [
  { href: 'https://linkedin.com/company/solvance', label: 'LinkedIn', Icon: LinkedInIcon },
  { href: 'https://github.com/sambam0', label: 'GitHub', Icon: GitHubIcon },
  { href: 'https://x.com/solvance', label: 'X', Icon: XIcon },
]

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-inner">
          <div className="footer-brand">
            <button className="brand nav-home-btn" onClick={() => navigate('/')}>
              <span className="mk" />
              Solvance
            </button>
            <p className="footer-tagline">
              Find the bottleneck. Build the fix.<br />
              {LEGAL.entity}<br />
              {LEGAL.address}
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer navigation">
            {siteLinks.map(l => (
              <button key={l.href} className="footer-nav-btn" onClick={() => goToSection(l.href.slice(1))}>
                {l.label}
              </button>
            ))}
            <a className="footer-nav-btn" href="https://portal.solvance.net">
              Client login
            </a>
          </nav>

          <nav className="footer-nav" aria-label="Legal">
            {legalLinks.map(l => (
              <a key={l.href} href={l.href} className="footer-nav-btn" onClick={spaLink(l.href)}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="footer-social">
            {socials.map(({ href, label, Icon }) => (
              <motion.a
                key={label}
                href={href}
                aria-label={label}
                className="social-link"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <Icon />
              </motion.a>
            ))}
          </div>
        </div>

        <div className="footer-base">
          <span>© 2026 {LEGAL.entity}. All rights reserved.</span>
          <span>Legal pages updated {LEGAL.effectiveDate}</span>
        </div>
      </div>
    </footer>
  )
}
