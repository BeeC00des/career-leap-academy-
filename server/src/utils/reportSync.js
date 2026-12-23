// Sends each waitlist / info-session submission to a Google Apps Script web app, which adds it
// to an always-current PDF report in Google Drive, emails the team about it, and emails the full
// PDF on a schedule. See integrations/google-pdf-report/Code.gs and §7 of "New UI and functionality.md".
// (The env names still say SHEET_ for compatibility with the values already set on Render.)
//
// Why not SMTP: Render's free plan blocks outbound SMTP ports, so email goes through Google
// over HTTPS instead. MongoDB stays the source of truth: if this call fails, the submission is
// still saved and the failure is logged.
//
// Env (set on Render; never commit real values — the repo is public):
//   SHEET_WEBHOOK_URL     the Apps Script web-app URL ending in /exec
//   SHEET_WEBHOOK_SECRET  shared secret; must match SECRET in Code.gs
//   NOTIFY_EMAILS         comma-separated recipients of the notification email

let warned = false;

export function reportSyncEnabled() {
  return Boolean(process.env.SHEET_WEBHOOK_URL && process.env.SHEET_WEBHOOK_SECRET);
}

export async function pushSubmission(entry) {
  if (!reportSyncEnabled()) {
    if (!warned) {
      console.log('[report] SHEET_WEBHOOK_URL / SHEET_WEBHOOK_SECRET not set — skipping PDF report + email notification');
      warned = true;
    }
    return { skipped: true };
  }
  const payload = {
    secret: process.env.SHEET_WEBHOOK_SECRET,
    notify: (process.env.NOTIFY_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean).join(','),
    ...entry,
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    // Apps Script answers a POST with a 302 to the result; fetch follows it automatically.
    const res = await fetch(process.env.SHEET_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch { /* HTML error page */ }
    if (!res.ok || !data.ok) throw new Error(`HTTP ${res.status}: ${data.error || text.slice(0, 120)}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}
