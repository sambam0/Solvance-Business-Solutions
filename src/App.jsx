import { useScroll, motion } from 'framer-motion'
import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import AuditCTA from './components/AuditCTA.jsx'
import Footer from './components/Footer.jsx'
import FadeIn, { Stagger, StaggerItem } from './components/FadeIn.jsx'
import SpringCard from './components/SpringCard.jsx'
import BottleneckBuildDemo from './components/BottleneckBuildDemo.jsx'
import WorkStack from './components/WorkStack.jsx'
import WhyNow from './components/WhyNow.jsx'
import OutcomeProof from './components/OutcomeProof.jsx'
import SecurityOwnership from './components/SecurityOwnership.jsx'
import FAQ from './components/FAQ.jsx'
import { scrollToId, useSmoothScroll } from './lib/scroll.js'

const team = [
  {
    name: 'Sam',
    role: 'CEO / CTO',
    initials: 'S',
    desc: 'Builds the systems. Writes the code. Stays through deployment and support. If it ships, Sam built it.',
    social: { github: 'https://github.com/sambam0', linkedin: 'https://www.linkedin.com/in/samuel-antoncich-785647358/' },
  },
  {
    name: 'Joe',
    role: 'Head of Sales',
    initials: 'J',
    desc: 'Your first call. Turns what you need into a concrete build plan and keeps the timeline honest.',
    social: { linkedin: 'https://www.linkedin.com/in/joseph-fasullo-a8112a368/' },
  },
]

const faqs = [
  {
    q: 'Do you only do AI?',
    a: 'No. We identify what\'s costing the business money and hours, then build the system that fixes it and increases revenue. Website, software, AI, or training. AI is one of the measures.',
  },
  {
    q: "I'm not sure what I need — is that okay?",
    a: "That's the default starting point. The free audit is built for owners who know something is stuck but don't know whether the answer is a site, software, AI, or training.",
  },
  {
    q: 'How long does a typical engagement take?',
    a: 'The Second Brain Setup is a half-day session. AI systems typically go live in about 3 weeks. Websites and custom software are scoped per build. Every engagement starts with a free audit.',
  },
  {
    q: "What do we actually own when it's done?",
    a: 'Everything — code, designs, prompts, infrastructure, and documentation. No recurring licensing fees, no vendor lock-in. After the support window, the system is fully yours.',
  },
  {
    q: 'What does a build cost?',
    a: "Every build is scoped before it's priced. All pricing comes in a written fixed-price quote after the free audit — no hourly billing, no surprises.",
  },
]

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
)

const GitHubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
)

export default function App() {
  const { scrollYProgress } = useScroll()

  useSmoothScroll()

  useEffect(() => {
    document.title = 'Solvance — Find the Bottleneck. Build the Fix.'

    // Pinned sections measure the page; re-measure once webfonts settle.
    let cancelled = false
    document.fonts?.ready.then(() => { if (!cancelled) ScrollTrigger.refresh() })

    // Arriving from another page with a section to land on (nav, footer, legacy routes).
    // The target is cleared only once the scroll starts, so an effect re-run
    // (StrictMode) before the timer fires still finds it.
    const target = sessionStorage.getItem('scrollTarget')
    let timer
    if (target) {
      timer = setTimeout(() => {
        sessionStorage.removeItem('scrollTarget')
        scrollToId(target)
      }, 150)
    }
    return () => { cancelled = true; clearTimeout(timer) }
  }, [])

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />
      <Nav />

      <main>
        <Hero />
        <BottleneckBuildDemo />
        <WorkStack />
        <WhyNow />
        <OutcomeProof />
        <SecurityOwnership />

        <section id="team" className="team-section">
          <div className="wrap">
            <FadeIn>
              <h2 className="section-title">Who you&apos;ll work with.</h2>
            </FadeIn>
            <FadeIn delay={0.06}>
              <p className="section-sub">
                A two-person shop by design. You work with the people who diagnose and build — no account managers, no handoffs.
              </p>
            </FadeIn>

            <Stagger className="team-grid">
              {team.map((m) => (
                <StaggerItem className="team-item" key={m.name}>
                  <SpringCard className="surface member" hoverY={-3}>
                    <div className="member-av" aria-hidden="true">{m.initials}</div>
                    <div className="member-info">
                      <h3 className="member-name">{m.name}</h3>
                      <p className="member-role mono">{m.role}</p>
                      <p className="member-desc">{m.desc}</p>
                      <div className="member-links">
                        {m.social.linkedin && (
                          <a href={m.social.linkedin} target="_blank" rel="noopener noreferrer" className="social-link" aria-label={`${m.name} on LinkedIn`}>
                            <LinkedInIcon />
                          </a>
                        )}
                        {m.social.github && (
                          <a href={m.social.github} target="_blank" rel="noopener noreferrer" className="social-link" aria-label={`${m.name} on GitHub`}>
                            <GitHubIcon />
                          </a>
                        )}
                      </div>
                    </div>
                  </SpringCard>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <FAQ faqs={faqs} />
        <AuditCTA />
      </main>

      <Footer />
    </>
  )
}
