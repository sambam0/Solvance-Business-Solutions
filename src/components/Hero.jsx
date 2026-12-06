import { Fragment } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { EASE_OUT } from './FadeIn.jsx'
import { scrollToId } from '../lib/scroll.js'

const rise = (delay) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE_OUT },
})

const headline = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
}

const word = {
  hidden: { opacity: 0, y: '0.25em', filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE_OUT } },
}

const LINES = [
  ['We', 'find', 'the', 'bottleneck,'],
  ['then', 'we', 'build', 'the', 'systems'],
  ['to', 'help', 'businesses'],
]

const spring = { stiffness: 150, damping: 24, mass: 0.6 }

export default function Hero() {
  // The cursor is a light source: it lifts the blueprint grid out of the dark.
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const lit = useMotionValue(0)
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)
  const glow = useSpring(lit, { stiffness: 120, damping: 22 })
  const mask = useMotionTemplate`radial-gradient(300px circle at ${sx}px ${sy}px, black, transparent)`

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (lit.get() === 0) {
      // First contact: place the light under the cursor instead of flying it in.
      sx.jump(px)
      sy.jump(py)
    }
    x.set(px)
    y.set(py)
    lit.set(1)
  }

  return (
    <section
      className="hero hero-centered"
      id="hero"
      onPointerMove={onPointerMove}
      onPointerLeave={() => lit.set(0)}
    >
      <div className="hero-grid" aria-hidden="true">
        <div className="hero-grid-lines" />
        <motion.div className="hero-spot" style={{ opacity: glow, WebkitMaskImage: mask, maskImage: mask }}>
          <div className="hero-grid-lines hero-grid-lines-lit" />
        </motion.div>
      </div>

      <div className="wrap hero-center">
        <motion.span className="section-pill hero-pill" {...rise(0)}>
          <span className="dot" /> Find the bottleneck. Build the fix.
        </motion.span>

        <motion.h1
          variants={headline}
          initial="hidden"
          animate="show"
          aria-label="We find the bottleneck, then we build the systems to help businesses increase revenue."
        >
          {LINES.map((line, i) => (
            <span className="hero-line" key={i} aria-hidden="true">
              {line.map((w, j) => (
                <Fragment key={j}>
                  <motion.span className="hero-word" variants={word}>{w}</motion.span>{' '}
                </Fragment>
              ))}
              {i === LINES.length - 1 && (
                <motion.span className="hero-word grad" variants={word}>increase revenue.</motion.span>
              )}
            </span>
          ))}
        </motion.h1>

        <motion.p className="lede hero-lede" {...rise(0.55)}>
          We identify what&apos;s costing the business money and hours, then build the system that fixes it and increases revenue. Website, software, AI, or training. From a single workflow to the system the whole business runs on.
        </motion.p>

        <motion.div className="ctas hero-ctas" {...rise(0.65)}>
          <a
            href="#audit"
            className="btn brand btn-lg"
            onClick={(e) => { e.preventDefault(); scrollToId('audit') }}
          >
            Book a free audit <span className="arrow">→</span>
          </a>
        </motion.div>
        <motion.p className="hero-reassure" {...rise(0.72)}>
          No commitment. The call is free.
        </motion.p>
      </div>
    </section>
  )
}
