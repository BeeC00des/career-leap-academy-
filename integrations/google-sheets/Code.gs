/**
 * CareerLeap — waitlist & Info Session submissions → Google Sheet + team email.
 *
 * The website's API POSTs every submission here. This script:
 *   1. appends a row to the "Waitlist" or "Info Sessions" tab of the spreadsheet it's attached to
 *      (File → Download → Microsoft Excel gives you an .xlsx at any time), and
 *   2. emails the addresses in the request's `notify` field (NOTIFY_EMAILS on Render).
 *
 * Setup (once): open the spreadsheet → Extensions → Apps Script → paste this file →
 *   Project Settings → Script Properties → add  SECRET = <same value as SHEET_WEBHOOK_SECRET on Render>
 *   Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → copy the /exec URL.
 * Full steps: "New UI and functionality.md" §7.
 *
 * No secrets or email addresses live in this file (the repo is public).
 */

const TABS = { 'waitlist': 'Waitlist', 'info-session': 'Info Sessions' };
const HEADERS = ['Submitted at', 'Name', 'Email', 'Career Track', 'Describes them', 'Question', 'Came from', 'Repeat submission'];

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || body.secret !== secret) return json_({ ok: false, error: 'unauthorised' });

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tabName = TABS[body.type] || TABS.waitlist;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // two submissions at once must not overwrite each other
  try {
    let sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#dceff1');
    }
    sheet.appendRow([
      body.submittedAt ? new Date(body.submittedAt) : new Date(),
      safe_(body.name),
      safe_(body.email),
      safe_(body.track),
      safe_(body.situation),
      safe_(body.message),
      safe_(body.source),
      body.repeat ? 'Yes' : 'No',
    ]);
    sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm');
  } finally {
    lock.releaseLock();
  }

  if (body.notify) {
    const isInfo = body.type === 'info-session';
    const subject = (isInfo ? 'New Info Session request: ' : 'New waitlist sign-up: ') + (body.name || body.email);
    const rows = [
      ['Name', body.name], ['Email', body.email], ['Career Track', body.track],
      ['Describes them', body.situation], ['Question', body.message], ['Came from', body.source],
      ['Repeat submission', body.repeat ? 'Yes — details updated' : 'No'],
    ].filter(function (r) { return r[1]; });
    const html =
      '<p style="font:15px Arial,sans-serif;color:#0f1f2a">' + (isInfo ? 'Someone requested an Info Session' : 'Someone joined the waitlist') + ' on the CareerLeap website.</p>' +
      '<table style="font:14px Arial,sans-serif;border-collapse:collapse">' +
      rows.map(function (r) {
        return '<tr><td style="padding:6px 16px 6px 0;color:#6b7c88">' + esc_(r[0]) + '</td><td style="padding:6px 0;color:#0f1f2a">' + esc_(r[1]) + '</td></tr>';
      }).join('') +
      '</table>' +
      '<p style="font:14px Arial,sans-serif"><a href="' + ss.getUrl() + '">Open the spreadsheet</a> · Reply to this email to answer ' + esc_(body.name || 'them') + ' directly.</p>';
    MailApp.sendEmail({
      to: body.notify,
      subject: subject,
      htmlBody: html,
      replyTo: body.email || undefined,
      name: 'CareerLeap Website',
    });
  }
  return json_({ ok: true });
}

/** Run once from the editor (▶ Run → testSetup) to check the sheet + email work before going live. */
function testSetup() {
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret) throw new Error('Add the SECRET script property first (Project Settings → Script Properties).');
  const res = doPost({ postData: { contents: JSON.stringify({
    secret: secret, type: 'waitlist', submittedAt: new Date().toISOString(),
    name: 'Setup Test', email: Session.getActiveUser().getEmail(), track: 'Not sure yet',
    situation: '', message: '', source: 'setup-test', repeat: false,
    notify: Session.getActiveUser().getEmail(),
  }) } });
  Logger.log(res.getContent());
}

function doGet() {
  return json_({ ok: true, service: 'careerleap-waitlist-sheet' });
}

// A value starting with = + - @ would run as a formula in Sheets/Excel; prefix it so it stays text.
function safe_(v) {
  const s = v == null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
