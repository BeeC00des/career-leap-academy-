// Facts used by the Privacy Policy (Datenschutzerklärung, incl. cookies / § 25 TDDDG) and the Impressum (§ 5 DDG).
// Rule from the handoff: never publish placeholders. A page goes live (route + footer link)
// only when every fact it needs below is filled in. Until then it is visible in local dev
// only, marked DRAFT with the list of what's missing.

export const COMPANY = {
  name: 'CareerLeap GbR',
  representatives: ['Solomon Banuba', 'David Yoatse', 'Akua Gyamea Ampem'], // partners who represent the GbR
  address: ['Oberspreestraße 61c', '12439 Berlin', 'Deutschland / Germany'],
  email: 'info@career-leap.academy', // official contact email
  website: 'https://career-leap.academy',
  phone: '',                    // optional: phone number, shown in the Impressum if set
  contactPage: '/help#contact', // second fast, direct contact route besides email (§ 5 (1) no. 2 DDG): our contact page
  register: '',                 // only if registered as eGbR: 'Gesellschaftsregister, Amtsgericht …, GsR …'
  vatId: '',                    // only if one exists: 'DE…'
  contentResponsible: '',       // § 18 (2) MStV: only needed for journalistic-editorial content (e.g. a blog/news); shown if set
  dpo: '',                      // data protection officer, only if one is appointed (§ 38 BDSG); leave empty otherwise
};

// Competent supervisory authority (Berlin, where the GbR is based).
export const AUTHORITY = {
  name: 'Berliner Beauftragte für Datenschutz und Informationsfreiheit',
  address: ['Alt-Moabit 59–61', '10555 Berlin', 'Deutschland / Germany'],
  website: 'https://www.datenschutz-berlin.de',
};

export const PROCESSING = {
  teamEmailProvider: 'Namecheap Private Email (Namecheap, Inc., USA) and Gmail (Google)', // from the domain's MX records + the team Gmail inboxes
  updated: { de: 'Dezember 2026', en: 'December 2026' }, // when this text was last checked against the live setup — update on every change
};

const missing = (pairs) => pairs.filter(([, ok]) => !ok).map(([label]) => label);

export function impressumMissing() {
  return missing([
    ['representing partners', COMPANY.representatives.length > 0],
    ['business address', COMPANY.address.length > 0],
    ['contact email', COMPANY.email],
    ['phone or contact page', COMPANY.phone || COMPANY.contactPage],
  ]);
}

export function privacyMissing() {
  return missing([
    ['controller (representatives + address + email)', COMPANY.representatives.length > 0 && COMPANY.address.length > 0 && COMPANY.email],
    ['team email provider', PROCESSING.teamEmailProvider],
    ['last-checked date', PROCESSING.updated.en],
  ]);
}

export const LEGAL_PAGES = [
  { path: '/privacy', label: 'Privacy Policy', missing: privacyMissing },
  { path: '/impressum', label: 'Impressum', missing: impressumMissing },
];

// Published = complete. In local dev, drafts are also reachable so they can be reviewed.
export const isPublished = (page) => page.missing().length === 0;
export const isReachable = (page) => isPublished(page) || import.meta.env.DEV;
