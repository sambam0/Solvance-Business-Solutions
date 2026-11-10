import FadeIn from './FadeIn.jsx'
import SpringCard from './SpringCard.jsx'

const principles = [
  {
    num: '01',
    title: 'You own it',
    body: 'Code, designs, prompts, infrastructure, and documentation. No recurring licensing fees. No vendor lock-in.',
  },
  {
    num: '02',
    title: 'Built around the work',
    body: 'Designed for how the team already operates — so they actually use it, instead of another unused login.',
  },
  {
    num: '03',
    title: 'One connected operation',
    body: 'Site, software, and AI in one system — instead of spreadsheets and tools that do not talk to each other.',
  },
]

export default function OperatingPrinciples() {
  return (
    <section id="principles" style={{ background: 'var(--bg-2)', position: 'relative' }}>
      <div className="wrap">
        <FadeIn>
          <h2 className="section-title">How we ship.</h2>
        </FadeIn>
        <FadeIn delay={0.08}>
          <p className="section-sub">
            Three principles every engagement runs on — whether the build is a website,
            custom software, an AI system, or training.
          </p>
        </FadeIn>

        <div className="principles-grid">
          {principles.map((p, i) => (
            <FadeIn key={p.num} delay={0.1 + i * 0.06}>
              <SpringCard className="principle-card card" hoverY={-3}>
                <span className="principle-num">{p.num}</span>
                <h3 className="principle-title">{p.title}</h3>
                <p className="principle-body">{p.body}</p>
              </SpringCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
