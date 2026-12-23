/**
 * CareerLeap — email the team about each waitlist / Info Session submission.
 *
 * The website's API POSTs every submission here. This script emails the details to the
 * addresses saved in this project's Script Properties (NOTIFY_EMAILS). Attached is a PDF of
 * everyone who has signed up so far (the server sends the full list), newest highlighted. Nothing is stored in Google — the website's database keeps the data.
 *
 * No secrets or email addresses live in this file (the repo is public).
 *
 * SAFETY
 *   - Only one Google permission is used: "Send email as you" (MailApp is the only Google
 *     service called). No access to your Gmail inbox, Drive, Sheets, contacts or profile.
 *   - Recipients come ONLY from Script Properties, never from the request, so even if the
 *     secret leaked, nobody could use this to email strangers.
 *   - Requests without the right secret are rejected; input is size-limited and cleaned;
 *     a rate limit stops floods from burning your daily email quota.
 *
 * Setup (once):
 *   script.google.com → New project → paste this file → save
 *   Project Settings → Script Properties → add:
 *       SECRET        = <same value as SHEET_WEBHOOK_SECRET on Render>
 *       NOTIFY_EMAILS = team@example.com, other@example.com
 *   Run → testSetup  (sends a test email to NOTIFY_EMAILS; approve the permission)
 *   Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → copy the /exec URL
 *   → Render → SHEET_WEBHOOK_URL
 * After changing this code: Deploy → Manage deployments → Edit → Version: New version (same URL).
 */

var MAX_BODY_BYTES = 1500000;    // reject anything bigger than ~1.5 MB (the full list is included)
var MAX_LIST = 2000;             // max people listed in the PDF
var MAX_FIELD = 500;             // max characters per normal field
var MAX_MESSAGE = 3000;          // max characters for the free-text question
var RATE_LIMIT = 30;             // max emails ...
var RATE_WINDOW_SECONDS = 600;   // ... per 10 minutes

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (!raw || raw.length > MAX_BODY_BYTES) return json_({ ok: false, error: 'bad request' });

    var body;
    try {
      body = JSON.parse(raw);
    } catch (err) {
      return json_({ ok: false, error: 'bad request' });
    }
    if (!body || typeof body !== 'object') return json_({ ok: false, error: 'bad request' });

    var props = PropertiesService.getScriptProperties();
    var secret = getSecret_(props);
    if (!secret || secret.length < 16 || !safeEqual_(String(body.secret || '').trim(), secret)) {
      return json_({ ok: false, error: 'unauthorised' });
    }

    var notify = cleanRecipients_(props.getProperty('NOTIFY_EMAILS'));
    if (!notify) return json_({ ok: false, error: 'not configured' });

    if (!underRateLimit_()) return json_({ ok: false, error: 'rate limited' });

    sendSubmission_(body, notify);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);                       // visible in Executions, not to the caller
    return json_({ ok: false, error: 'server error' });
  }
}

function sendSubmission_(body, notify) {
  var name = clean_(body.name, MAX_FIELD);
  var email = isEmail_(body.email) ? clean_(body.email, 254) : '';
  var isInfo = body.type === 'info-session';
  var kind = isInfo ? 'Info Session request' : 'Waitlist sign-up';

  var date = body.submittedAt ? new Date(body.submittedAt) : new Date();
  if (isNaN(date.getTime())) date = new Date();
  var when = Utilities.formatDate(date, 'Europe/Berlin', 'd MMM yyyy, HH:mm');

  var rows = [
    ['Name', name],
    ['Email', email],
    ['Career Track', clean_(body.track, MAX_FIELD)],
    ['Describes them', clean_(body.situation, MAX_FIELD)],
    ['Question', clean_(body.message, MAX_MESSAGE)],
    ['Came from', clean_(body.source, MAX_FIELD)],
    ['Submitted', when + ' (Berlin)'],
    ['Repeat submission', body.repeat === true ? 'Yes — details updated' : 'No'],
  ].filter(function (r) { return r[1]; });

  var table = '<table style="font:14px Arial,sans-serif;border-collapse:collapse;width:100%">' + rows.map(function (r) {
    return '<tr><td style="font-size:14px;padding:8px 16px 8px 0;color:#6b7c88;width:160px;vertical-align:top;border-bottom:1px solid #e3eaee">' + esc_(r[0]) +
      '</td><td style="font-size:14px;padding:8px 0;color:#0f1f2a;border-bottom:1px solid #e3eaee;white-space:pre-wrap">' + esc_(r[1]) + '</td></tr>';
  }).join('') + '</table>';

  var list = buildList_(body, email);
  var pdf = Utilities.newBlob(listPdfHtml_(list, kind, when), MimeType.HTML, 'list.html').getAs(MimeType.PDF)
    .setName('CareerLeap sign-ups - ' + Utilities.formatDate(date, 'Europe/Berlin', 'yyyy-MM-dd HH-mm') + '.pdf');

  var subjectWho = (name || email || 'unknown').replace(/[\r\n\t]+/g, ' ').slice(0, 80);
  var options = {
    to: notify,
    subject: 'New ' + kind.toLowerCase() + ': ' + subjectWho,
    htmlBody:
      '<p style="font:15px Arial,sans-serif;color:#0f1f2a">' + (isInfo ? 'Someone requested an Info Session' : 'Someone joined the waitlist') +
      ' on the CareerLeap website.</p>' + table +
      '<p style="font:14px Arial,sans-serif;color:#6b7c88">' +
      (email ? 'Reply to this email to answer ' + esc_(name || 'them') + ' directly. ' : '') +
      'Attached: the full list of everyone so far (' + list.rows.length + ' ' + (list.rows.length === 1 ? 'person' : 'people') + ').</p>',
    attachments: [pdf],
    name: 'CareerLeap Website',
  };
  if (email) options.replyTo = email;   // only a valid-looking address, never raw input
  MailApp.sendEmail(options);
}

/** Run once from the editor (▶ Run → testSetup) to check it works before going live. */
function testSetup() {
  var props = PropertiesService.getScriptProperties();
  var secret = getSecret_(props);
  if (!secret) throw new Error('Add the SECRET script property first (Project Settings → Script Properties).');
  if (secret.length < 16) throw new Error('SECRET is too short — use at least 16 random characters.');
  var notify = cleanRecipients_(props.getProperty('NOTIFY_EMAILS'));
  if (!notify) throw new Error('Add NOTIFY_EMAILS (comma-separated) in Script Properties first.');

  var res = doPost({ postData: { contents: JSON.stringify({
    secret: secret, type: 'waitlist', submittedAt: new Date().toISOString(),
    name: 'Setup Test', email: notify.split(',')[0], track: 'Not sure yet', source: 'setup-test', repeat: false,
  }) } });
  // Shows only the length and first 4 characters, to compare with Render without exposing the key.
  Logger.log(res.getContent() + ' — SECRET has ' + secret.length + ' characters, starts with "' + secret.slice(0, 4) +
    '". Test email sent to ' + notify + '.');
}

function doGet() {
  return json_({ ok: true, service: 'careerleap-notify' });
}

/* ---------- full list PDF ---------- */

/** Everyone so far, oldest first. Uses the server's list; falls back to just this submission. */
function buildList_(body, newEmail) {
  var src = Array.isArray(body.list) && body.list.length ? body.list.slice(-MAX_LIST) : [body];
  var rows = src.map(function (x) {
    var d = new Date(x.firstAt || x.submittedAt || Date.now());
    if (isNaN(d.getTime())) d = new Date();
    var u = new Date(x.updatedAt || x.firstAt || x.submittedAt || Date.now());
    return {
      type: x.type === 'info-session' ? 'info-session' : 'waitlist',
      name: clean_(x.name, MAX_FIELD), email: isEmail_(x.email) ? clean_(x.email, 254) : '',
      track: clean_(x.track, MAX_FIELD), situation: clean_(x.situation, MAX_FIELD),
      message: clean_(x.message, MAX_MESSAGE), source: clean_(x.source, MAX_FIELD),
      first: d, updated: isNaN(u.getTime()) ? d : u,
    };
  });
  var newType = body.type === 'info-session' ? 'info-session' : 'waitlist';
  rows.forEach(function (r) { r.isNew = !!newEmail && r.email.toLowerCase() === newEmail.toLowerCase() && r.type === newType; });
  return { rows: rows };
}

function listPdfHtml_(list, kind, when) {
  var fmt = function (d) { return Utilities.formatDate(d, 'Europe/Berlin', 'd MMM yyyy, HH:mm'); };
  var section = function (type, title, withQuestion) {
    var rows = list.rows.filter(function (r) { return r.type === type; });
    var head = '<tr><th style="width:22px">#</th><th>Name</th><th>Email</th><th>Career Track</th><th>Describes them</th>' +
      (withQuestion ? '<th>Question</th>' : '') + '<th>Came from</th><th>Signed up</th></tr>';
    var body = rows.length ? rows.map(function (r, i) {
      var st = r.isNew ? ' style="background:#dceff1;font-weight:bold"' : '';
      var upd = r.updated.getTime() - r.first.getTime() > 60000 ? '<br><span class="m">updated ' + esc_(fmt(r.updated)) + '</span>' : '';
      return '<tr' + st + '><td class="m">' + (i + 1) + '</td><td>' + esc_(r.name) + (r.isNew ? ' <span class="new">NEW</span>' : '') + '</td><td>' + esc_(r.email) +
        '</td><td>' + esc_(r.track) + '</td><td>' + esc_(r.situation) + '</td>' + (withQuestion ? '<td>' + esc_(r.message) + '</td>' : '') +
        '<td>' + esc_(r.source) + '</td><td>' + esc_(fmt(r.first)) + upd + '</td></tr>';
    }).join('') : '<tr><td colspan="8" class="m" style="text-align:center;padding:10px">No entries yet.</td></tr>';
    return '<h2>' + title + ' <span class="m">(' + rows.length + ')</span></h2><table>' + head + body + '</table>';
  };
  var w = list.rows.filter(function (r) { return r.type === 'waitlist'; }).length;
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{font-family:Arial,sans-serif;color:#0f1f2a;margin:26px;font-size:10px}' +
    'h1{font-size:19px;color:#06364a;margin:0}h2{font-size:13px;color:#06364a;margin:20px 0 6px}' +
    'table{width:100%;border-collapse:collapse}th{background:#06364a;color:#fff;text-align:left;padding:5px;font-size:9px}' +
    'td{font-size:10px;padding:5px;border-bottom:1px solid #e3eaee;vertical-align:top}.m{color:#6b7c88;font-weight:normal}' +
    '.new{background:#2b8f9b;color:#fff;font-size:8px;padding:1px 4px;border-radius:3px}' +
    '</style></head><body>' +
    '<div style="border-bottom:3px solid #2b8f9b;padding-bottom:8px;margin-bottom:6px"><h1>CareerLeap — Sign-ups so far</h1>' +
    '<div class="m" style="margin-top:3px">Updated ' + esc_(when) + ' (Berlin) after a new ' + esc_(kind.toLowerCase()) + ' · ' +
    w + ' on the waitlist, ' + (list.rows.length - w) + ' Info Session request' + (list.rows.length - w === 1 ? '' : 's') + '</div></div>' +
    section('waitlist', 'Waitlist', false) + section('info-session', 'Info Session requests', true) +
    '<p class="m" style="font-size:8px;margin-top:18px">Confidential — personal data. For the CareerLeap team only. Highlighted = the new submission.</p></body></html>';
}

/* ---------- helpers ---------- */

/** SECRET from Script Properties, ignoring spaces or line breaks pasted around it. */
function getSecret_(props) {
  return String(props.getProperty('SECRET') || '').trim();
}

function clean_(v, max) {
  if (v == null) return '';
  // drop control characters except newlines/tabs, trim, cap length
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
}

function isEmail_(v) {
  return typeof v === 'string' && v.length <= 254 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(v);
}

function cleanRecipients_(list) {
  if (!list) return '';
  var good = String(list).split(',').map(function (s) { return s.trim(); }).filter(isEmail_);
  return good.slice(0, 10).join(',');
}

/** Compare strings without leaking how many characters matched. */
function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Allow at most RATE_LIMIT emails per RATE_WINDOW_SECONDS. */
function underRateLimit_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return false;
  try {
    var cache = CacheService.getScriptCache();
    var count = Number(cache.get('sendCount') || 0);
    if (count >= RATE_LIMIT) return false;
    cache.put('sendCount', String(count + 1), RATE_WINDOW_SECONDS);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
