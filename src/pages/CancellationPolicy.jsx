import LegalPage, { LEGAL, LegalSection } from '../components/LegalPage.jsx'

export default function CancellationPolicy() {
  return (
    <LegalPage
      title="Cancellation Policy"
      intro="This policy explains how you stop a build or end a support plan. It sits alongside your signed scope."
    >
      <LegalSection number="1" title="Stopping a build">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.1</strong> You can stop a build at any time by telling us in writing at <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.2</strong> You pay for the work done up to the day we get your notice: the deposit, every milestone already delivered, and the share of the current milestone we have finished.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.3</strong> Once that is paid, we hand over the work done so far and you own it, as the Terms of Service set out.</p>
      </LegalSection>

      <LegalSection number="2" title="Pausing a build">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.1</strong> If a build waits more than 30 days on access, information or feedback from you, we may pause it and give its place to the next build in line. When you are ready, it restarts at our next opening.</p>
      </LegalSection>

      <LegalSection number="3" title="Ending a support plan">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.1</strong> To end a support plan, give us 30 days' notice in writing. Email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> from the address on your account.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.2</strong> We keep supporting your system through the notice period, and its fees are due.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.3</strong> Ending support does not take anything away from you. The software you paid for stays yours.</p>
      </LegalSection>

      <LegalSection number="4" title="Outside services">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.1</strong> Accounts you hold with outside services, such as hosting or software licenses, stay open until you close them. You are responsible for any charges there.</p>
      </LegalSection>

      <LegalSection number="5" title="Contact">
        <p>{LEGAL.entity}, {LEGAL.address}. Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
      </LegalSection>
    </LegalPage>
  )
}
