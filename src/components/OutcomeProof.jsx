import { motion } from 'framer-motion'
import FadeIn, { Stagger, StaggerItem, EASE_OUT } from './FadeIn.jsx'

const outcomes = [
  {
    title: 'Lower operating costs',
    body: 'Manual work and legacy tools carry a cost no one tracks. The system that removes the bottleneck takes that overhead off the people who were carrying it.',
  },
  {
    title: 'Capture missed revenue',
    body: 'Slow sites and manual intake lose buyers before they reach your team. A conversion-first website or automated intake system closes that gap.',
  },
  {
    title: 'Get your hours back',
    body: 'Every hour spent on manual admin, coordination, or tool-switching is an hour not spent growing the business. A purpose-built system gives those hours back.',
  },
]

const rule = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.8, ease: EASE_OUT } },
}

export default function OutcomeProof() {
  return (
    <section id="outcomes" className="outcomes">
      <div className="wrap">
        <FadeIn>
          <h2 className="section-title">
            What actually changes<br />
            <span className="brand-line">when the fix ships.</span>
          </h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <p className="section-sub outcomes-sub">
            Every build Solvance delivers is measured against three things: money saved, revenue added, and hours returned to the people doing the work.
          </p>
        </FadeIn>

        <Stagger className="outcome-cols">
          {outcomes.map((p) => (
            <div className="outcome-col" key={p.title}>
              <motion.span className="outcome-rule" variants={rule} aria-hidden="true" />
              <StaggerItem>
                <h3 className="outcome-title">{p.title}</h3>
                <p className="outcome-body">{p.body}</p>
              </StaggerItem>
            </div>
          ))}
        </Stagger>

        <FadeIn>
          <p className="outcome-close">
            <strong>You own everything we build.</strong>{' '}
            Code, documentation, and running systems are yours — built around how your team actually works, connected end to end. No lock-in, no handoff fee.
          </p>
        </FadeIn>
      </div>
    </section>
  )
}
