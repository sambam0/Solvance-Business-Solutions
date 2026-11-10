import LegalPage, { LEGAL, LegalSection } from '../components/LegalPage.jsx'

export default function RefundPolicy() {
  return (
    <LegalPage
      title="Refund Policy"
      intro="This policy covers the fees you pay Solvance. Builds are custom project work, paid for as the work happens, so refunds follow the work. It sits alongside your signed scope."
    >
      <LegalSection number="1" title="The deposit">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.1</strong> The deposit holds your place in our build schedule and pays for the start of the work: the audit, the plan and the first designs.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.2</strong> If you cancel in writing before work starts, we refund the deposit in full.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.3</strong> Once work has started, the deposit is non-refundable.</p>
      </LegalSection>

      <LegalSection number="2" title="Milestone payments">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.1</strong> Each milestone payment covers the work in that milestone. It is non-refundable once we have delivered the milestone and you have accepted it.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.2</strong> You accept a milestone by approving it in writing, or by not telling us within 10 business days of delivery what in it doesn't match the scope.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.3</strong> If a delivered milestone doesn't match the scope, we fix it at no extra cost. That is the remedy, not a refund.</p>
      </LegalSection>

      <LegalSection number="3" title="Support plans">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.1</strong> A support plan is billed monthly, in advance. A month's fee is non-refundable once that month has started.</p>
      </LegalSection>

      <LegalSection number="4" title="Outside costs">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.1</strong> Fees paid to outside services, such as hosting, software licenses or AI usage, are not ours to refund, even when we passed them on to you.</p>
      </LegalSection>

      <LegalSection number="5" title="If we can't finish">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.1</strong> If we stop a build for a reason that isn't yours, we refund what you paid for work we haven't delivered, and hand over the work done so far.</p>
      </LegalSection>

      <LegalSection number="6" title="Billing mistakes">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>6.1</strong> If we charge you in error, such as a duplicate invoice, tell us at <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> and we will correct it.</p>
      </LegalSection>

      <LegalSection number="7" title="Results">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>7.1</strong> Solvance does not promise any result, so a result you did not reach is not a reason for a refund. Section 2 covers work that doesn't match the scope.</p>
      </LegalSection>

      <LegalSection number="8" title="Contact">
        <p>{LEGAL.entity}, {LEGAL.address}. Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
      </LegalSection>
    </LegalPage>
  )
}
