import FadeIn, { Stagger, StaggerItem } from './FadeIn.jsx'
import SpringCard from './SpringCard.jsx'

const RING = 'M48 48m-35.5 0a35.5 35.5 0 1 1 71 0a35.5 35.5 0 1 1-71 0'

function Seal({ id, label, ring, children, word, wordSize = 12 }) {
  return (
    <svg viewBox="0 0 96 96" role="img" aria-label={label} className="security-seal">
      <defs>
        <path id={`seal-${id}`} d={RING} />
      </defs>
      <circle className="seal-disc" cx="48" cy="48" r="46" />
      <circle className="seal-inner" cx="48" cy="48" r="27" />
      <text className="seal-ring">
        <textPath href={`#seal-${id}`} textLength="218" lengthAdjust="spacing">{ring}</textPath>
      </text>
      <g className="seal-mark">{children}</g>
      <text className="seal-word" x="48" y="62" textAnchor="middle" fontSize={wordSize}>{word}</text>
    </svg>
  )
}

const items = [
  {
    id: 'hipaa',
    title: 'HIPAA-aware builds',
    body: 'We design each build for the rules clinics and health businesses work under.',
    ring: 'HEALTH DATA · PRIVACY · SECURITY · ',
    word: 'HIPAA',
    mark: (
      <>
        <path d="M48 28.5l9 3.4v6.4c0 5.6-3.8 9.8-9 11.6-5.2-1.8-9-6-9-11.6v-6.4z" stroke="none" />
        <path className="seal-cross" d="M46.4 34.2h3.2v2.9h2.9v3.2h-2.9v2.9h-3.2v-2.9h-2.9v-3.2h2.9z" stroke="none" />
      </>
    ),
  },
  {
    id: 'soc2',
    title: 'SOC 2-style guardrails',
    body: 'Clear limits on who can see what, and a record of who changed what.',
    ring: 'SECURITY · AVAILABILITY · CONFIDENTIALITY · ',
    word: 'SOC 2',
    wordSize: 13,
    mark: (
      <>
        <rect x="41.5" y="34" width="13" height="10.5" rx="2.2" stroke="none" />
        <path d="M44.2 34v-2.6a3.8 3.8 0 0 1 7.6 0V34" fill="none" strokeWidth="2.1" />
      </>
    ),
  },
  {
    id: 'pentest',
    title: 'Penetration tested',
    body: 'We try to break into every build before it goes live, so we find the gaps first.',
    ring: 'PENETRATION TESTED · EVERY BUILD · ',
    word: 'PEN TEST',
    wordSize: 7.6,
    mark: (
      <g fill="none" strokeWidth="2" strokeLinecap="round">
        <circle cx="48" cy="42" r="10" />
        <circle cx="48" cy="42" r="4" />
        <path d="M48 28.5v6M48 49.5v6M34.5 42h6M55.5 42h6" />
      </g>
    ),
  },
]

export default function SecurityOwnership() {
  return (
    <section id="security" className="security-section">
      <div className="wrap">
        <div className="security-band">
          <FadeIn>
            <p className="security-eyebrow">Security comes first</p>
            <h2 className="section-title security-heading">
              Your data.<br />
              <span className="brand-line">Protected.</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.06}>
            <p className="security-lede">
              We often build for clinics and other businesses that hold sensitive data. We know which guardrails to build in, and we keep you compliant from day one.
            </p>
          </FadeIn>

          <Stagger className="security-grid">
            {items.map((item) => (
              <StaggerItem className="security-item" key={item.id}>
                <SpringCard className="surface security-card" hoverY={-3}>
                  <Seal id={item.id} label={`${item.title} seal`} ring={item.ring} word={item.word} wordSize={item.wordSize}>
                    {item.mark}
                  </Seal>
                  <h3 className="security-card-title">{item.title}</h3>
                  <p className="security-card-body">{item.body}</p>
                </SpringCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  )
}
