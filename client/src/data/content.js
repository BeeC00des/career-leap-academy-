// Homepage copy — source of truth: "CareerLeap Academy — Homepage Final Locked Content".
// Implement as written. If wording must change for a technical reason, flag it before publishing.

export const TRACKS = [
  { id: 'data', name: 'Data, BI & AI Productivity', icon: 'chart', purpose: 'Turn data into decisions.',
    tags: ['SQL', 'Power BI', 'Data Preparation', 'AI Productivity'] },
  { id: 'it', name: 'IT Systems Administration', icon: 'server', purpose: 'Support the systems people rely on.',
    tags: ['Microsoft 365', 'PowerShell', 'Identity & Access', 'User Support'] },
  { id: 'product', name: 'Product, Project & Business Operations', icon: 'layers', purpose: 'Turn requirements into organised delivery.',
    tags: ['Requirements', 'Backlogs', 'Process Improvement', 'Delivery'] },
  { id: 'marketing', name: 'Digital Marketing & Growth', icon: 'megaphone', purpose: 'Turn audience insight into measurable action.',
    tags: ['Audience Research', 'Content', 'Campaigns', 'Analytics'] },
];

export const STEPS = [
  { label: 'Start', title: 'Choose your Career Track', text: 'Choose a professional direction and receive a realistic workplace brief.' },
  { label: 'Work', title: 'Complete practical tasks', text: 'Apply your knowledge to professional deliverables and collaborate where required.' },
  { label: 'Review', title: 'Receive feedback and improve', text: 'Submit or present your work, receive questions and feedback, then strengthen the result.' },
  { label: 'Prove', title: 'Build career evidence', text: 'Capture the problem you worked on, what you contributed, the decisions you made, the feedback you received and how your work improved.' },
];

export const DIFFERENT = [
  { icon: 'briefcase', title: 'Workplace simulation', text: 'Practise realistic professional work in a structured environment before you need to explain that experience in an application or interview.' },
  { icon: 'users', title: 'Connected teamwork', text: 'Work within your Career Track while coordinating with others across the wider simulation.' },
  { icon: 'message', title: 'Feedback and iteration', text: 'Submit work, receive questions and feedback, then improve it.' },
  { icon: 'award', title: 'Career evidence', text: 'Build examples that show the problem you worked on, what you contributed, the decisions you made, the feedback you received and how your work improved.' },
];

export const PILOT = { joined: 5, completed: 3, withdrew: 2 };

// Homepage: Prince and Deborah only. Add `photo` (approved image URL) to replace the initials.
export const TESTIMONIALS = [
  { name: 'Prince', role: 'IT Systems Administration · Pilot Participant',
    quote: 'The CareerLeap IT Systems Administration Pilot took me beyond theory — building real automation tools gave me the hands-on confidence and proof of skill I needed to move my career forward.' },
  { name: 'Deborah', role: 'IT Systems Administration · Pilot Participant',
    quote: 'The most valuable part was the career advice and job-seeking support — I gained real insights into the German job market.' },
];

export const SITUATIONS = [
  ['student', 'Student'],
  ['graduate', 'Graduate'],
  ['career-changer', 'Career changer'],
  ['early-career', 'Early-career professional'],
  ['other', 'Other'],
];

// Links that need a live destination. `null` hides the link until the page exists
// (per the handoff: no filler links). Fill these in as pages go live.
export const LINKS = {
  pilotStory: null, // "Read the Pilot Story"
  about: null,
  partners: null,
  contact: null,
};
// Privacy Policy, Cookie Policy and Impressum: see data/legal.js (published automatically once complete).

// Only active CareerLeap social accounts, e.g. { label: 'LinkedIn', icon: 'linkedin', href: 'https://…' }.
export const SOCIALS = [];
