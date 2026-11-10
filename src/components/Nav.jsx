import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { goToSection, navigate, scrollToTop } from '../lib/scroll.js'

const links = [
  { href: '#work', label: 'Our work' },
  { href: '#why-now', label: 'Why now' },
  { href: '#security', label: 'Security' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const [path, setPath] = useState(window.location.pathname)

  // Scroll-spy: watch every section so the pill clears when the visitor is
  // somewhere the nav doesn't link to (team, FAQ, audit).
  useEffect(() => {
    const sections = [...document.querySelectorAll('main section[id]')]
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const href = '#' + entry.target.id
          setActive(links.some((l) => l.href === href) ? href : null)
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )

    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [path])

  useEffect(() => {
    const onNav = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onNav)
    window.addEventListener('locationchange', onNav)
    return () => {
      window.removeEventListener('popstate', onNav)
      window.removeEventListener('locationchange', onNav)
    }
  }, [])

  // The open menu closes on Escape, on a tap outside it, and when the
  // viewport grows past the breakpoint where the hamburger exists.
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e) => { if (e.key === 'Escape') close() }
    const onPointer = (e) => {
      if (!e.target.closest('nav.top, .mobile-nav')) close()
    }
    const wide = window.matchMedia('(min-width: 901px)')
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    wide.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
      wide.removeEventListener('change', close)
    }
  }, [open])

  const go = useCallback((id) => {
    goToSection(id)
    setOpen(false)
  }, [])

  const handleBrand = useCallback(() => {
    if (window.location.pathname !== '/') navigate('/')
    else scrollToTop()
    setOpen(false)
  }, [])

  return (
    <>
      <nav className="top" aria-label="Main">
        <div className="wrap row">
          <button
            className="brand nav-home-btn"
            onClick={handleBrand}
            aria-label="Solvance home"
          >
            <span className="mk" />
            Solvance
          </button>

          <div className="nav-links">
            {links.map((l) => {
              const isActive = active === l.href && path === '/'
              return (
                <button
                  key={l.href}
                  onClick={() => go(l.href.slice(1))}
                  className={isActive ? 'active' : ''}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="nav-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="nav-label">{l.label}</span>
                </button>
              )
            })}
          </div>

          <div className="nav-cta">
            <button className="btn brand" onClick={() => go('audit')}>
              Book a free audit <span className="arrow">→</span>
            </button>
            <button
              className={`hamburger${open ? ' open' : ''}`}
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              aria-controls="mobile-nav"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            className="mobile-nav"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] } }}
          >
            {links.map((l) => (
              <button key={l.href} className="mobile-link" onClick={() => go(l.href.slice(1))}>
                {l.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
