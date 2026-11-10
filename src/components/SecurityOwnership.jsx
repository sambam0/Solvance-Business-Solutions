import FadeIn, { Stagger, StaggerItem } from './FadeIn.jsx'
import SpringCard from './SpringCard.jsx'

const items = [
  {
    title: 'You own everything',
    body: 'Code, prompts, infrastructure, and documentation. After support ends, the system is yours to run.',
  },
  {
    title: 'Private by default',
    body: 'Scoped access, encrypted transport where needed, and your choice of local or cloud deployment.',
  },
  {
    title: 'NDA before detail',
    body: 'We sign NDAs before detailed conversations. Your data stays out of our systems unless you choose otherwise.',
  },
]

export default function SecurityOwnership() {
  return (
    <section id="security" className="security-section">
      <div className="wrap">
        <div className="security-band">
          <FadeIn>
            <h2 className="section-title security-heading">
              Your data.<br />
              <span className="brand-line">Protected.</span>
            </h2>
          </FadeIn>
          <FadeIn delay={0.06}>
            <p className="security-lede">
              Ownership and security are part of the build — not an afterthought sold later. We know which guardrails to put in from day one.
            </p>
          </FadeIn>

          <Stagger className="security-grid">
            {items.map((item) => (
              <StaggerItem className="security-item" key={item.title}>
                <SpringCard className="surface security-card" hoverY={-3}>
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
