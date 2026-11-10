import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STAGE_W = 720
const STAGE_H = 380
const COL_W = 156
const ROW_H = 34
const colX = (c) => 32 + c * (COL_W + 10)
const rowY = (r) => 63 + r * (ROW_H + 10)

const DAYS = ['MON', 'TUE', 'WED', 'THU']
const FILLED = [
  [0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [2, 1],
  [1, 2], [3, 3], [0, 3], [2, 4], [3, 1], [1, 5],
]
const EMPTY = []
for (let c = 0; c < 4; c++) for (let r = 0; r < 6; r++) {
  if (!FILLED.some(([fc, fr]) => fc === c && fr === r)) EMPTY.push([c, r])
}

// Friday: 8-hour day from x=220 to the 5 PM line at x=560 (42.5px per hour)
const DAY_X = 220
const EOD_X = 560
const BAR_H = 16
const barY = (i) => 77 + i * 42
const TASKS = [
  { name: 'Write proposal', hand: '3 h', ai: '25 m', x: 220, w: 127, aiX: 220, aiW: 18 },
  { name: 'Follow up 6 leads', hand: '2 h', ai: '10 m', x: 348, w: 84, aiX: 238, aiW: 8 },
  { name: 'Weekly report', hand: '1.5 h', ai: '10 m', x: 433, w: 63, aiX: 246, aiW: 8 },
  { name: 'Quote: Hughes job', hand: '2 h', ai: '20 m', x: 497, w: 85, aiX: 254, aiW: 14 },
  { name: 'Reply to new inquiry', hand: '30 m', ai: '2 m', x: 582, w: 21, aiX: 268, aiW: 5 },
  { name: 'Update case studies', hand: '2 h', ai: '20 m', x: 604, w: 84, aiX: 273, aiW: 14 },
]
const inDayW = (t) => Math.max(0, Math.min(t.x + t.w, EOD_X) - t.x)

const CAPTIONS = [
  { num: '12 hrs', text: 'a week of repeat work a better system could handle. Drafting, inbox, follow-ups, proposals.' },
  { num: '3 of 6', text: "tasks don't fit in the day. Including the new inquiry that came in at lunch." },
  { num: '6 of 6', text: 'done before 10:30 AM. The right system drafts each one; you check and send.' },
]

function useStageScale(ref) {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / STAGE_W)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return scale
}

export default function PainMorph() {
  const root = useRef(null)
  const fit = useRef(null)
  const scale = useStageScale(fit)

  useGSAP(() => {
    const q = gsap.utils.selector(root)
    const blocks = q('.pm-block')
    const taskBlocks = blocks.slice(0, TASKS.length)
    const spareBlocks = blocks.slice(TASKS.length)
    const ease = 'power2.inOut'

    gsap.set(blocks, { transformOrigin: '0 0', x: (i) => colX(FILLED[i][0]), y: (i) => rowY(FILLED[i][1]) })
    gsap.set(q('.pm-cap'), { opacity: 0, y: 12 })
    gsap.set(q('.pm-cap')[0], { opacity: 1, y: 0 })

    const tl = gsap.timeline({ defaults: { ease } })
    const caption = (from, to, at) => {
      tl.to(q('.pm-cap')[from], { opacity: 0, y: -12, filter: 'blur(4px)', duration: 0.35 }, at)
      tl.fromTo(q('.pm-cap')[to], { filter: 'blur(4px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35 }, at + 0.3)
    }

    // State 1: the week fills
    tl.fromTo(blocks, { opacity: 0, y: (i) => rowY(FILLED[i][1]) + 10 }, {
      opacity: 1, y: (i) => rowY(FILLED[i][1]), duration: 0.5, stagger: 0.04, ease: 'power3.out',
    }, 0)
    tl.to(q('.pm-step-fill')[0], { scaleX: 1, duration: 1, ease: 'none' }, 0)

    // State 1 → 2: the week becomes one Friday that overflows
    tl.to(q('.pm-empty, .pm-day'), { opacity: 0, duration: 0.4 }, 1.1)
    tl.to(spareBlocks, { opacity: 0, duration: 0.4 }, 1.1)
    tl.to(taskBlocks, {
      x: (i) => TASKS[i].x,
      y: (i) => barY(i),
      scaleX: (i) => TASKS[i].w / COL_W,
      scaleY: BAR_H / ROW_H,
      duration: 0.9,
      stagger: 0.04,
    }, 1.1)
    tl.fromTo(q('.pm-friday, .pm-row, .pm-dur-hand, .pm-title-hand, .pm-sum-hand'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.02 }, 1.5)
    tl.to(taskBlocks.slice(3), {
      scaleX: (i) => inDayW(TASKS[i + 3]) / COL_W,
      opacity: (i) => (inDayW(TASKS[i + 3]) > 0 ? 1 : 0),
      duration: 0.4,
    }, 2.0)
    tl.fromTo(q('.pm-over'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 2.0)
    tl.to(q('.pm-row-late'), { opacity: 0.5, duration: 0.3 }, 2.1)
    caption(0, 1, 1.4)
    tl.to(q('.pm-step-fill')[1], { scaleX: 1, duration: 1.7, ease: 'none' }, 1.1)

    // State 2 → 3: AI drafts, you review, everything fits
    tl.to(q('.pm-over'), { opacity: 0, duration: 0.3 }, 3.0)
    tl.fromTo(q('.pm-ghost'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 3.0)
    tl.to(q('.pm-dur-hand, .pm-title-hand, .pm-sum-hand'), { opacity: 0, duration: 0.25 }, 3.0)
    tl.fromTo(q('.pm-dur-ai, .pm-title-ai, .pm-sum-ai'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 3.25)
    tl.to(q('.pm-row-late'), { opacity: 1, duration: 0.3 }, 3.2)
    tl.to(taskBlocks, {
      x: (i) => TASKS[i].aiX,
      scaleX: (i) => TASKS[i].aiW / COL_W,
      opacity: 1,
      duration: 0.8,
      stagger: 0.06,
    }, 3.1)
    tl.to(q('.pm-block-glow'), { opacity: 0.6, duration: 0.5 }, 3.4)
    tl.fromTo(q('.pm-back'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8 }, 3.5)
    tl.fromTo(q('.pm-back-label'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, 3.9)
    caption(1, 2, 3.1)
    tl.to(q('.pm-step-fill')[2], { scaleX: 1, duration: 1.5, ease: 'none' }, 3.0)
    tl.to({}, { duration: 0.6 })

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      ScrollTrigger.create({
        animation: tl,
        trigger: q('.pm-pin')[0],
        start: 'top top',
        end: '+=260%',
        pin: true,
        scrub: true,
      })
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      tl.progress(1)
      root.current.classList.add('pm-reduced')
    })
  }, { scope: root })

  return (
    <section id="pain" ref={root} className="pm">
      <div className="pm-pin">
        <div className="wrap pm-inner">
          <div className="pain-head">
            <h2 className="section-title">Here's what the bottleneck is costing you.</h2>
            <p className="pain-head-sub">Your revenue grows. Your systems don't keep up. Keep scrolling: this is one ordinary day.</p>
          </div>

          <div className="pm-body">
            <div className="pm-side">
              <div className="pm-caps">
                {CAPTIONS.map((c) => (
                  <div className="pm-cap" key={c.num}>
                    <span className="pm-num">{c.num}</span>
                    <p>{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="pm-steps" aria-hidden="true">
                {CAPTIONS.map((c) => <span className="pm-step" key={c.num}><span className="pm-step-fill" /></span>)}
              </div>
            </div>

            <div className="pm-fit" ref={fit} style={{ height: STAGE_H * scale }}>
              <div className="pm-stage" style={{ transform: `scale(${scale})` }}>
                {DAYS.map((d, c) => (
                  <span key={d} className="pm-day mono" style={{ left: colX(c), top: 36 }}>{d}</span>
                ))}
                {EMPTY.map(([c, r]) => (
                  <div key={`${c}-${r}`} className="pm-empty" style={{ left: colX(c), top: rowY(r) }} />
                ))}

                <div className="pm-friday pm-zone" style={{ left: EOD_X, top: 56 }} />
                <div className="pm-back" style={{ left: 290, top: 56, width: EOD_X - 290 }} />
                <div className="pm-friday pm-eod" style={{ left: EOD_X, top: 56 }} />
                <span className="pm-friday pm-label mono" style={{ left: DAY_X, top: 30 }}>9 AM</span>
                <span className="pm-friday pm-label pm-label-strong mono" style={{ left: EOD_X - 24, top: 30 }}>5 PM</span>
                <span className="pm-friday pm-label pm-label-small mono" style={{ left: EOD_X + 12, top: 64 }}>AFTER HOURS</span>
                <span className="pm-title pm-title-hand mono" style={{ left: 32, top: 30 }}>FRIDAY · BY HAND</span>
                <span className="pm-title pm-title-ai mono" style={{ left: 32, top: 30 }}>FRIDAY · WITH AI</span>

                {TASKS.map((t, i) => (
                  <div key={t.name} className={`pm-row${t.x + t.w > EOD_X ? ' pm-row-late' : ''}`} style={{ left: 32, top: barY(i) - 7 }}>
                    <span>{t.name}</span>
                    <span className="pm-durs mono">
                      <span className="pm-dur-hand">{t.hand}</span>
                      <span className="pm-dur-ai">{t.ai}</span>
                    </span>
                  </div>
                ))}
                {TASKS.map((t, i) => (
                  <div key={`g-${t.name}`} className="pm-ghost" style={{ left: t.x, top: barY(i), width: t.w }} />
                ))}
                {TASKS.filter((t) => t.x + t.w > EOD_X).map((t) => {
                  const i = TASKS.indexOf(t)
                  const left = Math.max(t.x, EOD_X + 2)
                  return <div key={`o-${t.name}`} className="pm-over" style={{ left, top: barY(i), width: t.x + t.w - left }} />
                })}

                <div className="pm-back-label" style={{ left: 302, top: 168 }}>
                  <span className="pm-back-num">6 h 33 min</span>
                  <span className="mono">back in your day</span>
                </div>

                <div className="pm-friday pm-sum" style={{ left: 32, top: 330 }}>
                  <span className="pm-sum-hand"><span>11 h of work. 8 h in the day.</span><span className="mono">3 tasks roll to Monday</span></span>
                  <span className="pm-sum-ai"><span>Same 6 tasks. 1 h 27 min of your time.</span><span className="mono">all done by 10:30 AM</span></span>
                </div>

                {FILLED.map(([c, r], i) => (
                  <div key={i} className="pm-block" style={{ transform: `translate(${colX(c)}px, ${rowY(r)}px)` }}>
                    {i < TASKS.length && <span className="pm-block-glow" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
