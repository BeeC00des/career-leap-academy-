import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { Alert, PasswordInput, PasswordMeter, SubmitButton } from '../components/FormBits.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { TRACKS } from '../data/content.js';

// Mirrors the server's syntax check (server also verifies the domain can receive mail).
const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: params.get('email') || '',
    password: '',
    track: TRACKS.some((t) => t.id === params.get('track')) ? params.get('track') : 'data',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) return setError('Please enter your name.');
    if (!EMAIL_RE.test(email) || email.includes('..')) return setError('Enter a valid email address, like name@gmail.com.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setLoading(true);
    try {
      await register({ ...form, name: form.name.trim(), email });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout app title="Practise professional work. Build evidence you can explain." text="Create your CareerLeap account, choose a Career Track and work through realistic professional tasks with feedback.">
      <h1>Create your account</h1>
      <p className="sub">Set up your account in under a minute.</p>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Alert>{error}</Alert>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" className="input" placeholder="Jane Doe" autoComplete="name" value={form.name} onChange={set('name')} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" className="input" placeholder="name@gmail.com" autoComplete="email" value={form.email} onChange={set('email')} required />
        </div>
        <div className="field">
          <label htmlFor="track">Career track</label>
          <select id="track" className="input" value={form.track} onChange={set('track')}>
            {TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set('password')} />
          <PasswordMeter value={form.password} />
        </div>
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
      <p className="auth-foot">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}
