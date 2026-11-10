import LegalPage, { LEGAL, LegalSection } from '../components/LegalPage.jsx'

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`This policy explains what we collect on ${LEGAL.site}, why, and the choices you have. ${LEGAL.entity} operates this website.`}
    >
      <LegalSection number="1" title="What we collect">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.1 From our forms:</strong> your name, email address and phone number, your company's name and website, and your answers about your business: what is stuck, which tools you use today, and what you want to change.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.2 When you book:</strong> the time you pick and the details you give the scheduling tool, if we use one.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>1.3 From your browser:</strong> pages visited, device and browser type, referring page, and standard server logs collected for security and operations.</p>
      </LegalSection>

      <LegalSection number="2" title="How we use it">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.1</strong> To reply to you, check whether we can help, book and run calls, and send the reminders you ask for.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.2</strong> To measure and improve our own website.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>2.3</strong> To do the work once you hire us, and to meet legal and billing duties. Data you give us for a build is covered by your signed scope as well as this policy.</p>
      </LegalSection>

      <LegalSection number="3" title="Email">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.1</strong> We may email you about your call and our services. Each marketing email has an unsubscribe link.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>3.2</strong> We do not sell your personal information or share your contact details with third parties for their own marketing.</p>
      </LegalSection>

      <LegalSection number="4" title="Cookies and analytics">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.1</strong> We may use cookies or similar tools that remember your visit and help the site work.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.2</strong> You can block or clear cookies in your browser. The site may work less well with cookies blocked.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>4.3</strong> If we add advertising pixels or conversion APIs later, we will update this policy before doing so.</p>
      </LegalSection>

      <LegalSection number="5" title="Who we share it with">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.1</strong> We do not sell your personal information.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.2</strong> We share it with the providers that help us run Solvance, such as hosting, scheduling, email, payments and form delivery, only as needed for that work.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>5.3</strong> We may disclose information when the law requires it, or in a sale of the business.</p>
      </LegalSection>

      <LegalSection number="6" title="Keeping and protecting it">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>6.1</strong> We keep information as long as we need it for the purposes above or the law requires. We use reasonable safeguards, but no system is perfectly secure.</p>
      </LegalSection>

      <LegalSection number="7" title="Your choices">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>7.1</strong> You can ask to see, correct or delete your information, or opt out of email, by writing to <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>7.2</strong> Solvance is for businesses and is not meant for anyone under 18.</p>
      </LegalSection>

      <LegalSection number="8" title="Changes and contact">
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>8.1</strong> We may update this policy. The date at the top shows the latest version.</p>
        <p><strong style={{ color: 'var(--ink)', fontWeight: 600 }}>8.2</strong> {LEGAL.entity}, {LEGAL.address}. Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</p>
      </LegalSection>
    </LegalPage>
  )
}
