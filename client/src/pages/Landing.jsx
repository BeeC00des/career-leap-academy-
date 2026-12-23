import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { APP_ENABLED } from '../config.js';
import { DIFFERENT, LINKS, PILOT, STEPS, TESTIMONIALS, TRACKS } from '../data/content.js';

const WAITLIST = '/waitlist';
const INFO_SESSION = '/info-session';
const ABOUT = LINKS.about || '#about';
const STEP_ICONS = ['compass', 'tasks', 'message', 'award'];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/* 01 — HEADER */
function Nav() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const links = [['#how', 'How It Works'], ['#tracks', 'Career Tracks'], ['#stories', 'Stories'], [ABOUT, 'About']];
  // Login is shown only while the participant web app is switched on.
  const login = APP_ENABLED && (user
    ? <Link to="/dashboard" className="nav-login">Dashboard</Link>
    : <Link to="/login" className="nav-login">Log in</Link>);
  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Primary">
          {links.map(([h, l]) => <a key={l} href={h}>{l}</a>)}
        </nav>
        <div className="nav-cta">
          {login}
          <Link to={`${WAITLIST}?source=header`} className="btn btn-primary btn-sm">Join the Waitlist</Link>
        </div>
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      <div className={`mobile-menu${open ? ' open' : ''}`}>
        {links.map(([h, l]) => <a key={l} href={h} onClick={() => setOpen(false)}>{l}</a>)}
        {login}
        <Link to={`${WAITLIST}?source=header`} className="btn btn-primary">Join the Waitlist</Link>
      </div>
    </header>
  );
}

/* Hero visual: the simulation loop plays through
   Brief received → Task in progress → Submit for review → Feedback received → Improve.
   The status text slides to each new stage (Material 3 emphasized-decelerate). Visitors who
   prefer reduced motion see a still frame at "In Review". */
const FLOW = ['Brief received', 'Task in progress', 'Submit for review', 'Feedback received', 'Improve'];
const STATUS = [
  ['Brief received', 'navy'],
  ['In progress', 'teal'],
  ['In Review', 'amber'],
  ['Feedback received', 'green'],
  ['Improving', 'teal'],
];
const STILL = 2;
const STEP_MS = 2200;

function useStage() {
  const [stage, setStage] = useState(STILL);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    setStage(0);
    let n = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      n = (n + 1) % (FLOW.length + 1); // one extra beat on "Improve" before the loop restarts
      setStage(Math.min(n, FLOW.length - 1));
    }, STEP_MS);
    return () => clearInterval(id);
  }, []);
  return stage;
}

function HeroVisual() {
  const stage = useStage();
  const [status, tone] = STATUS[stage];
  const pct = Math.round(((stage + 1) / FLOW.length) * 100);
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="mock-card mock-main">
        <div className="mock-head">
          <span className="avatar">JD</span>
          <div><div className="mock-name">Junior Data Analyst</div><div className="mock-sub">Data, BI &amp; AI Productivity</div></div>
        </div>
        <div className="mock-box mock-task">
          <div className="mock-task-top">
            <div>
              <div className="mock-label">Task</div>
              <div className="mock-task-title">KPI dashboard draft</div>
            </div>
            <span className={`pill ${tone} swap-wrap`}><span key={status} className="swap">{status}</span></span>
          </div>
          <div className="mock-progress">
            <div className="progress"><span style={{ width: `${pct}%` }} /></div>
            <span className="mock-step">Step <span key={stage} className="swap">{stage + 1}</span> of {FLOW.length}</span>
          </div>
        </div>
        <div className="milestones mock-flow">
          {FLOW.map((label, i) => {
            const state = i < stage ? 'done' : i === stage ? 'now' : '';
            return (
              <div className={`ms ${state}`} key={label}>
                <span className="b">{state === 'done' && <Icon name="check" />}</span>
                <div><strong>{label}</strong></div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mock-card mock-accent">
        <div className="row">
          <div className="k">Status</div>
          <div className="v swap-wrap"><span key={status} className="swap">{status}</span></div>
        </div>
        <div className="row foot"><span>CAREERLEAP</span><span>Do → Review → Improve</span></div>
      </div>
      <div className={`mock-card mock-float${stage >= 3 ? ' show' : ''}`}>
        <span className="icon-tile"><Icon name="checkCircle" /></span>
        <div><div className="mock-name">Feedback received</div><div className="mock-sub">KPI dashboard draft</div></div>
      </div>
    </div>
  );
}

// Moves the soft spotlight on a track card to follow the pointer.
function trackGlow(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export default function Landing() {
  useReveal();
  useEffect(() => { document.title = 'CareerLeap Academy — Workplace simulation & career development'; }, []);

  return (
    <>
      <Nav />

      {/* 02 — HERO */}
      <section className="hero hero-enter">
        <div className="container hero-grid">
          <div>
            <h1 className="h1 hero-title">
              Practise professional work through workplace simulation. <span className="accent">Build evidence you can explain.</span>
            </h1>
            <p className="lead">CareerLeap helps students, graduates, career changers and early-career professionals turn what they know into practical experience through structured workplace simulation.</p>
            <p className="lead lead-2">Choose a Career Track, complete realistic professional tasks, collaborate with others, receive feedback and build evidence you can use in applications and interviews.</p>
            <div className="hero-actions">
              <Link to={`${WAITLIST}?source=hero`} className="btn btn-primary">Join the Waitlist <Icon name="arrowUpRight" /></Link>
              <a href="#tracks" className="btn btn-outline">Explore Career Tracks</a>
            </div>
            <p className="hero-note">No commitment. We’ll let you know when applications open.</p>
            <div className="badges">
              <span className="badge"><span className="dot" />4 Career Tracks</span>
              <span className="badge"><span className="dot" />Guided Workplace Simulation</span>
              <span className="badge"><span className="dot" />Feedback + Practical Evidence</span>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* 03 — CAREER GAP */}
      <div className="overlap-bg">
        <div className="container overlap">
          <div className="feature-card gap reveal" id="about">
            <div>
              <span className="eyebrow">Why CareerLeap</span>
              <h2 className="h2">Knowing the skill is only part of the story.</h2>
            </div>
            <div className="gap-copy">
              <p>A degree, certificate or course can show what you have learned. But employers also want to understand how you apply that knowledge, solve problems, work with others, communicate and respond to feedback.</p>
              <p>CareerLeap bridges that gap through workplace simulation—giving you a structured environment to practise professional work and build examples you can later use in applications and interviews.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 04 — HOW IT WORKS */}
      <section className="band-dark how" id="how">
        <div className="container">
          <div className="how-head">
            <div>
              <span className="eyebrow light">How the simulation works</span>
              <h2 className="h2 reveal">How the CareerLeap workplace simulation works.</h2>
            </div>
            <div className="loop reveal" aria-label="Do, Review, Improve" style={{ '--i': 1 }}>
              {['Do', 'Review', 'Improve'].map((w, k) => (
                <span className="loop-item" key={w} style={{ '--k': k }}>
                  {k > 0 && <Icon name="arrowRight" />}<span className="loop-word">{w}</span>
                </span>
              ))}
            </div>
          </div>
          <ol className="timeline reveal">
            <span className="tl-rail" aria-hidden="true"><span className="tl-fill" /></span>
            {STEPS.map((s, i) => (
              <li className="tl-step" key={s.title} style={{ '--i': i }}>
                <div className="tl-node" aria-hidden="true">
                  <Icon name={STEP_ICONS[i]} size={20} />
                </div>
                <div className="tl-body">
                  <div className="step-label"><span className="tl-num">{String(i + 1).padStart(2, '0')}</span> {s.label}</div>
                  <h4>{s.title}</h4>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="info-cta info-cta-dark reveal">
            <span className="info-cta-ic"><Icon name="calendar" size={20} /></span>
            <p><strong>Want to see how it works for you?</strong> Request an Info Session and we’ll email you the details.</p>
            <Link to="/info-session?source=how" className="btn btn-primary">Request an Info Session <Icon name="arrowRight" /></Link>
          </div>
        </div>
      </section>

      {/* 05 — CAREER TRACKS */}
      <section className="section section-white" id="tracks">
        <div className="container">
          <div className="section-head center reveal">
            <span className="eyebrow">Career Tracks</span>
            <h2 className="h2">Four professional tracks.<br />One connected workplace simulation.</h2>
            <p className="lead">Choose the professional direction you want to practise while collaborating with other teams across the wider CareerLeap simulation.</p>
          </div>
          <div className="tracks-grid">
            {TRACKS.map((t, i) => (
              <Link to={`${WAITLIST}?track=${t.id}&source=track-${t.id}`} className={`track reveal${i === 1 ? ' featured' : ''}`} key={t.id} style={{ '--i': i }} onPointerMove={trackGlow}>
                <span className="track-glow" aria-hidden="true" />
                <div className="track-top">
                  <div>
                    <h3>{t.name}</h3>
                    <p className="track-purpose">{t.purpose}</p>
                  </div>
                  <span className={i === 1 ? '' : 'icon-tile'}><Icon name={t.icon} size={20} /></span>
                </div>
                <div className="tags">{t.tags.map((g, k) => <span className="tag" key={g} style={{ '--t': k }}>{g}</span>)}</div>
                <div className="track-foot"><span>View Track</span><span className="arrow-btn"><Icon name="arrowRight" /></span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 06 — WHY CAREERLEAP IS DIFFERENT */}
      <section className="section" id="why">
        <div className="container why">
          <div className="why-head reveal">
            <span className="eyebrow">Why CareerLeap</span>
            <h2 className="h2">Built around workplace simulation, feedback and evidence.</h2>
            <p className="why-statement">Work you can explain, not simply list.</p>
          </div>
          <div className="why-list">
            {DIFFERENT.map((d, i) => (
              <div className={`why-item reveal${i === 0 ? ' core' : ''}`} key={d.title} style={{ '--i': i }}>
                <span className="icon-tile"><Icon name={d.icon} /></span>
                <div>
                  <h4>{d.title}</h4>
                  <p>{d.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 07 — FIRST PILOT */}
      <section className="section section-white" id="pilot">
        <div className="container pilot">
          <div className="reveal">
            <span className="eyebrow">First Pilot</span>
            <h2 className="h2">Our first pilot helped us improve the model.</h2>
          </div>
          <div className="pilot-body reveal">
            <dl className="pilot-stats">
              <div><dt>Joined</dt><dd>{PILOT.joined}</dd></div>
              <div><dt>Completed</dt><dd>{PILOT.completed}</dd></div>
              <div><dt>Withdrew</dt><dd>{PILOT.withdrew}</dd></div>
            </dl>
            <p>We ran our first IT Systems Administration pilot with five participants. Three completed the pilot and two withdrew.</p>
            <p>We used what we learned to strengthen onboarding, expectations, communication, documentation and participant accountability.</p>
            <p className="pilot-note">Completion refers to participation in the pilot, not employment or placement outcomes.</p>
            {LINKS.pilotStory && (
              <a href={LINKS.pilotStory} className="btn btn-outline">Read the Pilot Story <Icon name="arrowRight" /></a>
            )}
          </div>
        </div>
      </section>

      {/* 08 — PARTICIPANT STORIES */}
      <section className="section" id="stories">
        <div className="container">
          <div className="section-head center reveal">
            <h2 className="h2">What pilot participants valued</h2>
          </div>
          <div className="testimonials">
            {TESTIMONIALS.map((t, i) => (
              <figure className="quote reveal" key={t.name} style={{ margin: 0, '--i': i }}>
                <blockquote>{t.quote}</blockquote>
                <figcaption className="who">
                  {t.photo
                    ? <img className="avatar round" src={t.photo} alt="" width="38" height="38" />
                    : <span className="avatar round" aria-hidden="true">{t.name[0]}</span>}
                  <div><div className="mock-name">{t.name}</div><div className="mock-sub">{t.role}</div></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 09 — FINAL CTA */}
      <section className="cta-wrap section-white">
        <div className="container">
          <div className="cta reveal">
            <div>
              <span className="eyebrow light">Next cohort</span>
              <h2 className="h2">Ready to build evidence of how you work?</h2>
              <p>Join the waitlist for the next CareerLeap cohort, or request an Info Session if you want to learn more about the programme.</p>
            </div>
            <div className="cta-actions">
              <Link to={`${WAITLIST}?source=cta`} className="btn btn-primary">Join the Waitlist</Link>
              <Link to={`${INFO_SESSION}?source=cta`} className="btn btn-ghost-light">Request an Info Session</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10 — FOOTER */}
      <SiteFooter />
    </>
  );
}
