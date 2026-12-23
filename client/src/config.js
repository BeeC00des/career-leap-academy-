// The participant web app (login, sign-up, dashboard) is kept in the codebase but switched off
// until launch. Set VITE_APP_ENABLED=true (Vercel env var / client/.env) and APP_ENABLED=true
// on the server to bring it back. While off, the site is the landing page + waitlist only.
export const APP_ENABLED = import.meta.env.VITE_APP_ENABLED === 'true';
