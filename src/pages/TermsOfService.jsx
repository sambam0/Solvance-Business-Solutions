import LegalPage, { LEGAL, LegalSection } from '../components/LegalPage.jsx'

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={`These terms cover ${LEGAL.site} and the Solvance service. "Solvance", "we" and "us" mean ${LEGAL.entity}. "You" means the business that uses the site or hires us. By using the site you agree to these terms.`}
    >
      <LegalSection number="1" title="Who the service is for">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.1</strong> Solvance is a business service. It is not for consumers.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.2</strong> You confirm that the person who fills out a form or signs an agreement for your business has the authority to do so.</p>
      </LegalSection>

      <LegalSection number="2" title="The service">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.1</strong> We diagnose bottlenecks and build the fix for your business — websites, custom software and apps, AI systems and automation, and training (a "build"). We can also support and improve a build each month after it launches, if you choose a support plan.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.2</strong> Every build has a written scope that we both sign: what we will build, the price, the payment milestones and an estimated timeline. If the scope conflicts with these terms, the scope wins.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.3</strong> Booking an audit or call on this site is free and does not commit you to buy anything.</p>
      </LegalSection>

      <LegalSection number="3" title="Changes to the scope">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.1</strong> Work outside the signed scope is a change. We quote each change in writing, and start it only after you approve the quote.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.2</strong> A timeline is an estimate. It moves if the scope changes, or if we are waiting on access, information or feedback from you.</p>
      </LegalSection>

      <LegalSection number="4" title="Fees and payment">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.1</strong> Builds are priced on scope and invoiced as the scope sets out: a deposit before work starts, then the rest at the milestones in the scope.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.2</strong> A support plan is billed monthly, in advance.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.3</strong> Invoices are sent through our payment provider and are due when sent, unless the scope says otherwise.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.4</strong> Some builds use paid outside services, such as hosting, software licenses or AI usage. The scope says whether you pay these directly or we pass them on at cost.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.5</strong> If an invoice is more than 14 days late, we may pause work until it is paid. A pause can move the timeline.</p>
      </LegalSection>

      <LegalSection number="5" title="Who owns the work">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.1</strong> Once you have paid for a build in full, you own the custom work we built for you under its scope, including its code, designs, prompts and documentation, and we transfer our rights in it to you.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.2</strong> Until then, we own it. If a build stops before it is finished, the Cancellation Policy says what you get.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.3</strong> We keep our own tools, templates and know-how that existed before your build or that are not specific to it. Where any of them are part of your build, you get a permanent license to use them as part of that build.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.4</strong> Open-source and outside components stay under their own licenses.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.5</strong> Your data stays yours. We use it only to build and support your system.</p>
      </LegalSection>

      <LegalSection number="6" title="Your responsibilities">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>6.1</strong> You give us the access, information and feedback the build needs, on time.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>6.2</strong> You are responsible for having the right to share the data you give us, and for the laws that apply to your business.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>6.3</strong> If a build will handle regulated or sensitive data, tell us before work starts, so the scope and the agreement can cover it.</p>
      </LegalSection>

      <LegalSection number="7" title="Security">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>7.1</strong> We build with security in mind and apply the safeguards described in your scope, including scoped access, encrypted transport where applicable, and documentation of what you receive.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>7.2</strong> No system is perfectly secure. You are responsible for who you give access to, and for keeping your own passwords and devices safe.</p>
      </LegalSection>

      <LegalSection number="8" title="Results">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>8.1</strong> Savings and growth depend on your business, your team and how you use what we build. We do not promise any amount of time saved, cost cut or revenue.</p>
      </LegalSection>

      <LegalSection number="9" title="Confidentiality">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>9.1</strong> We keep your business information private and use it only to do the work. You do the same with our prices, methods and anything we mark as confidential. We can sign an NDA before detailed conversations when needed.</p>
      </LegalSection>

      <LegalSection number="10" title="Limits on liability">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>10.1</strong> The site is provided as it is. To the fullest extent the law allows, neither of us is liable for indirect or lost-profit damages.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>10.2</strong> Our total liability for any claim is limited to the fees you paid us for the build or support plan the claim is about.</p>
      </LegalSection>

      <LegalSection number="11" title="Changes and law">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>11.1</strong> We may update these terms. The date at the top shows the latest version. An update to this page does not change a signed scope.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>11.2</strong> These terms are governed by the laws of {LEGAL.governingLaw}.</p>
      </LegalSection>

      <LegalSection number="12" title="Contact">
        <p>{LEGAL.entity}, {LEGAL.address}. Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
      </LegalSection>
    </LegalPage>
  )
}
