import { Link } from 'react-router-dom';

/**
 * CareerLeap logo lockup: the official C-arrow mark (image, from the brand logo) plus a live
 * wordmark — "Career" in logo navy, "Leap" in logo cyan. Live text stays crisp at any size and
 * can switch to light colours on dark backgrounds, where the navy wordmark artwork would vanish.
 * The full artwork (mark above wordmark) is at /brand/careerleap-logo.webp for light backgrounds.
 */
export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`logo${light ? ' light' : ''}`} aria-label="CareerLeap home">
      <img className="logo-img" src="/brand/careerleap-mark.webp" alt="" width="50" height="34" decoding="async" />
      <span className="logo-word" aria-hidden="true"><span className="w1">Career</span><span className="w2">Leap</span></span>
    </Link>
  );
}
