import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { STEPS, TRACKS } from '../data/content.js';
import { COMPANY, LEGAL_PAGES, isPublished } from '../data/legal.js';

// Help Center: contact details + answers built only from approved homepage content.
const PRIVACY_LIVE = isPublished(LEGAL_PAGES[0]);

const FAQ = [
  ['What is CareerLeap?',
    'CareerLeap is a Germany-based workplace-simulation and career development academy helping people move from learning skills to practising professional work and building evidence they can explain to employers.'],
  ['How does the workplace simulation work?',
    <ol key="steps">{STEPS.map((s) => <li key={s.title}><strong>{s.title}.</strong> {s.text}</li>)}</ol>],
  ['Which Career Tracks are there?',
    <ul key="tracks">{TRACKS.map((t) => <li key={t.id}><strong>{t.name}</strong> — {t.purpose}</li>)}</ul>],
  ['Is joining the waitlist a commitment?',
    <>No commitment. We’ll let you know when applications open. <Link className="link" to="/waitlist?source=help">Join the Waitlist</Link></>],
  ['Can I learn more before I join?',
    <>Yes. <Link className="link" to="/info-session?source=help">Request an Info Session</Link> and we’ll email you with Info Session details.</>],
  ['How can I update or delete my data?',
    <>Email us at <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and we’ll take care of it.
      {PRIVACY_LIVE && <> See our <Link className="link" to="/privacy">Privacy Policy</Link> for your rights.</>}</>],
];

export default function Help() {
  const { hash } = useLocation();
  useEffect(() => {
    document.title = 'Help Center — CareerLeap';
    const el = hash && document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <>
      <header className="nav scrolled">
        <div className="container nav-inner">
          <Logo />
          <div className="nav-cta legal-nav">
            <Link to="/" className="nav-login"><Icon name="arrowLeft" size={16} /> Back to website</Link>
            <Link to="/waitlist?source=help" className="btn btn-primary btn-sm">Join the Waitlist</Link>
          </div>
        </div>
      </header>

      <main className="help">
        <section className="help-hero">
          <div className="container">
            <span className="eyebrow">Support</span>
            <h1>Help Center</h1>
            <p>Answers to common questions, and how to reach the CareerLeap team.</p>
          </div>
        </section>

        <section className="container help-contact" id="contact">
          <h2>Contact us</h2>
          <div className="help-cards">
            <a className="help-card" href={`mailto:${COMPANY.email}`}>
              <span className="icon-tile"><Icon name="mail" /></span>
              <h3>Email</h3>
              <p>{COMPANY.email}</p>
              <span className="help-go">Write to us <Icon name="arrowRight" /></span>
            </a>
            <Link className="help-card" to="/info-session?source=help">
              <span className="icon-tile"><Icon name="calendar" /></span>
              <h3>Info Session</h3>
              <p>Learn more about the programme before you join.</p>
              <span className="help-go">Request an Info Session <Icon name="arrowRight" /></span>
            </Link>
            <div className="help-card">
              <span className="icon-tile"><Icon name="globe" /></span>
              <h3>Address</h3>
              <p>{COMPANY.name}<br />{COMPANY.address.slice(0, 2).join(', ')}<br />Germany</p>
            </div>
          </div>
        </section>

        <section className="container help-faq">
          <h2>Frequently asked questions</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<Icon name="chevronDown" /></summary>
                <div className="faq-a">{a}</div>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
