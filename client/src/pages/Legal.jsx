import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { APP_ENABLED } from '../config.js';
import { COMPANY, PROCESSING, LEGAL_PAGES, isReachable } from '../data/legal.js';

// Short, plain-language policies. Every statement must match what is actually deployed:
// update this file whenever hosting, forms, email, analytics or cookies change.

function LegalLayout({ path, title, subtitle, children }) {
  const page = LEGAL_PAGES.find((p) => p.path === path);
  const missing = page.missing();
  useEffect(() => { document.title = `${title} — CareerLeap Academy`; window.scrollTo(0, 0); }, [title]);
  if (!isReachable(page)) return <Navigate to="/" replace />;
  return (
    <>
      <header className="nav scrolled">
        <div className="container nav-inner">
          <Logo />
          <div className="nav-cta legal-nav">
            <Link to="/" className="nav-login"><Icon name="arrowLeft" size={16} /> Back to website</Link>
            <Link to="/waitlist?source=legal" className="btn btn-primary btn-sm">Join the Waitlist</Link>
          </div>
        </div>
      </header>
      <main className="legal">
        <div className="container legal-inner">
          {missing.length > 0 && (
            <div className="alert alert-info show legal-draft" role="status">
              <Icon name="info" />
              <div><strong>Draft — not published.</strong> Shown only in local development until these are filled in <code>client/src/data/legal.js</code>: {missing.join(', ')}.</div>
            </div>
          )}
          <h1>{title}</h1>
          {subtitle && <p className="legal-sub">{subtitle}</p>}
          {PROCESSING.updated && <p className="legal-updated">Last updated: {PROCESSING.updated}</p>}
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

const Missing = ({ children }) => <mark className="legal-missing">[{children}]</mark>;
const val = (v, label) => (v && (!Array.isArray(v) || v.length) ? v : <Missing>{label}</Missing>);
const lines = (arr, label) => (arr.length ? arr.map((l) => <span key={l}>{l}<br /></span>) : <Missing>{label}</Missing>);

export function Privacy() {
  return (
    <LegalLayout path="/privacy" title="Privacy Policy" subtitle="Datenschutzerklärung">
      <p className="legal-intro">This policy explains what personal data we process on this website, why, and what rights you have under the EU General Data Protection Regulation (GDPR), the German Federal Data Protection Act (BDSG) and the German Telecommunications Digital Services Data Protection Act (TDDDG).</p>

      <section>
        <h2>1. Controller</h2>
        <p>
          {COMPANY.name}<br />
          Represented by: {COMPANY.representatives.length ? COMPANY.representatives.join(', ') : <Missing>partners</Missing>}<br />
          {lines(COMPANY.address, 'address')}
          Email: {val(COMPANY.email, 'email')}
        </p>
        {COMPANY.dpo && <p>Data protection officer: {COMPANY.dpo}</p>}
        <p>For any privacy question or request, email us at the address above. See also our <Link className="link" to="/impressum">Impressum</Link>.</p>
      </section>

      <section>
        <h2>2. Hosting and server logs</h2>
        <p>The website is hosted by Vercel Inc. (USA). Our form service runs on servers of Render Services, Inc. in Frankfurt (EU) and is reached through Cloudflare, Inc. When you open a page, these providers process your IP address, date and time, the page requested and your browser type in server logs, to deliver the site and keep it secure. Legal basis: our legitimate interest in a secure, working website (Art. 6(1)(f) GDPR). The providers delete these logs automatically after a short period. All connections are encrypted (HTTPS/TLS).</p>
      </section>

      <section id="cookies">
        <h2>3. Cookies and device storage</h2>
        <p>We do <strong>not</strong> store or read any information on your device (§ 25 TDDDG): no cookies, no local storage, no analytics, no tracking, no advertising or social-media pixels and no third-party scripts. That is why there is no cookie banner. Fonts are served from our own website, so your browser does not connect to Google or other font services.</p>
        {APP_ENABLED && (
          <p>Only if you log in to the participant area, one strictly necessary cookie is set (§ 25(2) no. 2 TDDDG): <code>cl_token</code>, which keeps you signed in for up to 7 days and is removed when you log out.</p>
        )}
      </section>

      <section>
        <h2>4. Waitlist and Info Session requests</h2>
        <p><strong>Data:</strong> your name, email, the Career Track you’re interested in, optionally what best describes you and your question, the time you gave consent and which button you came from.</p>
        <p><strong>Purpose and legal basis:</strong> to tell you when applications open and to arrange Info Sessions, based on your consent (Art. 6(1)(a) GDPR) and, for Info Session requests, steps before a possible contract (Art. 6(1)(b) GDPR).</p>
        <p><strong>Recipients (processors):</strong></p>
        <ul>
          <li>MongoDB, Inc. (MongoDB Atlas database), region {val(PROCESSING.databaseRegion, 'database region')}.</li>
          <li>Google Ireland Ltd. / Google LLC: each request is added to a PDF report stored in our Google Drive and sent by email to our team.</li>
          <li>Team mailboxes: {val(PROCESSING.teamEmailProvider, 'email provider')}.</li>
        </ul>
        <p>To check that an email address can receive mail, we look up its domain in public DNS (only the domain is used). To block repeated or automated submissions, your IP address is kept in server memory for 15 minutes (Art. 6(1)(f) GDPR).</p>
        <p>Giving us your data is voluntary, but without your name, email and consent we can’t add you to the waitlist or contact you.</p>
      </section>

      <section>
        <h2>5. Contacting us by email</h2>
        <p>If you email us, we use your message and contact details to answer you (Art. 6(1)(b) or (f) GDPR) and delete them when they are no longer needed, unless the law requires us to keep them.</p>
      </section>

      <section>
        <h2>6. Transfers outside the EU</h2>
        <p>Vercel, Render, Cloudflare, MongoDB, Google and Namecheap are US companies, so data may reach the USA. Transfers are based on the EU–U.S. Data Privacy Framework (Art. 45 GDPR) or the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).</p>
      </section>

      <section>
        <h2>7. How long we keep it</h2>
        <p>{val(PROCESSING.retention, 'retention rule')}. If you withdraw your consent, we delete your waitlist data unless the law requires us to keep it.</p>
      </section>

      <section>
        <h2>8. Your rights</h2>
        <p>You have the right to access (Art. 15), correction (Art. 16), deletion (Art. 17), restriction (Art. 18) and data portability (Art. 20 GDPR). You can withdraw your consent at any time with effect for the future (Art. 7(3) GDPR), for example by emailing us; this does not affect processing before withdrawal. You can also complain to a data protection supervisory authority (Art. 77 GDPR), in particular in the German federal state where you live or where we are based.</p>
        <div className="legal-box">
          <strong>Right to object (Art. 21 GDPR)</strong>
          <p>Where we process your data based on legitimate interests (Art. 6(1)(f) GDPR), you can object at any time for reasons arising from your particular situation. We will then stop, unless we can show compelling legitimate grounds or the processing is needed for legal claims.</p>
        </div>
      </section>

      <section>
        <h2>9. No automated decisions</h2>
        <p>We do not use automated decision-making or profiling (Art. 22 GDPR).</p>
      </section>

      <section>
        <h2>10. Changes</h2>
        <p>We update this policy when our website or services change. The current version is always available on this page.</p>
      </section>
    </LegalLayout>
  );
}

export function Impressum() {
  return (
    <LegalLayout path="/impressum" title="Impressum">
      <section>
        <h2>Information according to § 5 DDG (Digitale-Dienste-Gesetz)</h2>
        <p>
          {COMPANY.name}<br />
          {lines(COMPANY.address, 'address')}
        </p>
        <p>Represented by the partners: {COMPANY.representatives.length ? COMPANY.representatives.join(', ') : <Missing>partners</Missing>}</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Email: {val(COMPANY.email, 'email')}<br />Phone: {val(COMPANY.phone, 'phone or other direct contact')}</p>
      </section>
      {COMPANY.register && <section><h2>Register entry</h2><p>{COMPANY.register}</p></section>}
      {COMPANY.vatId && <section><h2>VAT ID</h2><p>VAT identification number according to § 27a UStG: {COMPANY.vatId}</p></section>}
      <section>
        <h2>Responsible for content according to § 18 (2) MStV</h2>
        <p>{val(COMPANY.contentResponsible, 'name')}, address as above</p>
      </section>
    </LegalLayout>
  );
}
