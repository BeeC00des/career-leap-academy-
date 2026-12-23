/**
 * CareerLeap — email the team about each waitlist / Info Session submission.
 *
 * The website's API POSTs every submission here. This script emails the details to the
 * addresses in NOTIFY_EMAILS (set on Render, sent with each request) with a one-page PDF of
 * the submission attached. Nothing is stored in Google — the website's database keeps the data.
 *
 * No secrets or email addresses live in this file (the repo is public).
 *
 * Setup (once) — full steps in "New UI and functionality.md" §7:
 *   script.google.com → New project → paste this file → save
 *   Project Settings → Script Properties → add  SECRET = <same value as SHEET_WEBHOOK_SECRET on Render>
 *   Run → testSetup  (sends you a test email; approve the permissions)
 *   Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → copy the /exec URL
 *   → Render → SHEET_WEBHOOK_URL
 */

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || body.secret !== secret) return json_({ ok: false, error: 'unauthorised' });
  if (!body.notify) return json_({ ok: false, error: 'no recipients (NOTIFY_EMAILS)' });

  const isInfo = body.type === 'info-session';
  const kind = isInfo ? 'Info Session request' : 'Waitlist sign-up';
  const when = Utilities.formatDate(body.submittedAt ? new Date(body.submittedAt) : new Date(), 'Europe/Berlin', 'd MMM yyyy, HH:mm');
  const rows = [
    ['Name', body.name], ['Email', body.email], ['Career Track', body.track],
    ['Describes them', body.situation], ['Question', body.message], ['Came from', body.source],
    ['Submitted', when + ' (Berlin)'], ['Repeat submission', body.repeat ? 'Yes — details updated' : 'No'],
  ].filter(function (r) { return r[1]; });

  const table = '<table style="font:14px Arial,sans-serif;border-collapse:collapse;width:100%">' + rows.map(function (r) {
    return '<tr><td style="font-size:14px;padding:8px 16px 8px 0;color:#6b7c88;width:160px;vertical-align:top;border-bottom:1px solid #e3eaee">' + esc_(r[0]) +
      '</td><td style="font-size:14px;padding:8px 0;color:#0f1f2a;border-bottom:1px solid #e3eaee">' + esc_(r[1]) + '</td></tr>';
  }).join('') + '</table>';

  const pdfHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;margin:32px;color:#0f1f2a">' +
    '<div style="border-bottom:3px solid #2b8f9b;padding-bottom:10px;margin-bottom:18px">' +
    '<div style="font-size:20px;font-weight:bold;color:#06364a">CareerLeap — ' + kind + '</div>' +
    '<div style="font-size:12px;color:#6b7c88;margin-top:4px">' + esc_(when) + ' (Berlin)</div></div>' + table +
    '<p style="font-size:10px;color:#6b7c88;margin-top:24px">Confidential — personal data. For the CareerLeap team only.</p></body></html>';
  const pdf = Utilities.newBlob(pdfHtml, MimeType.HTML, 'submission.html').getAs(MimeType.PDF)
    .setName('CareerLeap ' + kind + ' - ' + String(body.name || body.email || 'submission').replace(/[^\w .-]/g, '') + '.pdf');

  MailApp.sendEmail({
    to: body.notify,
    subject: 'New ' + kind.toLowerCase() + ': ' + (body.name || body.email),
    htmlBody:
      '<p style="font:15px Arial,sans-serif;color:#0f1f2a">' + (isInfo ? 'Someone requested an Info Session' : 'Someone joined the waitlist') +
      ' on the CareerLeap website.</p>' + table +
      '<p style="font:14px Arial,sans-serif;color:#6b7c88">Reply to this email to answer ' + esc_(body.name || 'them') + ' directly. A PDF copy is attached.</p>',
    attachments: [pdf],
    replyTo: body.email || undefined,
    name: 'CareerLeap Website',
  });
  return json_({ ok: true });
}

/** Run once from the editor (▶ Run → testSetup) to check it works before going live. */
function testSetup() {
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret) throw new Error('Add the SECRET script property first (Project Settings → Script Properties).');
  const me = Session.getActiveUser().getEmail();
  const res = doPost({ postData: { contents: JSON.stringify({
    secret: secret, type: 'waitlist', submittedAt: new Date().toISOString(),
    name: 'Setup Test', email: me, track: 'Not sure yet', source: 'setup-test', repeat: false, notify: me,
  }) } });
  Logger.log(res.getContent() + ' — check ' + me + ' for the test email.');
}

function doGet() {
  return json_({ ok: true, service: 'careerleap-notify' });
}

function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
