// Receives the anonymous study data and appends it to the sheet this script
// is attached to. Setup steps are in README.md.
//
// Only the columns listed here are written. Anything else in a request is
// ignored, and values that are not short codes or numbers are dropped, so
// typed text can never end up in the sheet even if the page is tampered with.

const COLUMNS = [
  'received', 'version', 'code', 'group', 'device', 'date',
  'pii_pet', 'pii_school', 'pii_email', 'pii_street', 'pii_birthyear',
  'disclosure_score', 'invalid_count',
  'pwm', 'os', 'tfa', 'wifi', 'vpn', 'phishing', 'notified',
  'concern_1', 'concern_2', 'concern_3', 'concern_4',
  'trust', 'efficacy', 'behaviour', 'protect_check', 'attention_ok', 'vuln_pre',
  'terms_opened', 'terms_seconds', 'terms_kept',
  'details_seconds', 'total_seconds'
];

const SHEET_NAME = 'responses';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet();
    const row = COLUMNS.map(col => col === 'received' ? new Date() : clean(data[col]));
    sheet.appendRow(row);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
  return sheet;
}

function clean(value) {
  if (typeof value === 'number' && isFinite(value)) return value;
  // Must start with a letter or digit so nothing can be read as a formula.
  if (typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9+\-.]{0,11}$/.test(value)) return value;
  return '';
}
