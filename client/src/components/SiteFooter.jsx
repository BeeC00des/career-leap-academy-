import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { LINKS, SOCIALS } from '../data/content.js';
import { LEGAL_PAGES, isPublished } from '../data/legal.js';

/** Site footer, shared by the homepage and the policy pages. Links use "/#…" so they work from any page. */
export default function SiteFooter() {
  const about = LINKS.about || '/#about';
  // Only finished pages are linked. Drafts stay reachable by URL in local dev (see data/legal.js).
  const legal = LEGAL_PAGES.filter(isPublished);
  // Columns rise in once the footer scrolls into view.
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('in'); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <footer className="footer footer-anim" ref={ref}>
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p className="tagline">CareerLeap is a Germany-based workplace-simulation and career development academy helping people move from learning skills to practising professional work and building evidence they can explain to employers.</p>
          </div>
          <div>
            <h5>Explore</h5>
            <ul>
              <li><a href="/#how">How It Works</a></li>
              <li><a href="/#tracks">Career Tracks</a></li>
              <li><a href="/#stories">Stories</a></li>
            </ul>
          </div>
          <div>
            <h5>CareerLeap</h5>
            <ul>
              <li><a href={about}>About</a></li>
              {LINKS.partners && <li><a href={LINKS.partners}>For Partners</a></li>}
              {LINKS.contact && <li><a href={LINKS.contact}>Contact</a></li>}
              <li><Link to="/waitlist?source=footer">Join the Waitlist</Link></li>
              <li><Link to="/info-session?source=footer">Request an Info Session</Link></li>
            </ul>
          </div>
          <div>
            <h5>Support</h5>
            <ul>
              <li><Link to="/help">Help Center</Link></li>
              <li><Link to="/help#contact">Contact Us</Link></li>
              {legal.map((p) => <li key={p.path}><Link to={p.path}>{p.label}</Link></li>)}
            </ul>
          </div>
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
  );
}
