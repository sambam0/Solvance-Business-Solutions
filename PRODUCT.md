# Product

## Register

brand

## Users

Small-to-medium business owners who know something is broken in how the business runs — site, ops software, manual work, or the team's tools — and need someone who can diagnose it and build the fix.

- **Stuck and unsure** — knows the business is leaking time or revenue, unclear whether the answer is a better website, custom software, AI, or training. Primary buyer for the free audit.
- **Needs a digital presence that works** — site is outdated, converting poorly, or missing. Needs a conversion-first website, not a brochure.
- **Needs software that fits** — running the business on spreadsheets, duct-taped tools, or an app that doesn't exist yet. Ready to pay for a custom build they own.
- **Ready to automate** — operational and profitable, has identified manual processes they want removed, ready for AI agents or automation.
- **Needs to level up** — owner or ops lead who wants AI working for them personally (Second Brain) or for the team — not another unused ChatGPT tab.

Context: they arrive skeptical, have been burned by agencies and hype before, and are specifically afraid of (a) paying for something that doesn't apply to their business, (b) being locked into a vendor's system, and (c) needing a tech team they don't have.

## Product Purpose

Solvance is a problem-first solutions shop for SMBs. We find the bottleneck, then build the system that removes it — a website, custom software or app, AI system, or training. The product is the diagnosis and the build. The four offerings are measures, not a menu of equal products.

The site exists to convert a skeptical business owner into a booked free audit. Success: visitor lands, immediately understands that Solvance diagnoses first and ships the right fix — and books the call in under two minutes. "Not sure yet" is the default win, not a fallback.

## Services (measures)

### Websites
Conversion-first sites and brand systems. Landing pages, marketing sites, and interactive prototypes built to earn attention and move visitors — not template brochure pages.

### Custom Software & Apps
Internal tools, dashboards, mobile app design, and bespoke digital products. From concept to shipped. Client owns the code.

### AI Systems & Automation
Custom AI agents and automation systems built for the client's specific operations — intake, ops, customer support, research, outreach. Stack-agnostic. Client owns everything. Live in weeks, not months.

### Training & Teaching
Hands-on training for business owners and their teams. Entry offer: Second Brain Setup — one half-day session to configure Claude for their voice, workflow, and recurring tasks. Expands to 1-on-1 coaching and team training. Goal is to give time back immediately, not teach theory.

**Not offered:** Ads, SEO retainers, or marketing-as-a-service. Old `/websites-seo` and `/ads-marketing` routes stay redirected.

## Brand Personality

Bay Area tech-design studio: modern, artistic, builder-energy execution. The physical anchor is the studio office of a Figma/Linear-era creative agency — tight craft, strong opinions, things shipped. Not a corporate agency, not a hustle-culture consultant. Smart people who build things.

Three words: **precise, alive, credible**

Emotional goal: "These people clearly know what they're doing, and they built this site to prove it."

## Anti-references

- **Hustle/hype culture** — no "10x your revenue" energy, no emoji-heavy excitement, no influencer-adjacent tone
- **Big-agency corporate** — no IBM/Accenture formality, no committee-designed layouts, no impersonal copy
- **Generic AI-generated landing pages** — no hero-metric template, no floating feature cards on cream backgrounds, no section-eyebrow scaffolding
- **Freelancer portfolio aesthetic** — personal branding over business credibility
- **Four-equal-service menu** — listing websites / software / AI / training as peer products without a problem-first frame makes Solvance look like every digital agency. Solutions first; tools second.

The site should be impossible to replicate by prompting a generic AI. Visitors should ask "how was this made?"

## Homepage architecture

Proof-led argument, not a four-equal-service brochure:

1. **Hero** — Find the bottleneck. Build the fix.
2. **Pain** — Cost of the bottleneck (PainMorph).
3. **Work** — Capability demonstrations (websites, software, AI, training). Named client case studies stay gated until approved — never invent clients or metrics.
4. **Why now** — Old tools / manual work vs owned custom builds. Defensible copy only; no invented dollar figures.
5. **Outcomes** — More money / more time / more headspace. Measures appear under outcomes, not as peer products.
6. **Principles** — You own it / Built around the work / One connected operation.
7. **Security** — Ownership, privacy, NDA.
8. **Team** — Direct access to builders.
9. **FAQ**
10. **Audit CTA** — “Let’s find what’s worth building.”

Nav anchors: Work, Why Now, Outcomes, Team, FAQ. Legacy `/other` and `/custom-builds` redirect to `#work`.

## Design Principles

1. **The site is the proof** — Solvance builds systems for clients; the canvas diagrams, workflow visualizations, and technical precision of this site are the live portfolio. The craft here is the pitch.
2. **Motion earns its place** — animations should feel like an Awwwards or Active Theory production: intentional, orchestrated, surprising. No fade-in-on-scroll as decoration.
3. **One idea per fold** — each viewport-height section owns one dominant idea. Clarity by commitment, not by cramming.
4. **Builder confidence, not hype** — copy communicates certainty through specificity (3 weeks to first result, 40+ projects, $1,500/mo advisory, 60-day post-launch support) not superlatives. Show the math.
5. **Distinctive at every breakpoint** — every section should have its own visual world. Template repetition is the enemy.

## Accessibility & Inclusion

Best-effort baseline: sufficient contrast for body text, keyboard navigation functional, `prefers-reduced-motion` respected for all animations (already implemented with Framer Motion's `useReducedMotion`). Not targeting strict WCAG AA compliance; visual ambition is the priority where trade-offs arise.
