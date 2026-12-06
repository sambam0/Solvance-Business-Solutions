import { motion } from 'framer-motion'
import FadeIn, { EASE_OUT } from './FadeIn.jsx'
import SpringCard from './SpringCard.jsx'

const bars = [
  { label: 'Old tools + manual work', meta: 'High drag', width: '92%', tone: 'muted' },
  { label: 'Owned custom build', meta: 'Fits the work', width: '48%', tone: 'brand' },
]

// The bars draw when the card is read, the owned build second.
const fill = {
  hidden: { scaleX: 0 },
  show: (i) => ({
    scaleX: 1,
    transition: { duration: 0.9, delay: 0.15 + i * 0.15, ease: EASE_OUT },
  }),
}

export default function WhyNow() {
  return (
    <section id="why-now" className="why-now">
      <div className="wrap why-now-layout">
        <div className="why-now-copy">
          <FadeIn>
            <h2 className="section-title">Custom systems.<br /><span className="muted-line">Newly practical.</span></h2>
          </FadeIn>
          <FadeIn delay={0.06}>
            <p className="why-now-p">
              Modern tools made websites, custom software, and AI systems faster to build than the old agency model. A small senior team now ships it, from a single workflow to the system the whole business runs on.
            </p>
            <p className="why-now-p">
              Most businesses haven&apos;t caught up. They pay for software that doesn&apos;t fit, then hire people to work around it. Some still run on spreadsheets.
            </p>
          </FadeIn>
        </div>

        <FadeIn delay={0.1}>
          <SpringCard className="surface why-now-card" hoverY={-3}>
            <span className="why-now-example mono">An example</span>
            <h3 className="why-now-card-title">Stuck ops.<br />Two paths.</h3>
            <p className="why-now-card-body">
              A growing team running on duct-taped tools and manual follow-up. Keep paying the tax — or own a system built around how they already work.
            </p>
            <motion.div
              className="why-bars"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.6 }}
            >
              {bars.map((bar, i) => (
                <div className="why-bar-row" key={bar.label}>
                  <div className="why-bar-label">
                    <span>{bar.label}</span>
                    <span className={`why-bar-meta mono ${bar.tone}`}>{bar.meta}</span>
                  </div>
                  <div className="why-bar-track">
                    <motion.div
                      className={`why-bar-fill why-bar-fill-${bar.tone}`}
                      style={{ width: bar.width }}
                      variants={fill}
                      custom={i}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
            <p className="why-now-note">
              Illustration of the argument — not a priced client result. Real quotes come after the free audit.
            </p>
          </SpringCard>
        </FadeIn>
      </div>
    </section>
  )
}
