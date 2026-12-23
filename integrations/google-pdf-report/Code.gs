/**
 * CareerLeap — waitlist & Info Session submissions → PDF report + team email.
 *
 * The website's API POSTs every submission here. This script:
 *   1. records it in a private data file in a Google Drive folder ("CareerLeap Submissions"),
 *   2. rebuilds the PDF report in that folder, so the latest PDF is always up to date,
 *   3. emails the team about the new submission (with a link to the latest PDF), and
 *   4. on a schedule (daily by default), emails the team the full PDF report as an attachment
 *      when there were new submissions since the last report.
 *
 * The team addresses come from NOTIFY_EMAILS on Render (sent with every request) — no email
 * addresses or secrets live in this file, because the repo is public.
 *
 * Setup (once), full steps in "New UI and functionality.md" §7:
 *   script.google.com → New project → paste this file →
 *   Project Settings → Script Properties → add  SECRET = <same value as SHEET_WEBHOOK_SECRET on Render>
 *   Run → testSetup        (creates the folder + a test PDF, emails you, installs the schedule)
 *   Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → copy the /exec URL
 *   → Render → SHEET_WEBHOOK_URL.
 */

const FOLDER_NAME = 'CareerLeap Submissions';
const DATA_FILE = 'submissions-data.json';   // private store the PDF is built from; don't edit by hand
const PDF_NAME = 'CareerLeap submissions report.pdf';
const REPORT_HOUR = 8;                        // scheduled report time (script time zone, see Project Settings)
const REPORT_EVERY_DAYS = 1;                  // 1 = daily, 7 = weekly
const TYPES = { 'waitlist': 'Waitlist', 'info-session': 'Info Session requests' };

function doPost(e) {
  let body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('SECRET');
  if (!secret || body.secret !== secret) return json_({ ok: false, error: 'unauthorised' });
  if (body.notify) props.setProperty('NOTIFY', body.notify); // remembered for the scheduled report

  let pdf;
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // two submissions at once must not overwrite each other
  try {
    const data = readData_();
    const type = TYPES[body.type] ? body.type : 'waitlist';
    const entry = {
      type: type,
      submittedAt: body.submittedAt || new Date().toISOString(),
      name: str_(body.name), email: str_(body.email), track: str_(body.track),
      situation: str_(body.situation), message: str_(body.message), source: str_(body.source),
    };
    // Same person + same form again = update their entry (mirrors the website database).
    const i = data.entries.findIndex(function (x) { return x.type === type && x.email.toLowerCase() === entry.email.toLowerCase(); });
    if (i >= 0) { entry.firstAt = data.entries[i].firstAt || data.entries[i].submittedAt; data.entries[i] = entry; }
    else { entry.firstAt = entry.submittedAt; data.entries.push(entry); }
    data.unreported = (data.unreported || 0) + 1;
    writeData_(data);
    pdf = buildPdf_(data);
  } finally {
    lock.releaseLock();
  }

  if (body.notify) {
    const isInfo = body.type === 'info-session';
    const rows = [
      ['Name', body.name], ['Email', body.email], ['Career Track', body.track],
      ['Describes them', body.situation], ['Question', body.message], ['Came from', body.source],
      ['Repeat submission', body.repeat ? 'Yes — details updated' : 'No'],
    ].filter(function (r) { return r[1]; });
    MailApp.sendEmail({
      to: body.notify,
      subject: (isInfo ? 'New Info Session request: ' : 'New waitlist sign-up: ') + (body.name || body.email),
      htmlBody:
        '<p style="font:15px Arial,sans-serif;color:#0f1f2a">' + (isInfo ? 'Someone requested an Info Session' : 'Someone joined the waitlist') + ' on the CareerLeap website.</p>' +
        table_(rows) +
        '<p style="font:14px Arial,sans-serif"><a href="' + pdf.getUrl() + '">Open the latest PDF report</a> · Reply to this email to answer ' + esc_(body.name || 'them') + ' directly.</p>',
      replyTo: body.email || undefined,
      name: 'CareerLeap Website',
    });
  }
  return json_({ ok: true });
}

/** Scheduled: emails the full PDF to the team if anything new arrived since the last report. */
function sendScheduledReport() {
  const to = PropertiesService.getScriptProperties().getProperty('NOTIFY');
  const data = readData_();
  if (!to || !data.unreported) return;
  const pdf = buildPdf_(data);
  const n = data.unreported;
  MailApp.sendEmail({
    to: to,
    subject: 'CareerLeap submissions report — ' + n + ' new since the last report',
    htmlBody:
      '<p style="font:15px Arial,sans-serif;color:#0f1f2a">The updated CareerLeap submissions report is attached (' +
      counts_(data) + ').</p><p style="font:14px Arial,sans-serif"><a href="' + pdf.getUrl() + '">Open it in Google Drive</a></p>',
    attachments: [pdf.getBlob().setName(PDF_NAME)],
    name: 'CareerLeap Website',
  });
  data.unreported = 0;
  data.lastReportAt = new Date().toISOString();
  writeData_(data);
}

/** Run once from the editor (▶ Run → testSetup) before going live. Safe to run again. */
function testSetup() {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty('SECRET');
  if (!secret) throw new Error('Add the SECRET script property first (Project Settings → Script Properties).');
  const me = Session.getActiveUser().getEmail();
  const res = doPost({ postData: { contents: JSON.stringify({
    secret: secret, type: 'waitlist', submittedAt: new Date().toISOString(),
    name: 'Setup Test', email: me, track: 'Not sure yet', source: 'setup-test', repeat: false,
    notify: props.getProperty('NOTIFY') || me,
  }) } });
  installSchedule();
  Logger.log(res.getContent() + ' — PDF: ' + getPdf_().getUrl());
  Logger.log('Remove the "Setup Test" row later with removeTestEntries.');
}

/** Creates (or recreates) the time-driven trigger for the scheduled report. */
function installSchedule() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sendScheduledReport') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sendScheduledReport').timeBased().everyDays(REPORT_EVERY_DAYS).atHour(REPORT_HOUR).create();
}

/** Rebuilds the PDF from the data file (run after editing submissions-data.json by hand, e.g. to delete someone on request). */
function rebuildReport() {
  buildPdf_(readData_());
}

/** Removes entries created by testSetup and rebuilds the PDF. */
function removeTestEntries() {
  const data = readData_();
  data.entries = data.entries.filter(function (x) { return x.source !== 'setup-test'; });
  writeData_(data);
  buildPdf_(data);
}

function doGet() {
  return json_({ ok: true, service: 'careerleap-pdf-report' });
}

// ---------- storage ----------

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* deleted: recreate */ } }
  const f = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}
function readData_() {
  const files = folder_().getFilesByName(DATA_FILE);
  if (!files.hasNext()) return { entries: [], unreported: 0 };
  return JSON.parse(files.next().getBlob().getDataAsString() || '{"entries":[]}');
}
function writeData_(data) {
  const folder = folder_();
  const files = folder.getFilesByName(DATA_FILE);
  const text = JSON.stringify(data);
  if (files.hasNext()) files.next().setContent(text);
  else folder.createFile(DATA_FILE, text, MimeType.PLAIN_TEXT);
}
function getPdf_() {
  const files = folder_().getFilesByName(PDF_NAME);
  return files.hasNext() ? files.next() : null;
}

// ---------- PDF ----------

function buildPdf_(data) {
  const tz = Session.getScriptTimeZone();
  const fmt = function (iso) { return iso ? Utilities.formatDate(new Date(iso), tz, 'd MMM yyyy, HH:mm') : ''; };
  const byNewest = function (a, b) { return a.submittedAt < b.submittedAt ? 1 : -1; };
  const section = function (type, cols) {
    const list = data.entries.filter(function (x) { return x.type === type; }).sort(byNewest);
    const head = cols.map(function (c) { return '<th>' + c[0] + '</th>'; }).join('');
    const body = list.length
      ? list.map(function (x, n) {
          return '<tr>' + '<td class="n">' + (n + 1) + '</td>' + cols.map(function (c) { return '<td>' + esc_(c[1](x)) + '</td>'; }).join('') + '</tr>';
        }).join('')
      : '<tr><td colspan="' + (cols.length + 1) + '" class="empty">No entries yet.</td></tr>';
    return '<h2>' + TYPES[type] + ' <span>(' + list.length + ')</span></h2><table><tr><th class="n">#</th>' + head + '</tr>' + body + '</table>';
  };
  const base = [
    ['Name', function (x) { return x.name; }],
    ['Email', function (x) { return x.email; }],
    ['Career Track', function (x) { return x.track; }],
    ['Describes them', function (x) { return x.situation; }],
  ];
  const tail = [
    ['Came from', function (x) { return x.source; }],
    ['Submitted', function (x) { return fmt(x.submittedAt) + (x.firstAt && x.firstAt !== x.submittedAt ? ' (updated)' : ''); }],
  ];
  const tracks = {};
  data.entries.forEach(function (x) { if (x.type === 'waitlist') tracks[x.track || 'Not sure yet'] = (tracks[x.track || 'Not sure yet'] || 0) + 1; });

  const html =
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    'body{font-family:Arial,Helvetica,sans-serif;color:#0f1f2a;font-size:10px;margin:28px}' +
    '.top{border-bottom:3px solid #2b8f9b;padding-bottom:10px;margin-bottom:16px}' +
    'h1{font-size:20px;margin:0;color:#06364a}.sub{color:#6b7c88;margin-top:4px}' +
    'table.sum{width:auto}.sum td{padding:4px 18px 4px 0;font-size:11px;border:0;background:none!important}.sum b{color:#06364a}' +
    'h2{font-size:13px;color:#06364a;margin:22px 0 8px}h2 span{color:#6b7c88;font-weight:normal}' +
    'table{width:100%;border-collapse:collapse}th{background:#06364a;color:#fff;text-align:left;padding:6px;font-size:9px}' +
    'td{font-size:10px;padding:5px 6px;border-bottom:1px solid #e3eaee;vertical-align:top}tr:nth-child(even) td{background:#f4f8f9}' +
    '.n{width:18px;color:#6b7c88}.empty{color:#6b7c88;text-align:center;padding:12px}' +
    '.foot{margin-top:22px;color:#6b7c88;font-size:8px}' +
    '</style></head><body>' +
    '<div class="top"><h1>CareerLeap — Submissions report</h1><div class="sub">Updated ' + fmt(new Date().toISOString()) + ' · ' + counts_(data) + '</div></div>' +
    '<table class="sum"><tr>' + Object.keys(tracks).sort().map(function (t) { return '<td><b>' + tracks[t] + '</b> ' + esc_(t) + '</td>'; }).join('') + '</tr></table>' +
    section('waitlist', base.concat(tail)) +
    section('info-session', base.concat([['Question', function (x) { return x.message; }]]).concat(tail)) +
    '<div class="foot">Confidential — contains personal data of people who contacted CareerLeap. Do not forward outside the team. ' +
    'Delete entries on request (edit ' + DATA_FILE + ' in the Drive folder, then run rebuildReport).</div>' +
    '</body></html>';

  const blob = Utilities.newBlob(html, MimeType.HTML, 'report.html').getAs(MimeType.PDF).setName(PDF_NAME);
  const folder = folder_();
  const old = folder.getFilesByName(PDF_NAME);
  while (old.hasNext()) old.next().setTrashed(true);
  return folder.createFile(blob);
}

// ---------- helpers ----------

function counts_(data) {
  const w = data.entries.filter(function (x) { return x.type === 'waitlist'; }).length;
  const i = data.entries.length - w;
  return w + ' on the waitlist, ' + i + ' Info Session request' + (i === 1 ? '' : 's');
}
function table_(rows) {
  return '<table style="font:14px Arial,sans-serif;border-collapse:collapse">' + rows.map(function (r) {
    return '<tr><td style="padding:6px 16px 6px 0;color:#6b7c88">' + esc_(r[0]) + '</td><td style="padding:6px 0;color:#0f1f2a">' + esc_(r[1]) + '</td></tr>';
  }).join('') + '</table>';
}
function str_(v) { return v == null ? '' : String(v).slice(0, 2000); }
function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
