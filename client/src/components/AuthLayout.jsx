import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { TESTIMONIALS } from '../data/content.js';

/** Split-screen layout shared by the waitlist form and the (currently disabled) auth pages. */
export default function AuthLayout({ children, title, text, quote = TESTIMONIALS[0] }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo light />
        <div>
          <h2>{title || 'Work you can explain, not simply list.'}</h2>
          <p>{text || 'Practise professional work through workplace simulation and build evidence you can use in applications and interviews.'}</p>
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
        <div className="auth-card">
          <Link to="/" className="auth-back"><Icon name="arrowLeft" /> Back to website</Link>
          {children}
        </div>
      </main>
    </div>
  );
}
