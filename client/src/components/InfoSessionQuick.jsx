import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { api } from '../api.js';
import { LEGAL_PAGES, isPublished } from '../data/legal.js';

// Same syntax check as the full form (the server also verifies the domain can receive mail).
const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const PRIVACY_LIVE = isPublished(LEGAL_PAGES[0]);

/**
 * Short "Request an Info Session" form (name, email, consent) used on the homepage and in the footer.
 * Sends the same request as /info-session; the full page stays available for track + question.
 * variant: 'band' (homepage, wide card) | 'footer' (compact, stacked)
 */
export default function InfoSessionQuick({ source, variant = 'band' }) {
  const [form, setForm] = useState({ name: '', email: '', consent: false, website: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const id = (k) => `iq-${variant}-${k}`;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) return setError('Please enter your name.');
    if (!EMAIL_RE.test(email) || email.includes('..')) return setError('Enter a valid email address, like name@gmail.com.');
    if (!form.consent) return setError('Please tick the box so we can email you.');
    setLoading(true);
    try {
      await api('/waitlist', {
        method: 'POST',
        body: { ...form, type: 'info-session', email, name: form.name.trim(), track: 'unsure', situation: 'other', message: '', source },
      });
      setDone(email);
    } catch (err) {
      setError(err.status === 429 ? 'Too many attempts. Please try again in a few minutes.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  const submit = (
    <button className="btn btn-primary iq-btn" disabled={loading}>
      {loading ? 'Sending…' : <>Request an Info Session <Icon name="arrowRight" /></>}
    </button>
  );

  const head = (
    <div className="iq-head">
      <span className="iq-ic"><Icon name="calendar" size={20} /></span>
      <div>
        <h3>{variant === 'footer' ? 'Request an Info Session' : 'Want to learn more first?'}</h3>
        <p>{variant === 'footer' ? 'We’ll email you the details.' : 'Request an Info Session and we’ll email you the details. Takes a minute.'}</p>
      </div>
    </div>
  );

  return (
    <div className={`iq iq-${variant}`}>
      {head}
      {done ? (
        <div className="iq-done" role="status">
          <Icon name="checkCircle" size={20} />
          <span>Thank you, {form.name.trim().split(' ')[0]}. We’ll email <strong>{done}</strong> with Info Session details.</span>
        </div>
      ) : (
        <form className="iq-form" onSubmit={onSubmit} noValidate>
          <div className="iq-row">
            <label className="sr-only" htmlFor={id('name')}>Full name</label>
            <div className="input-icon"><Icon name="user" />
              <input id={id('name')} className="input" placeholder="Full name" autoComplete="name" maxLength={120} value={form.name} onChange={set('name')} />
            </div>
            <label className="sr-only" htmlFor={id('email')}>Email address</label>
            <div className="input-icon"><Icon name="mail" />
              <input id={id('email')} type="email" className="input" placeholder="Email address" autoComplete="email" value={form.email} onChange={set('email')} />
            </div>
            {variant !== 'footer' && submit}
          </div>
          {/* Honeypot: hidden from people, tempting to bots. */}
          <div className="hp" aria-hidden="true">
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
          </div>
          <label className="iq-consent">
            <input type="checkbox" checked={form.consent} onChange={set('consent')} />
            <span>
              CareerLeap may email me about my request and upcoming cohorts. Unsubscribe any time.
              {PRIVACY_LIVE && <> See our <Link to="/privacy">Privacy Policy</Link>.</>}
            </span>
          </label>
          {variant === 'footer' && submit}
          {error && <p className="iq-error" role="alert"><Icon name="alert" size={14} />{error}</p>}
          <Link className="iq-more" to={`/info-session?source=${source}-more`}>Add your Career Track or a question <Icon name="arrowRight" size={14} /></Link>
        </form>
      )}
    </div>
  );
}
