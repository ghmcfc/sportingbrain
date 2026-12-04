/**
 * SportingBrain shared scores: County Clash (Clash Football) and club/team codes (Clash Netball, Clash Softball).
 *
 * Set up once (about 5 minutes):
 * 1. Create a new Google Sheet called "SportingBrain scores". Leave it empty.
 * 2. In the sheet: Extensions > Apps Script. Delete what is there and paste this whole file. Save.
 * 3. Deploy > New deployment > type "Web app". Execute as: Me. Who has access: Anyone. Deploy and allow access.
 * 4. Copy the web app URL (ends in /exec).
 * 5. Paste it into source/public/sb-scores.js as ENDPOINT='...', then rebuild and push the site.
 *
 * Each score is one row: day, game, group, value, time. The games only send small numbers (max 60 per post).
 */
var GAMES = ['clash-football', 'clash-netball', 'clash-softball'];
var CLEAN = /[^A-Za-z0-9 '\-]/g;

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('scores') || ss.insertSheet('scores');
  if (sh.getLastRow() === 0) sh.appendRow(['day', 'game', 'group', 'value', 'time']);
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var b = JSON.parse(e.postData.contents);
    var game = String(b.game || ''), group = String(b.group || '').replace(CLEAN, '').trim().slice(0, 24);
    var v = Math.max(0, Math.min(60, parseInt(b.v, 10) || 0));
    var day = Utilities.formatDate(new Date(), 'Europe/London', 'yyyy-MM-dd');
    if (GAMES.indexOf(game) < 0 || !group || !v) return json_({ ok: false });
    var lock = LockService.getScriptLock(); lock.waitLock(5000);
    sheet_().appendRow([day, game, group, v, new Date()]);
    lock.releaseLock();
    return json_({ ok: true });
  } catch (err) { return json_({ ok: false }); }
}

function doGet(e) {
  var game = String(e.parameter.game || ''), day = String(e.parameter.day || '');
  if (GAMES.indexOf(game) < 0) return json_({ rows: [] });
  var data = sheet_().getDataRange().getValues(), tot = {};
  for (var i = 1; i < data.length; i++) {
    var d = data[i][0] instanceof Date ? Utilities.formatDate(data[i][0], 'Europe/London', 'yyyy-MM-dd') : String(data[i][0]);
    if (data[i][1] !== game || (day && d !== day)) continue;
    tot[data[i][2]] = (tot[data[i][2]] || 0) + Number(data[i][3]);
  }
  var rows = Object.keys(tot).map(function (g) { return { g: g, v: tot[g] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 40);
  return json_({ rows: rows });
}

/** Optional: run weekly from a time trigger to keep the sheet small (keeps the last 14 days). */
function prune() {
  var sh = sheet_(), data = sh.getDataRange().getValues(), cut = new Date(Date.now() - 14 * 864e5);
  for (var i = data.length - 1; i >= 1; i--) if (data[i][4] instanceof Date && data[i][4] < cut) sh.deleteRow(i + 1);
}
