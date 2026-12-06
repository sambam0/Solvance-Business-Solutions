import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import FadeIn, { EASE_OUT } from './FadeIn.jsx'
import { LEGAL } from './LegalPage.jsx'

const STEPS = ['Where can we reach you?', 'What is stuck?', 'What do you run today?']

const promises = [
  'No commitment. The call is free.',
  'A written, fixed-price quote after the audit.',
  'You own everything we build.',
]

function validate(fields) {
  const errs = {}
  if (!fields.name.trim()) errs.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errs.email = 'Please enter a valid email.'
  return errs
}

/**
 * There is no form backend yet, so the request is handed to the visitor's
 * email app as a pre-filled message. Swap this for a POST when an endpoint exists.
 */
function buildMailto(fields) {
  const contact = [`Name: ${fields.name.trim()}`, `Email: ${fields.email.trim()}`]
  if (fields.phone.trim()) contact.push(`Phone: ${fields.phone.trim()}`)
  if (fields.url.trim()) contact.push(`Website: ${fields.url.trim()}`)

  const lines = [
    ...contact,
    '',
    'What is stuck:',
    fields.bottleneck.trim() || '(not answered)',
    '',
    'What we run today:',
    fields.tools.trim() || '(not answered)',
  ]

  const subject = `Free audit request — ${fields.name.trim()}`
  return `mailto:${LEGAL.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
}

const stepMotion = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.25, ease: EASE_OUT } },
  exit: { opacity: 0, x: -12, transition: { duration: 0.15, ease: EASE_OUT } },
}

export default function AuditCTA() {
  const [step, setStep] = useState(0)
  const [fields, setFields] = useState({
    name: '',
    email: '',
    phone: '',
    url: '',
    bottleneck: '',
    tools: '',
  })
  const [errors, setErrors] = useState({})
  const [mailto, setMailto] = useState('')
  // Only move focus into a step the visitor navigated to — never on page load.
  const moved = useRef(false)

  const set = (k) => (e) => {
    setFields((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const goTo = (next) => {
    moved.current = true
    setStep(next)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(fields)
    if (Object.keys(errs).length) {
      setErrors(errs)
      if (step !== 0) goTo(0)
      else document.getElementById(errs.name ? 'aname' : 'aemail')?.focus()
      return
    }
    if (step < STEPS.length - 1) {
      goTo(step + 1)
      return
    }
    const href = buildMailto(fields)
    setMailto(href)
    window.open(href, '_self')
  }

  const sent = Boolean(mailto)

  return (
    <section className="audit" id="audit">
      <div className="wrap audit-layout">
        <div className="audit-copy">
          <FadeIn>
            <h2 className="section-title audit-title">Let&apos;s find what&apos;s worth building.</h2>
          </FadeIn>
          <FadeIn delay={0.06}>
            <p className="audit-lede">
              We&apos;ll find what&apos;s costing you money and hours, then tell you what we&apos;d build to fix it and increase revenue.
            </p>
            <ul className="audit-promises">
              {promises.map((p) => (
                <li key={p}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>

        <FadeIn delay={0.1}>
          <div className="surface audit-form-card" id="audit-form">
            {sent ? (
              <div className="audit-sent" role="status">
                <h3 className="audit-form-title">One step left: send the email.</h3>
                <p>
                  Your answers are in a draft addressed to {LEGAL.email}. Send it and we&apos;ll reply within one business day to schedule the audit.
                </p>
                <div className="audit-form-actions">
                  <button type="button" className="btn ghost" onClick={() => setMailto('')}>
                    Edit answers
                  </button>
                  <a className="btn brand" href={mailto}>
                    Open the draft again <span className="arrow">→</span>
                  </a>
                </div>
                <p className="audit-sent-note">
                  No draft opened? Write to <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> directly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="audit-form-head">
                  <h3 className="audit-form-title">
                    <span className="audit-form-num mono">{`0${step + 1}`}</span>
                    {STEPS[step]}
                  </h3>
                  <div className="audit-step-dots" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
                    {STEPS.map((s, i) => (
                      <span key={s} className={`audit-step-dot${step === i ? ' active' : ''}`} />
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {step === 0 && (
                    <motion.div key="step0" className="form-grid" {...stepMotion}>
                      <div className="field">
                        <label htmlFor="aname">Name</label>
                        <input
                          id="aname"
                          type="text"
                          autoComplete="name"
                          autoFocus={moved.current}
                          value={fields.name}
                          onChange={set('name')}
                          className={errors.name ? 'error' : ''}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'aname-err' : undefined}
                        />
                        {errors.name && <span className="field-err" id="aname-err" role="alert">{errors.name}</span>}
                      </div>
                      <div className="field">
                        <label htmlFor="aemail">Email</label>
                        <input
                          id="aemail"
                          type="email"
                          autoComplete="email"
                          value={fields.email}
                          onChange={set('email')}
                          className={errors.email ? 'error' : ''}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'aemail-err' : undefined}
                        />
                        {errors.email && <span className="field-err" id="aemail-err" role="alert">{errors.email}</span>}
                      </div>
                      <div className="field">
                        <label htmlFor="aphone">Phone <span className="field-optional">(optional)</span></label>
                        <input id="aphone" type="tel" autoComplete="tel" value={fields.phone} onChange={set('phone')} />
                      </div>
                      <div className="field">
                        <label htmlFor="aurl">Website <span className="field-optional">(optional)</span></label>
                        <input id="aurl" type="text" inputMode="url" autoComplete="url" value={fields.url} onChange={set('url')} placeholder="yourbusiness.com" />
                      </div>
                    </motion.div>
                  )}

                  {step === 1 && (
                    <motion.div key="step1" className="form-grid" {...stepMotion}>
                      <div className="field full">
                        <label htmlFor="abottle">What is actually stuck?</label>
                        <textarea
                          id="abottle"
                          autoFocus
                          value={fields.bottleneck}
                          onChange={set('bottleneck')}
                          placeholder="Leads, ops, site conversion, manual work, team tools…"
                          rows={4}
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div key="step2" className="form-grid" {...stepMotion}>
                      <div className="field full">
                        <label htmlFor="atools">What tools and processes do you run today?</label>
                        <textarea
                          id="atools"
                          autoFocus
                          value={fields.tools}
                          onChange={set('tools')}
                          placeholder="Spreadsheets, CRM, site builder, inboxes, contractors…"
                          rows={4}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="audit-form-actions">
                  {step > 0 && (
                    <button type="button" className="btn ghost" onClick={() => goTo(step - 1)}>
                      Back
                    </button>
                  )}
                  <button type="submit" className="btn brand">
                    {step < STEPS.length - 1 ? 'Continue' : 'Request free audit'} <span className="arrow">→</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
