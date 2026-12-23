import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { APP_ENABLED } from '../config.js';
import { DIFFERENT, LINKS, PILOT, SOCIALS, STEPS, TESTIMONIALS, TRACKS } from '../data/content.js';

const WAITLIST = '/waitlist';
const INFO_SESSION = '/info-session';
const ABOUT = LINKS.about || '#about';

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

/* Hero visual: Brief received → Task in progress → Submit for review → Feedback received → Improve */
const FLOW = [
  ['Brief received', 'done'],
  ['Task in progress', 'done'],
  ['Submit for review', 'now'],
  ['Feedback received', ''],
  ['Improve', ''],
];

function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <div className="mock-card mock-main">
        <div className="mock-head">
          <span className="avatar">JD</span>
          <div><div className="mock-name">Junior Data Analyst</div><div className="mock-sub">Data, BI &amp; AI Productivity</div></div>
        </div>
        <div className="mock-box mock-task">
          <div>
            <div className="mock-label">Task</div>
            <div className="mock-task-title">KPI dashboard draft</div>
          </div>
          <span className="pill amber">In Review</span>
        </div>
        <div className="milestones mock-flow">
          {FLOW.map(([label, state]) => (
            <div className={`ms ${state}`} key={label}>
              <span className="b">{state === 'done' && <Icon name="check" />}</span>
              <div><strong>{label}</strong></div>
            </div>
          ))}
        </div>
      </div>
      <div className="mock-card mock-accent">
        <div className="row">
          <div className="k">Status</div>
          <div className="v">In Review</div>
        </div>
        <div className="row foot"><span>CAREERLEAP</span><span>Do → Review → Improve</span></div>
      </div>
      <div className="mock-card mock-float">
        <span className="icon-tile"><Icon name="checkCircle" /></span>
        <div><div className="mock-name">Feedback received</div><div className="mock-sub">KPI dashboard draft</div></div>
      </div>
    </div>
  );
}

export default function Landing() {
  useReveal();
  useEffect(() => { document.title = 'CareerLeap Academy — Workplace simulation & career development'; }, []);
  const legal = [['Privacy', LINKS.privacy], ['Cookie Policy', LINKS.cookies], ['Impressum', LINKS.impressum]].filter(([, h]) => h);

  return (
    <>
      <Nav />

      {/* 02 — HERO */}
      <section className="hero">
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
      <section className="band-dark" id="how">
        <div className="container">
          <span className="eyebrow light">How the simulation works</span>
          <h2 className="h2 reveal">How the CareerLeap workplace simulation works.</h2>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div className="step reveal" key={s.title}>
                <div className="num">{i + 1}</div>
                <div className="step-label">{s.label}</div>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <div className="loop reveal" aria-label="Do, Review, Improve">
            <span>Do</span><Icon name="arrowRight" /><span>Review</span><Icon name="arrowRight" /><span>Improve</span>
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
              <Link to={`${WAITLIST}?track=${t.id}&source=track-${t.id}`} className={`track reveal${i === 1 ? ' featured' : ''}`} key={t.id}>
                <div className="track-top">
                  <div>
                    <h3>{t.name}</h3>
                    <p className="track-purpose">{t.purpose}</p>
                  </div>
                  <span className={i === 1 ? '' : 'icon-tile'}><Icon name={t.icon} size={20} /></span>
                </div>
                <div className="tags">{t.tags.map((g) => <span className="tag" key={g}>{g}</span>)}</div>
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
              <div className={`why-item reveal${i === 0 ? ' core' : ''}`} key={d.title}>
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
            {TESTIMONIALS.map((t) => (
              <figure className="quote reveal" key={t.name} style={{ margin: 0 }}>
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
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Logo />
              <p className="tagline">CareerLeap is a Germany-based workplace-simulation and career development academy helping people move from learning skills to practising professional work and building evidence they can explain to employers.</p>
            </div>
            <div>
              <h5>Explore</h5>
              <ul>
                <li><a href="#how">How It Works</a></li>
                <li><a href="#tracks">Career Tracks</a></li>
                <li><a href="#stories">Stories</a></li>
                <li><Link to={`${INFO_SESSION}?source=footer`}>Info Session</Link></li>
              </ul>
            </div>
            <div>
              <h5>CareerLeap</h5>
              <ul>
                <li><a href={ABOUT}>About</a></li>
                {LINKS.partners && <li><a href={LINKS.partners}>For Partners</a></li>}
                {LINKS.contact && <li><a href={LINKS.contact}>Contact</a></li>}
                <li><Link to={`${WAITLIST}?source=footer`}>Join the Waitlist</Link></li>
              </ul>
            </div>
            {legal.length > 0 && (
              <div><h5>Legal</h5><ul>{legal.map(([l, h]) => <li key={l}><a href={h}>{l}</a></li>)}</ul></div>
            )}
            {SOCIALS.length > 0 && (
              <div>
                <h5>Follow us</h5>
                <div className="socials">
                  {SOCIALS.map((s) => <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noreferrer"><Icon name={s.icon} /></a>)}
                </div>
              </div>
            )}
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} CareerLeap Academy. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
