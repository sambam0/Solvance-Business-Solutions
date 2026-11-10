import { useEffect, useRef, useState } from 'react'
import FadeIn, { Stagger, StaggerItem } from './FadeIn.jsx'
import SpringCard from './SpringCard.jsx'
import { clientProof, alsoBuiltFor } from '../data/clientProof.js'

const pad = (n) => String(n).padStart(2, '0')

export default function WorkStack() {
  const [index, setIndex] = useState(0)
  const trackRef = useRef(null)
  const isDemo = clientProof.every((p) => p.demo)

  // On narrow screens the list is a swipeable track; keep the dots in sync.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const items = [...track.children]
        const origin = track.getBoundingClientRect().left
        let nearest = 0
        let best = Infinity
        items.forEach((item, i) => {
          const d = Math.abs(item.getBoundingClientRect().left - origin)
          if (d < best) { best = d; nearest = i }
        })
        setIndex(nearest)
      })
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', onScroll)
    }
  }, [])

  const goTo = (i) => {
    const track = trackRef.current
    const item = track?.children[i]
    if (!item) return
    track.scrollTo({ left: item.offsetLeft - track.children[0].offsetLeft, behavior: 'smooth' })
  }

  return (
    <section id="work" className="work-section">
      <div className="wrap">
        <FadeIn>
          <h2 className="section-title work-heading">
            {isDemo
              ? <>Systems we build for<br />stuck businesses.</>
              : <>Companies run on<br />systems we built.</>}
          </h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <p className="section-sub work-sub">
            {isDemo
              ? 'Client builds stay private until the client approves a case study. Until then, these are demos of the build patterns we ship.'
              : 'Most keep their systems private. These let us show what an owned build looks like in practice.'}
          </p>
        </FadeIn>

        <Stagger as="ul" className="proof-list" ref={trackRef}>
          {clientProof.map((project, i) => (
            <StaggerItem as="li" className="proof-item" key={`${project.name}-${i}`}>
              <SpringCard className={`surface proof-panel proof-${project.theme || 'elevated'}`} hoverY={-3}>
                <div className="proof-left">
                  <p className="proof-meta">
                    <span className="proof-index mono">{pad(i + 1)} / {pad(clientProof.length)}</span>
                    {project.demo && <span className="proof-demo-tag mono">Demo</span>}
                  </p>
                  <p className="proof-industry">{project.industry}</p>
                  <h3 className="proof-name">{project.name}</h3>
                  {project.contact && <p className="proof-contact">{project.contact}</p>}
                  {project.url && (
                    <a className="proof-link" href={project.url} target="_blank" rel="noopener noreferrer">
                      Visit website <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
                <div className="proof-right">
                  {project.summary && <p className="proof-summary">{project.summary}</p>}
                  <p className="proof-built-label mono">{project.demo ? 'What gets built' : 'What we built'}</p>
                  <ul className="proof-built">
                    {project.built.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  {project.outcome && <p className="proof-outcome">{project.outcome}</p>}
                </div>
              </SpringCard>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="proof-dots" role="group" aria-label="Choose a panel">
          {clientProof.map((project, i) => (
            <button
              key={`${project.name}-dot-${i}`}
              type="button"
              aria-current={index === i ? 'true' : undefined}
              aria-label={`Show panel ${i + 1} of ${clientProof.length}: ${project.name}`}
              className={`proof-dot${index === i ? ' active' : ''}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>

        {alsoBuiltFor.length > 0 && (
          <div className="also-built">
            <h3 className="also-built-title">Also built for</h3>
            <ul className="also-built-list">
              {alsoBuiltFor.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
