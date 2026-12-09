/**
 * Toubes Spice Rack: tally backend.
 *
 * Paste this whole file into Extensions > Apps Script of the
 * "Toubes Spice Rack Tally" Google Sheet, then Deploy > New deployment >
 * Web app (Execute as: Me, Who has access: Anyone). Send the web app URL
 * that Google gives you so it can go into config.js.
 *
 * Sheets it writes (created automatically on first use):
 *   Votes: one row per coworker pick. A player's resubmission replaces their rows.
 *   Notes: one row per note. Anonymous notes are stored without a name.
 */

var COWORKERS = [
  "Joe Toubes", "Lauren Toubes", "Tara Nye", "Kristina Christensen", "Erin Stuckert",
  "Frank Quadflieg", "Mitchell Koenig", "Jackie Mantey", "Janella Beattie", "Kristen Johnson",
  "Lisa Schellenberg", "Melissa Hooper", "Tyler Ehrig", "Andrew Johnson", "Dustin Slowiak",
  "Ray Philpot", "Shylo Bisnett", "Mick Swasko"
];
var VOTE_HEADERS = ["Timestamp", "Client ID", "Player", "Coworker", "Spice"];
var NOTE_HEADERS = ["Timestamp", "Note ID", "Coworker", "Spice", "Note", "Signed by"];
var ID_RE = /^[A-Za-z0-9-]{8,64}$/;
var CACHE_KEY = "tally_v1";

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || "tally";
  if (action === "tally") return json_(getTally_());
  return json_({ ok: false, error: "Unknown action" });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "Bad request" });
  }
  var clean = validate_(body);
  if (clean.error) return json_({ ok: false, error: clean.error });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: "Busy, try again" });
  try {
    var now = new Date();
    var votes = sheet_("Votes", VOTE_HEADERS);
    var notes = sheet_("Notes", NOTE_HEADERS);

    // Replace this player's earlier picks and notes.
    removeRows_(votes, function (row) { return row[1] === clean.clientId; });
    if (clean.replaceNoteIds.length) {
      var old = {};
      clean.replaceNoteIds.forEach(function (id) { old[id] = true; });
      removeRows_(notes, function (row) { return old[row[1]] === true; });
    }

    if (clean.votes.length) {
      var vRows = clean.votes.map(function (v) {
        return [now, clean.clientId, clean.player || "(anonymous)", v.coworker, v.spice];
      });
      votes.getRange(votes.getLastRow() + 1, 1, vRows.length, VOTE_HEADERS.length).setValues(vRows);
    }
    if (clean.notes.length) {
      var nRows = clean.notes.map(function (n) {
        return [now, n.id, n.coworker, n.spice, n.note, n.author];
      });
      notes.getRange(notes.getLastRow() + 1, 1, nRows.length, NOTE_HEADERS.length).setValues(nRows);
    }
    CacheService.getScriptCache().remove(CACHE_KEY);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function getTally_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(CACHE_KEY);
  if (hit) return JSON.parse(hit);
  var sh = sheet_("Votes", VOTE_HEADERS);
  var last = sh.getLastRow();
  var tally = {}, players = {};
  if (last > 1) {
    var rows = sh.getRange(2, 1, last - 1, VOTE_HEADERS.length).getValues();
    rows.forEach(function (r) {
      var person = String(r[3]), spice = String(r[4]);
      if (COWORKERS.indexOf(person) === -1 || !spice) return;
      players[r[1]] = true;
      tally[person] = tally[person] || {};
      tally[person][spice] = (tally[person][spice] || 0) + 1;
    });
  }
  var out = { ok: true, players: Object.keys(players).length, tally: tally, updated: new Date().toISOString() };
  cache.put(CACHE_KEY, JSON.stringify(out), 20);
  return out;
}

function validate_(b) {
  if (!b || typeof b !== "object") return { error: "Bad request" };
  if (!ID_RE.test(String(b.clientId || ""))) return { error: "Bad client id" };
  var out = {
    clientId: String(b.clientId),
    player: safe_(b.player, 60),
    votes: [],
    notes: [],
    replaceNoteIds: []
  };
  var seen = {};
  (Array.isArray(b.votes) ? b.votes : []).slice(0, COWORKERS.length).forEach(function (v) {
    var c = String(v && v.coworker || ""), s = safe_(v && v.spice, 60);
    if (COWORKERS.indexOf(c) === -1 || !s || seen[c]) return;
    seen[c] = true;
    out.votes.push({ coworker: c, spice: s });
  });
  (Array.isArray(b.notes) ? b.notes : []).slice(0, COWORKERS.length).forEach(function (n) {
    var id = String(n && n.id || ""), c = String(n && n.coworker || "");
    var text = safe_(n && n.note, 280), author = safe_(n && n.author, 60) || "Anonymous";
    if (!ID_RE.test(id) || COWORKERS.indexOf(c) === -1 || !text) return;
    out.notes.push({ id: id, coworker: c, spice: safe_(n.spice, 60), note: text, author: author });
  });
  (Array.isArray(b.replaceNoteIds) ? b.replaceNoteIds : []).slice(0, 60).forEach(function (id) {
    if (ID_RE.test(String(id))) out.replaceNoteIds.push(String(id));
  });
  return out;
}

// Trim, cap length, and stop text from being read as a spreadsheet formula.
function safe_(v, max) {
  var s = String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function sheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function removeRows_(sh, match) {
  var last = sh.getLastRow();
  if (last < 2) return;
  var width = sh.getLastColumn();
  var rows = sh.getRange(2, 1, last - 1, width).getValues();
  var keep = rows.filter(function (r) { return !match(r); });
  if (keep.length === rows.length) return;
  sh.getRange(2, 1, last - 1, width).clearContent();
  if (keep.length) sh.getRange(2, 1, keep.length, width).setValues(keep);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Optional: run once from the editor to create both tabs with headers.
function setup() {
  sheet_("Votes", VOTE_HEADERS);
  sheet_("Notes", NOTE_HEADERS);
}
