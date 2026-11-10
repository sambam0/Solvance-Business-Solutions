/**
 * Proof panels for the homepage Work section.
 * Replace this array with publishable projects before launch.
 * Required: name, industry, built (string[])
 * Optional: url, contact, summary, outcome, theme ('elevated' | 'signal' | 'void')
 *
 * `demo: true` marks a capability demonstration — a build pattern, not a
 * named client. Demo panels are always labeled as demos. Never add a client
 * name, quote, or metric here until the client has approved it.
 */
export const clientProof = [
  {
    name: 'Intake-to-delivery agent system',
    industry: 'AI systems & automation',
    url: '',
    contact: '',
    summary: 'An intake agent qualifies each request, routes it to the right specialist, and reports to a dashboard the owner controls.',
    built: ['Intake agent', 'Mesh routing', 'Specialist handoff', 'Owner dashboard'],
    outcome: '',
    theme: 'signal',
    demo: true,
  },
  {
    name: 'Conversion site with an ops tool behind it',
    industry: 'Websites · custom software',
    url: '',
    contact: '',
    summary: 'A site built to qualify leads, wired to an internal tool that replaces the spreadsheet the team was running on.',
    built: ['Conversion site', 'Lead qualification', 'Internal ops tool', 'Spreadsheet replacement'],
    outcome: '',
    theme: 'elevated',
    demo: true,
  },
  {
    name: 'Second Brain setup',
    industry: 'Training & teaching',
    url: '',
    contact: '',
    summary: 'One half-day session. Claude configured for your voice, your recurring tasks, and the decisions you make every week.',
    built: ['Voice setup', 'Recurring task flows', 'Decision support', 'Half-day session'],
    outcome: '',
    theme: 'void',
    demo: true,
  },
]

export const alsoBuiltFor = []
