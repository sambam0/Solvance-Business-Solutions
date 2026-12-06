import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STATES = [
  {
    label: '01 · Work stacks up',
    title: 'Every department bleeds time',
    body: 'Sales chases leads in one tool, delivery tracks jobs in another, finance chases payments manually. Every function leaks money, time, or both.',
  },
  {
    label: '02 · Find the pressure',
    title: 'Map where the business stalls',
    body: 'We trace the flow across every function — where work piles up, revenue slips, and hours burn on tasks a system would handle. That\'s the bottleneck.',
  },
  {
    label: '03 · Route the build',
    title: 'Build only what unblocks it',
    body: 'Website, software, AI, or training. Whichever removes the bottleneck and increases revenue, from a single workflow to the system the whole business runs on.',
  },
  {
    label: '04 · Owned operation',
    title: 'One connected business',
    body: 'Every function flows. The team stops patching gaps and starts doing the actual work. You own the code, docs, and system — no lock-in, no handoff fee.',
  },
]

// Floating nav: 16px offset + 60px tall, plus breathing room.
const NAV_CLEARANCE = 88

/* Diagram geometry, in viewBox units */
const VIEW_W = 480
const VIEW_H = 320
const ROW_Y = 96
const NODE_W = 80
const NODE_H = 36

// Company-scale functions. `dy` / `rot` are the scattered offsets.
const STAGES = [
  { label: 'Marketing', x: 56, dy: -20, rot: -4 },
  { label: 'Sales', x: 148, dy: 14, rot: 3 },
  { label: 'Delivery', x: 240, dy: -8, rot: -2 },
  { label: 'Finance', x: 332, dy: 24, rot: 4 },
  { label: 'Service', x: 424, dy: -14, rot: -3 },
]
const STUCK = 2
// Until the measures appear, the operation sits centered in the frame.
const OP_SHIFT = 40

const MEASURE_Y = 214
const CHIP_W = 96
const CHIP_H = 30
const MEASURES = [
  { label: 'Website', x: 72 },
  { label: 'Software', x: 184 },
  { label: 'AI system', x: 296 },
  { label: 'Training', x: 408 },
]
const CHOSEN = 1

// Work piling up in front of Delivery, then flowing once it is rebuilt.
const QUEUE = [
  { x: 192, y: 104, toX: 102 },
  { x: 183, y: 111, toX: 194 },
  { x: 193, y: 116, toX: 286 },
  { x: 184, y: 123, toX: 378 },
  { x: 191, y: 129, toX: 462 },
]

const stageY = (s) => ROW_Y + s.dy
const half = NODE_W / 2

export default function BottleneckBuildDemo() {
  const root = useRef(null)

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const mm = gsap.matchMedia()

    const build = () => {
      const caps = q('.bbd-state')
      const fills = q('.bbd-fill')
      const stages = q('.bbd-stage')
      const others = stages.filter((_, i) => i !== STUCK)
      const chips = q('.bbd-chip-in')
      const dots = q('.bbd-dot')

      // Every tween states both ends. ScrollTrigger renders a pinned, scrubbed
      // timeline to its end and back whenever it measures, so a tween that reads
      // its start value off the element can record the wrong one.
      gsap.set(stages, {
        x: (i) => STAGES[i].x,
        y: (i) => stageY(STAGES[i]),
        rotation: (i) => STAGES[i].rot,
        opacity: 1,
        transformOrigin: '50% 50%',
      })
      gsap.set(q('.bbd-tags'), { x: STAGES[STUCK].x, y: stageY(STAGES[STUCK]) })
      gsap.set(dots, { transformOrigin: '50% 50%' })
      gsap.set(q('.bbd-op'), { y: OP_SHIFT })
      gsap.set(caps, { opacity: 0, y: 10 })
      gsap.set(caps[0], { opacity: 1, y: 0 })

      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      // A later tween on a property an earlier tween already owns.
      const then = (targets, from, to, at) =>
        tl.fromTo(targets, from, { ...to, immediateRender: false }, at)

      const caption = (from, to, at) => {
        then(caps[from],
          { opacity: 1, y: 0, filter: 'blur(0px)' },
          { opacity: 0, y: -10, filter: 'blur(4px)', duration: 0.3 },
          at)
        tl.fromTo(caps[to],
          { opacity: 0, y: 10, filter: 'blur(4px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35 },
          at + 0.25)
      }

      // 01 — scattered: connections fray, work piles up in front of one stage
      tl.fromTo(q('.bbd-frayed'),
        { opacity: 0.85, strokeDashoffset: 0 },
        { opacity: 0.3, strokeDashoffset: -24, duration: 0.9, ease: 'none' },
        0)
      tl.fromTo(dots,
        { opacity: 0, scale: 0.6, x: 0, y: 0 },
        { opacity: 1, scale: 1, duration: 0.25, stagger: 0.14, ease: 'power2.out' },
        0.1)
      tl.fromTo(fills[0], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0)

      // 02 — diagnosis: a scan crosses the operation and flags the stuck stage
      caption(0, 1, 1)
      tl.fromTo(q('.bbd-scan'), { x: -10 }, { x: VIEW_W + 10, duration: 0.6, ease: 'none' }, 1.3)
      tl.fromTo(q('.bbd-scan'), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 1.3)
      then(q('.bbd-scan'), { opacity: 1 }, { opacity: 0, duration: 0.12 }, 1.78)
      tl.fromTo(q('.bbd-flag'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 1.5)
      tl.fromTo(q('.bbd-tag-stuck'), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 1.52)
      then(others, { opacity: 1 }, { opacity: 0.45, duration: 0.3 }, 1.6)
      tl.fromTo(fills[1], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 1)

      // 03 — route the fix: four measures, only one gets built
      caption(1, 2, 2)
      then(q('.bbd-op'), { y: OP_SHIFT }, { y: 0, duration: 0.45 }, 2)
      tl.fromTo(q('.bbd-measure-label'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 2.2)
      tl.fromTo(chips,
        { opacity: 0, y: 8 },
        { opacity: (i) => (i === CHOSEN ? 1 : 0.5), y: 0, duration: 0.3, stagger: 0.07, ease: 'power2.out' },
        2.25)
      tl.fromTo(q('.bbd-route'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4 }, 2.55)
      tl.fromTo(q('.bbd-chip-lit'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 2.6)
      tl.fromTo(fills[2], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 2)

      // 04 — owned system: the operation lines up and work flows again
      caption(2, 3, 3)
      then(q('.bbd-frayed'), { opacity: 0.3 }, { opacity: 0, duration: 0.25 }, 3.1)
      then(stages,
        {
          y: (i) => stageY(STAGES[i]),
          rotation: (i) => STAGES[i].rot,
          opacity: (i) => (i === STUCK ? 1 : 0.45),
        },
        { y: ROW_Y, rotation: 0, opacity: 1, duration: 0.55, stagger: 0.03 },
        3.1)
      then(q('.bbd-tags'), { y: stageY(STAGES[STUCK]) }, { y: ROW_Y, duration: 0.55 }, 3.1 + STUCK * 0.03)
      then(chips.filter((_, i) => i !== CHOSEN), { opacity: 0.5 }, { opacity: 0.16, duration: 0.3 }, 3.2)
      tl.fromTo(q('.bbd-line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }, 3.3)
      then(dots,
        { x: 0, y: 0, opacity: 1 },
        {
          x: (i) => QUEUE[i].toX - QUEUE[i].x,
          y: (i) => ROW_Y - QUEUE[i].y,
          opacity: (i) => (i === QUEUE.length - 1 ? 0 : 1),
          duration: 0.5,
          stagger: 0.04,
        },
        3.35)
      then(q('.bbd-flag, .bbd-tag-stuck'), { opacity: 1 }, { opacity: 0, duration: 0.2 }, 3.35)
      tl.fromTo(q('.bbd-stage-lit'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.4)
      tl.fromTo(q('.bbd-tag-built'), { opacity: 0 }, { opacity: 1, duration: 0.25 }, 3.5)
      tl.fromTo(q('.bbd-frame-glow'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 3.5)
      tl.fromTo(q('.bbd-status'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 3.6)
      tl.fromTo(fills[3], { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 3)
      tl.to({}, { duration: 0.35 })

      return tl
    }

    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const { reduced } = context.conditions
      const tl = build()

      if (reduced) {
        const el = root.current
        tl.progress(1)
        el.classList.add('bbd-reduced')
        return () => el.classList.remove('bbd-reduced')
      }

      const pin = q('.bbd-pin')[0]

      ScrollTrigger.create({
        animation: tl,
        trigger: pin,
        // Pin in the middle of the viewport; on short screens, sit just under
        // the floating nav instead of sliding beneath it. Re-read on refresh.
        start: () => {
          const room = (window.innerHeight - pin.offsetHeight) / 2
          return room >= NAV_CLEARANCE ? 'center center' : `top ${NAV_CLEARANCE}px`
        },
        end: '+=220%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
      })
    })
  }, { scope: root })

  return (
    <section className="bbd" id="how" ref={root} aria-labelledby="bbd-heading">
      <h2 className="sr-only" id="bbd-heading">How Solvance diagnoses and builds</h2>
      <div className="bbd-pin">
        <div className="wrap bbd-inner">
          <div className="bbd-copy">
            <div className="bbd-states">
              {STATES.map((s) => (
                <div className="bbd-state" key={s.label}>
                  <span className="bbd-label mono">{s.label}</span>
                  <h3 className="bbd-title">{s.title}</h3>
                  <p className="bbd-body">{s.body}</p>
                </div>
              ))}
            </div>
            <div className="bbd-steps" aria-hidden="true">
              {STATES.map((s) => (
                <span className="bbd-step" key={s.label}>
                  <span className="bbd-fill" />
                </span>
              ))}
            </div>
          </div>

          <div className="bbd-frame">
            <svg
              className="bbd-svg"
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              role="img"
              aria-label="A business pipeline — Marketing, Sales, Delivery, Finance, Service — jams at Delivery, gets diagnosed and rebuilt, then flows end-to-end."
            >
              <defs>
                <linearGradient
                  id="bbd-signal"
                  gradientUnits="userSpaceOnUse"
                  x1={STAGES[0].x}
                  y1="0"
                  x2={STAGES[STAGES.length - 1].x}
                  y2="0"
                >
                  <stop offset="0%" className="bbd-stop-a" />
                  <stop offset="100%" className="bbd-stop-b" />
                </linearGradient>
                <linearGradient id="bbd-scan-fade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" className="bbd-stop-a" stopOpacity="0" />
                  <stop offset="100%" className="bbd-stop-a" stopOpacity="0.22" />
                </linearGradient>
              </defs>

              <g className="bbd-op">
                {/* Frayed connections between scattered stages */}
                {STAGES.slice(0, -1).map((s, i) => {
                  const next = STAGES[i + 1]
                  return (
                    <line
                      key={`f-${s.label}`}
                      className="bbd-frayed"
                      x1={s.x + half}
                      y1={stageY(s)}
                      x2={next.x - half}
                      y2={stageY(next)}
                    />
                  )
                })}

                {/* The rebuilt, connected line */}
                <line
                  className="bbd-line"
                  x1={STAGES[0].x}
                  y1={ROW_Y}
                  x2={STAGES[STAGES.length - 1].x}
                  y2={ROW_Y}
                  pathLength="1"
                />
              </g>

              {/* Chosen measure → stuck stage */}
              <path
                className="bbd-route"
                d={`M${MEASURES[CHOSEN].x} ${MEASURE_Y - CHIP_H / 2} C${MEASURES[CHOSEN].x} ${MEASURE_Y - 52}, ${STAGES[STUCK].x} ${ROW_Y + 62}, ${STAGES[STUCK].x} ${ROW_Y + NODE_H / 2}`}
                pathLength="1"
              />

              <g className="bbd-op">
                {STAGES.map((s, i) => (
                  <g
                    key={s.label}
                    className="bbd-stage"
                    transform={`translate(${s.x} ${ROW_Y})`}
                  >
                    <rect className="bbd-box" x={-half} y={-NODE_H / 2} width={NODE_W} height={NODE_H} rx="10" />
                    {i === STUCK && (
                      <>
                        <rect className="bbd-stage-lit" x={-half} y={-NODE_H / 2} width={NODE_W} height={NODE_H} rx="10" />
                        <rect className="bbd-flag" x={-half - 4} y={-NODE_H / 2 - 4} width={NODE_W + 8} height={NODE_H + 8} rx="13" />
                      </>
                    )}
                    <text className="bbd-text" dy="0.35em">{s.label}</text>
                  </g>
                ))}

                {QUEUE.map((d, i) => (
                  <circle key={i} className="bbd-dot" cx={d.x} cy={d.y} r="3" />
                ))}
              </g>

              <g className="bbd-scan">
                <rect x="-56" y="0" width="56" height={VIEW_H} fill="url(#bbd-scan-fade)" />
                <line className="bbd-scan-edge" x1="0" y1="0" x2="0" y2={VIEW_H} />
              </g>

              <g className="bbd-op">
                <g className="bbd-tags" transform={`translate(${STAGES[STUCK].x} ${ROW_Y})`}>
                  <g className="bbd-tag bbd-tag-stuck">
                    <rect x="-43" y="-48" width="86" height="18" rx="9" />
                    <text y="-39" dy="0.35em">Choke Point</text>
                  </g>
                  <g className="bbd-tag bbd-tag-built">
                    <rect x="-35" y="-48" width="70" height="18" rx="9" />
                    <text y="-39" dy="0.35em">Unblocked</text>
                  </g>
                </g>
              </g>

              <text className="bbd-measure-label" x="24" y={MEASURE_Y - 30}>Measures</text>
              {MEASURES.map((m, i) => (
                <g key={m.label} transform={`translate(${m.x} ${MEASURE_Y})`}>
                  <g className="bbd-chip-in">
                    <rect className="bbd-chip" x={-CHIP_W / 2} y={-CHIP_H / 2} width={CHIP_W} height={CHIP_H} rx={CHIP_H / 2} />
                    {i === CHOSEN && (
                      <rect className="bbd-chip-lit" x={-CHIP_W / 2} y={-CHIP_H / 2} width={CHIP_W} height={CHIP_H} rx={CHIP_H / 2} />
                    )}
                    <text className="bbd-text" dy="0.35em">{m.label}</text>
                  </g>
                </g>
              ))}

              <g transform={`translate(24 ${VIEW_H - 38})`}>
                <g className="bbd-status">
                  <circle className="bbd-live" cx="4" cy="0" r="3.5" />
                  <text className="bbd-status-text" x="16" dy="0.35em">End-to-end. Code, docs, and system are yours.</text>
                </g>
              </g>
            </svg>
            <div className="bbd-caption">Diagnosis → choke point → owned system</div>
            <span className="bbd-frame-glow" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
