// Sends each waitlist / info-session submission to a Google Apps Script web app, which
// appends it to a Google Sheet (opens in Excel / downloads as .xlsx) and emails the team.
// See integrations/google-sheets/Code.gs and §7 of "New UI and functionality.md".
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

export function sheetSyncEnabled() {
  return Boolean(process.env.SHEET_WEBHOOK_URL && process.env.SHEET_WEBHOOK_SECRET);
}

export async function pushSubmission(entry) {
  if (!sheetSyncEnabled()) {
    if (!warned) {
      console.log('[sheet] SHEET_WEBHOOK_URL / SHEET_WEBHOOK_SECRET not set — skipping Google Sheet + email notification');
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
