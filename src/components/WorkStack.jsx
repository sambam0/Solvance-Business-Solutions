import { useEffect, useRef } from 'react'
import FadeIn from './FadeIn.jsx'
import { mountScrollStack } from '../lib/scroll-stack.js'
import './WorkStack.css'
import SpringCard from './SpringCard.jsx'
import { clientProof, alsoBuiltFor } from '../data/clientProof.js'

const pad = (n) => String(n).padStart(2, '0')

export default function WorkStack() {
  const trackRef = useRef(null)
  const isDemo = clientProof.every((p) => p.demo)

  useEffect(() => {
    if (trackRef.current) return mountScrollStack(trackRef.current, 'nav.top')
  }, [])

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

        <ol className="proof-list scroll-work-stack" ref={trackRef} aria-label="Build demonstrations">
          {clientProof.map((project, i) => (
            <li className="proof-item" data-stack-item key={`${project.name}-${i}`} style={{ zIndex: i + 1 }}>
              <div className="proof-motion" data-stack-motion>
              <SpringCard className={`surface proof-panel proof-${project.theme || 'elevated'}`} hoverY={-3}>
                <div className="proof-content" data-stack-content>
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
                </div>
                <div className="proof-shade" data-stack-shade aria-hidden="true" />
              </SpringCard>
              </div>
            </li>
          ))}
        </ol>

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
