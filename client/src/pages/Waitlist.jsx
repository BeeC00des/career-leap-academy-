import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import Icon from '../components/Icon.jsx';
import { Alert, SubmitButton } from '../components/FormBits.jsx';
import { api } from '../api.js';
import { SITUATIONS, TRACKS } from '../data/content.js';
import { LEGAL_PAGES, isPublished } from '../data/legal.js';

const POINTS = ['4 Career Tracks', 'Guided Workplace Simulation', 'Feedback + Practical Evidence'];
const AGENDA = [
  { icon: 'compass', title: 'The four Career Tracks', text: 'What each track involves and which one fits your background.' },
  { icon: 'tasks', title: 'How the simulation works', text: 'Realistic workplace briefs, tasks, reviews and feedback.' },
  { icon: 'message', title: 'Your questions', text: 'Anything about the programme, cohorts and next steps.' },
];
const SUGGESTIONS = ['How does the workplace simulation work?', 'Which Career Track suits my background?', 'When does the next cohort start?'];
const NEXT_STEPS = ['We read your request and any question you added.', 'We email you with Info Session details.', 'Join the waitlist whenever you’re ready.'];

/** One-line question field with a dropdown of suggested questions; people can pick one or type their own. */
function QuestionInput({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const q = value.trim().toLowerCase();
  const list = SUGGESTIONS.filter((x) => !q || x.toLowerCase().includes(q) && x.toLowerCase() !== q);
  useEffect(() => {
    const close = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const pick = (x) => { onChange(x); setOpen(false); setActive(-1); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && open && active >= 0 && list[active]) { e.preventDefault(); pick(list[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };
  const show = open && list.length > 0;
  return (
    <div className="combo" ref={box}>
      <div className="input-icon"><Icon name="message" />
        <input id="message" className="input" role="combobox" aria-expanded={show} aria-controls="message-list" aria-autocomplete="list" autoComplete="off"
          maxLength={1000} placeholder="Pick a question or type your own" value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKey} />
        <button type="button" className="combo-toggle" tabIndex={-1} aria-label="Show suggested questions" onClick={() => setOpen((o) => !o)}>
          <Icon name="chevronDown" size={16} />
        </button>
      </div>
      {show && (
        <ul className="combo-list" id="message-list" role="listbox">
          {list.map((x, i) => (
            <li key={x} role="option" aria-selected={i === active} className={i === active ? 'on' : ''}
              onPointerDown={(e) => { e.preventDefault(); pick(x); }}>
              <Icon name="sparkle" size={14} />{x}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


/** Career Track picker as icon cards (radio group). */
function TrackCards({ value, onChange }) {
  const opts = [...TRACKS.map((t) => [t.id, t.name, t.icon]), ['unsure', 'Not sure yet', 'sparkle']];
  return (
    <fieldset className="field chips-field">
      <legend>Career Track</legend>
      <div className="track-pick" role="radiogroup">
        {opts.map(([v, name, icon], i) => (
          <label key={v} className={`tp${value === v ? ' on' : ''}${v === 'unsure' ? ' tp-wide' : ''}`} style={{ '--i': i }}>
            <input type="radio" name="track" value={v} checked={value === v} onChange={() => onChange(v)} />
            <span className="tp-ic"><Icon name={icon} size={18} /></span>
            <span className="tp-txt"><strong>{name}</strong></span>
            <span className="tp-check" aria-hidden="true"><Icon name="check" size={12} /></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
const PRIVACY_LIVE = isPublished(LEGAL_PAGES[0]);

// Mirrors the server's syntax check (the server also verifies the domain can receive mail).
const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

const COPY = {
  waitlist: {
    tab: 'Join the Waitlist — CareerLeap Academy',
    side: 'Practise professional work. Build evidence you can explain.',
    sideText: 'Join the waitlist for the next CareerLeap cohort. We’ll let you know when applications open.',
    h1: 'Join the Waitlist',
    sub: 'No commitment. We’ll let you know when applications open.',
    button: 'Join the Waitlist',
    doneTitle: 'You’re on the waitlist',
    done: (email) => `We’ll email ${email} when applications for the next cohort open.`,
  },
  'info-session': {
    tab: 'Request an Info Session — CareerLeap Academy',
    side: 'Want to learn more before you join?',
    sideText: 'Request an Info Session and we’ll get in touch with details about the programme and how the workplace simulation works.',
    h1: 'Request an Info Session',
    sub: 'Takes a minute. We’ll email you the details.',
    button: 'Request an Info Session',
    doneTitle: 'Request received',
    done: (email) => `We’ll email ${email} with Info Session details.`,
  },
};

export default function Waitlist({ type = 'waitlist' }) {
  const c = COPY[type];
  const isInfo = type === 'info-session';
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    track: TRACKS.some((t) => t.id === params.get('track')) ? params.get('track') : 'unsure',
    situation: '',
    message: '',
    consent: false,
    website: '', // honeypot
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [doneEmail, setDoneEmail] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  useEffect(() => { document.title = c.tab; }, [c.tab]);
  useEffect(() => { setDoneEmail(''); setError(''); }, [type]);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) return setError('Please enter your name.');
    if (!EMAIL_RE.test(email) || email.includes('..')) return setError('Enter a valid email address, like name@gmail.com.');
    if (!form.consent) return setError('Please agree to be contacted about CareerLeap.');
    setLoading(true);
    try {
      await api('/waitlist', {
        method: 'POST',
        body: { ...form, type, email, name: form.name.trim(), situation: form.situation || 'other', source: params.get('source') || '' },
      });
      setDoneEmail(email);
    } catch (err) {
      setError(err.status === 429 ? 'Too many attempts. Please try again in a few minutes.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  if (doneEmail) {
    return (
      <AuthLayout title={c.side} text={c.sideText} {...(isInfo ? { agenda: AGENDA, variant: 'info' } : { points: POINTS })}>
        <div className="auth-icon"><Icon name="checkCircle" /></div>
        <h1>{c.doneTitle}</h1>
        <p className="sub">Thank you, {form.name.trim().split(' ')[0]}. {c.done(doneEmail)}</p>
        {isInfo && (
          <ol className="next-steps">
            <li className="muted-h">What happens next</li>
            {NEXT_STEPS.map((t, i) => <li key={t} style={{ '--i': i }}><span>{i + 1}</span>{t}</li>)}
          </ol>
        )}
        <Link to="/" className="btn btn-primary btn-block">Back to website</Link>
        {type === 'waitlist'
          ? <p className="auth-foot">Want to learn more first? <Link to="/info-session?source=waitlist-done">Request an Info Session</Link></p>
          : <p className="auth-foot">Ready now? <Link to="/waitlist?source=info-done">Join the Waitlist</Link></p>}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={c.side} text={c.sideText} {...(isInfo ? { agenda: AGENDA, variant: 'info' } : { points: POINTS })}>
      {isInfo && <span className="eyebrow-pill"><span className="pulse-dot" aria-hidden="true" /><Icon name="calendar" size={14} /> Info Session</span>}
      <h1>{c.h1}</h1>
      <p className="sub">{c.sub}</p>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Alert>{error}</Alert>
                <div className={isInfo ? 'field-row' : 'contents'}>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <div className="input-icon"><Icon name="user" />
          <input id="name" className="input" placeholder="Jane Doe" autoComplete="name" value={form.name} onChange={set('name')} required maxLength={120} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <div className="input-icon"><Icon name="mail" />
          <input id="email" type="email" className="input" placeholder="name@gmail.com" autoComplete="email" value={form.email} onChange={set('email')} required />
          </div>
        </div>
        </div>
        {isInfo ? (
          <>
            <TrackCards value={form.track} onChange={(v) => setForm((f) => ({ ...f, track: v }))} />
            <div className="field">
              <label htmlFor="situation">You are… <span className="muted">(optional)</span></label>
              <div className="input-icon"><Icon name="users" />
                <select id="situation" className={`input${form.situation ? '' : ' is-empty'}`} value={form.situation} onChange={set('situation')}>
                  <option value="">Select…</option>
                  {SITUATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="message">Your question… <span className="muted">(optional)</span></label>
              <QuestionInput value={form.message} onChange={(v) => setForm((f) => ({ ...f, message: v }))} />
            </div>
          </>
        ) : (
          <>
            <div className="field">
              <label htmlFor="track">Career Track you’re interested in</label>
              <div className="input-icon"><Icon name="compass" />
                <select id="track" className="input" value={form.track} onChange={set('track')}>
                  {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  <option value="unsure">Not sure yet</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="situation">Which best describes you? <span className="muted">(optional)</span></label>
              <div className="input-icon"><Icon name="users" />
                <select id="situation" className={`input${form.situation ? '' : ' is-empty'}`} value={form.situation} onChange={set('situation')}>
                  <option value="">Select…</option>
                  {SITUATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
          </>
        )}
        {/* Honeypot: hidden from people, tempting to bots. */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
        </div>
        <label className="check consent">
          <input type="checkbox" checked={form.consent} onChange={set('consent')} />
          <span>
            {isInfo
              ? 'CareerLeap may email me about my request and upcoming cohorts. Unsubscribe any time.'
              : 'I agree that CareerLeap may email me about the waitlist and upcoming cohorts. I can unsubscribe at any time.'}
            {PRIVACY_LIVE && <> See our <Link className="link" to="/privacy" target="_blank">Privacy Policy</Link>.</>}
          </span>
        </label>
        <SubmitButton loading={loading}>{c.button} <Icon name="arrowRight" /></SubmitButton>
      </form>
      <p className="auth-foot">
        {type === 'waitlist'
          ? <>Want to learn more first? <Link to="/info-session">Request an Info Session</Link></>
          : <>Ready to join? <Link to="/waitlist">Join the Waitlist</Link></>}
      </p>
    </AuthLayout>
  );
}
