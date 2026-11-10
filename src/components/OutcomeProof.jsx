import { motion } from 'framer-motion'
import FadeIn, { Stagger, StaggerItem, EASE_OUT } from './FadeIn.jsx'

const principles = [
  {
    title: 'You own it',
    body: 'The software belongs to your business. No recurring lock-in. It adds to what the business is worth.',
  },
  {
    title: 'Built around the work',
    body: 'We build around how your team already operates, so they actually use it.',
  },
  {
    title: 'One connected operation',
    body: 'Site, software, and automation in one place — instead of spreadsheets and logins that do not talk.',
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
            Your best people get<br />
            <span className="brand-line">their time back.</span>
          </h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <p className="section-sub outcomes-sub">
            First we take the repetitive work off their plate. Then we give them systems — and teach them to run them.
          </p>
        </FadeIn>

        <Stagger className="outcome-cols">
          {principles.map((p) => (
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
            <strong>One build, accountable end to end.</strong>{' '}
            Diagnosis, build, and handoff from the same people. Websites, software, AI, or training — whichever removes the bottleneck.
          </p>
        </FadeIn>
      </div>
    </section>
  )
}
