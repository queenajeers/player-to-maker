/**
 * PLAYER → MAKER · lead collector
 * Paste this into Extensions → Apps Script of a Google Sheet, then deploy it as a Web app
 * (Execute as: Me · Who has access: Anyone). Full steps are in README.md.
 *
 * It writes:
 *   - "Leads": one row per student who claims a pass (name, phone, course, interest…)
 *   - "Plays": anonymous play counts (started / finished / opened the form), no personal data
 */

// Optional: get an email for every "hot" lead (answered "Yes, I want to join!"). Leave '' to switch off.
const NOTIFY_EMAIL = '';

const LEAD_HEADERS = [
  'Received at', 'Name', 'Mobile', 'Email', 'City', 'Studying now', 'Course', 'Loved most', 'Interest (1-3)', 'Interest',
  'Join when', "Parent's mobile", 'Score', 'Rank', 'Role played', 'Game name', 'Genre', 'Level scores',
  'Play time (s)', 'Times played', 'Player code', 'Referred by (code)', 'utm_source', 'utm_medium',
  'utm_campaign', 'Device', 'Lead ID',
];
const PLAY_HEADERS = ['Time', 'Event', 'Score', 'Player code', 'Referred by (code)', 'utm_source'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (d.type === 'event') {
      sheet_(ss, 'Plays', PLAY_HEADERS).appendRow([new Date(), clean_(d.event), num_(d.score), clean_(d.ref), clean_(d.from), clean_(d.utm_source)]);
    } else if (d.type === 'lead') {
      sheet_(ss, 'Leads', LEAD_HEADERS).appendRow([
        new Date(), clean_(d.name), text_(d.phone), clean_(d.email), clean_(d.city), clean_(d.qualification), clean_(d.course), clean_(d.loveLabel),
        num_(d.interest), clean_(d.interestLabel), clean_(d.joinWhen), text_(d.parentPhone), num_(d.score), clean_(d.rank),
        clean_(d.role), clean_(d.gameName), clean_(d.genre), clean_(d.levels), num_(d.playSeconds), num_(d.plays),
        clean_(d.ref), clean_(d.referredBy), clean_(d.utm_source), clean_(d.utm_medium), clean_(d.utm_campaign),
        clean_(d.device), clean_(d.leadId),
      ]);
      if (NOTIFY_EMAIL && Number(d.interest) >= 3) {
        MailApp.sendEmail(NOTIFY_EMAIL, `🔥 New hot lead: ${clean_(d.name)} (${clean_(d.city)})`,
          `${clean_(d.name)} · ${clean_(d.phone)} · ${clean_(d.email)}\n${clean_(d.course)} · loved ${clean_(d.loveLabel)}\nInterest: ${clean_(d.interestLabel)} · Join: ${clean_(d.joinWhen)}\nScore ${num_(d.score)} (${clean_(d.rank)})`);
      }
    }
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    lock.releaseLock();
  }
}

// Open the web-app URL in a browser to check it is live.
function doGet() {
  return ContentService.createTextOutput('PLAYER → MAKER lead collector is running.');
}

function sheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#ec1923').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
// Text only, trimmed, and never starting with = + - @ (stops spreadsheet formula tricks).
function clean_(v) {
  const s = String(v == null ? '' : v).slice(0, 300).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function text_(v) { const s = clean_(v); return s ? "'" + s.replace(/^'/, '') : ''; } // keeps phone numbers as text
function num_(v) { const n = Number(v); return isFinite(n) ? n : ''; }
