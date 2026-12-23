import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { TESTIMONIALS } from '../data/content.js';
import { LEGAL_PAGES, isPublished } from '../data/legal.js';
import { APP_ENABLED } from '../config.js';

/** Split-screen layout shared by the waitlist form and the (currently disabled) auth pages. */
export default function AuthLayout({ children, title, text, points, agenda, variant, app, quote = TESTIMONIALS[0] }) {
  // Account pages (app=true) while the participant app is switched off: show the page, but stop the
  // form from sending and point people to the waitlist. Flip VITE_APP_ENABLED/APP_ENABLED to go live.
  const closed = app && !APP_ENABLED;
  const [nudge, setNudge] = useState(0);
  const stop = (e) => { if (closed) { e.preventDefault(); e.stopPropagation(); setNudge((n) => n + 1); } };
  return (
    <div className={`auth${variant ? ` auth-${variant}` : ''}`}>
      <aside className="auth-side">
        <span className="auth-glow" aria-hidden="true" />
        <Logo light />
        <div>
          <h2>{title || 'Work you can explain, not simply list.'}</h2>
          <p>{text || 'Practise professional work through workplace simulation and build evidence you can use in applications and interviews.'}</p>
          {agenda && (
            <div className="agenda">
              <div className="agenda-h">What we’ll cover</div>
              <ol>
                {agenda.map((a, i) => (
                  <li key={a.title} style={{ '--i': i }}>
                    <span className="agenda-ic"><Icon name={a.icon} size={18} /></span>
                    <div><strong>{a.title}</strong><span>{a.text}</span></div>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {points && (
            <ul className="auth-points">
              {points.map((p) => <li key={p}><span><Icon name="check" size={14} /></span>{p}</li>)}
            </ul>
          )}
        </div>
        {quote && (
          <figure className="auth-quote" style={{ margin: 0 }}>
            <p>“{quote.quote}”</p>
            <figcaption className="who">
              <span className="avatar round" aria-hidden="true">{quote.name[0]}</span>
              <div>{quote.name}<span>{quote.role}</span></div>
            </figcaption>
          </figure>
        )}
      </aside>
      <main className="auth-main">
        <div className="auth-card" onSubmitCapture={stop}>
          <Link to="/" className="auth-back"><Icon name="arrowLeft" /> Back to website</Link>
          {closed && (
            <div className={`app-closed${nudge ? ' nudge' : ''}`} key={nudge} role="status">
              <Icon name="info" size={18} />
              <span>Participant accounts open when the programme launches. <Link to="/waitlist?source=account">Join the Waitlist</Link> to hear first.</span>
            </div>
          )}
          {children}
          {/* § 5 DDG / Art. 13 GDPR: Impressum and Privacy Policy reachable from every page, incl. where data is collected */}
          {LEGAL_PAGES.some(isPublished) && (
            <nav className="auth-legal" aria-label="Legal">
              {LEGAL_PAGES.filter(isPublished).map((p) => <Link key={p.path} to={p.path}>{p.label}</Link>)}
            </nav>
          )}
        </div>
      </main>
    </div>
  );
}
