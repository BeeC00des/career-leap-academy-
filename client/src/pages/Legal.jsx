import { useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { APP_ENABLED } from '../config.js';
import { COMPANY, PROCESSING, LEGAL_PAGES, isReachable } from '../data/legal.js';

// Short, plain-language policies. Every statement must match what is actually deployed:
// update this file whenever hosting, forms, email, analytics or cookies change.

function LegalLayout({ path, title, children }) {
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
    <LegalLayout path="/privacy" title="Privacy Policy">
      <section>
        <h2>1. Who is responsible</h2>
        <p>
          {COMPANY.name}, represented by {COMPANY.representatives.length ? COMPANY.representatives.join(', ') : <Missing>partners</Missing>}<br />
          {lines(COMPANY.address, 'address')}
          Email: {val(COMPANY.email, 'email')}
        </p>
        <p>For any privacy question or request, email us at the address above.</p>
      </section>

      <section>
        <h2>2. Visiting the website</h2>
        <p>The website is hosted by Vercel Inc. (USA). The form service runs on Render Services Inc. servers in Frankfurt (EU), reached through Cloudflare. To deliver the site and keep it secure, these providers process your IP address, the time and the page requested in short-lived server logs (Art. 6(1)(f) GDPR).</p>
        <p>We use no analytics, no tracking and no cookies. Fonts are served from our own domain. See the <Link className="link" to="/cookies">Cookie Policy</Link>.</p>
      </section>

      <section>
        <h2>3. Waitlist and Info Session requests</h2>
        <p>When you use these forms we collect your name, email, the Career Track you’re interested in, optionally what best describes you and your question, the time you agreed to be contacted and which button you came from.</p>
        <p>We use this only to tell you when applications open and to arrange Info Sessions. Legal basis: your consent (Art. 6(1)(a) GDPR) and, for Info Session requests, steps before a possible contract (Art. 6(1)(b) GDPR).</p>
        <ul>
          <li>Stored in MongoDB Atlas (MongoDB, Inc.), region {val(PROCESSING.databaseRegion, 'database region')}.</li>
          <li>Copied to a Google Sheet and sent as an email notification to our team using Google services (Google Ireland Ltd. / Google LLC). Team mailboxes: {val(PROCESSING.teamEmailProvider, 'email provider')}.</li>
          <li>To check that an email address can receive mail, we look up its domain in public DNS. Only the domain is used.</li>
          <li>To block repeated or automated submissions, your IP address is kept in server memory for 15 minutes (Art. 6(1)(f) GDPR).</li>
        </ul>
      </section>

      <section>
        <h2>4. Transfers outside the EU</h2>
        <p>Vercel, Render, Cloudflare, MongoDB and Google are US companies. Where data reaches the USA, this is based on the EU–U.S. Data Privacy Framework or the EU Standard Contractual Clauses.</p>
      </section>

      <section>
        <h2>5. How long we keep it</h2>
        <p>{val(PROCESSING.retention, 'retention rule')}. Server logs are deleted by the hosting providers after a short period.</p>
      </section>

      <section>
        <h2>6. Your rights</h2>
        <p>You can ask for access to, correction or deletion of your data, restrict or object to its use, and receive it in a portable format (Art. 15–21 GDPR). You can withdraw your consent at any time by emailing us; this doesn’t affect processing before withdrawal. You may also complain to a data protection supervisory authority.</p>
      </section>
    </LegalLayout>
  );
}

export function Cookies() {
  return (
    <LegalLayout path="/cookies" title="Cookie Policy">
      <section>
        <p>This website does <strong>not</strong> use cookies or similar technologies: no local storage, no analytics, no advertising or social-media pixels, and no third-party scripts. Fonts are served from our own domain. That’s why there is no cookie banner.</p>
        {APP_ENABLED && (
          <p>If you log in to the participant area, one strictly necessary cookie is set: <code>cl_token</code>, which keeps you signed in for up to 7 days and can’t be read by scripts. It is removed when you log out.</p>
        )}
        <p>If this changes, we will update this page and ask for your consent where required. Questions: see the <Link className="link" to="/privacy">Privacy Policy</Link>.</p>
      </section>
    </LegalLayout>
  );
}

export function Impressum() {
  return (
    <LegalLayout path="/impressum" title="Impressum">
      <section>
        <h2>Information according to § 5 DDG</h2>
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
