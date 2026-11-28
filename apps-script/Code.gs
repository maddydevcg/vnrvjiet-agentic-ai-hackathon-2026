/**
 * Bootcamp progress tracker: Google Apps Script web app.
 *
 * Receives lab-step and quiz progress from the microsite and stores it in this
 * Google Sheet. Setup instructions: apps-script/README.md in the repo.
 *
 *   POST (text/plain JSON)  {type:"progress", roll, name, page, done:[ids], total}
 *                           {type:"quiz",     roll, name, quiz, score, total}
 *                           {type:"hello",    roll, name}
 *   GET  ?roll=24071A0501   → that student's saved progress (used to restore on a new device)
 *   GET  (no params)        → {ok:true} health check
 *   GET  ?diag=1            → which Apps Script project answered, and whether a sheet is linked
 */

var TZ = "Asia/Kolkata";

var SHEETS = {
  progress: { name: "Progress", headers: ["Key", "Roll", "Name", "Day", "Page", "Steps done", "Total steps", "Percent", "Done step IDs", "Updated (IST)"] },
  quizzes:  { name: "Quizzes",  headers: ["Key", "Roll", "Name", "Quiz", "Latest score", "Best score", "Total", "Attempts", "Updated (IST)"] },
  students: { name: "Students", headers: ["Roll", "Name", "First seen (IST)", "Last seen (IST)"] }
};

var PAGES = ["setup", "day-1/lab", "day-2/lab", "day-3/lab", "day-4/lab", "day-5/lab", "day-5/vibe-coding"];
var QUIZZES = ["day1", "day2", "day3", "day4", "day5"];

/* ── Web app entry points ─────────────────────────────────────────────── */

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "invalid JSON" });
  }
  var roll = cleanRoll_(data.roll);
  if (!roll) return json_({ ok: false, error: "invalid roll number" });
  var name = cleanText_(data.name, 60);

  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var now = stamp_();
    touchStudent_(roll, name, now);
    if (data.type === "progress") saveProgress_(roll, name, data, now);
    else if (data.type === "quiz") saveQuiz_(roll, name, data, now);
    else if (data.type !== "hello") return json_({ ok: false, error: "unknown type" });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

function doGet(e) {
  try {
    return doGet_(e);
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doGet_(e) {
  var p = (e && e.parameter) || {};
  if (p.diag) {
    var linked = false;
    try { linked = !!ss_(); } catch (err) { linked = false; }
    return json_({ ok: true, service: "bootcamp-progress", version: 3, scriptId: ScriptApp.getScriptId(), sheetLinked: linked });
  }
  var roll = cleanRoll_(p.roll);
  if (!roll) return json_({ ok: true, service: "bootcamp-progress", version: 3 });
  var out = { ok: true, roll: roll, progress: {}, quizzes: {} };

  rows_(SHEETS.progress).forEach(function (r) {
    if (r[1] === roll) {
      var ids = [];
      try { ids = JSON.parse(r[8] || "[]"); } catch (err) { ids = []; }
      out.progress[r[4]] = { done: ids, total: Number(r[6]) || 0 };
    }
  });
  rows_(SHEETS.quizzes).forEach(function (r) {
    if (r[1] === roll) out.quizzes[String(r[0]).split("|")[1]] = { latest: Number(r[4]), best: Number(r[5]), total: Number(r[6]), attempts: Number(r[7]) };
  });
  return json_(out);
}

/* ── Savers ───────────────────────────────────────────────────────────── */

function saveProgress_(roll, name, data, now) {
  var page = String(data.page || "");
  if (PAGES.indexOf(page) < 0) throw new Error("unknown page " + page);
  var total = clampInt_(data.total, 0, 200);
  var done = (Array.isArray(data.done) ? data.done : [])
    .map(function (id) { return String(id).replace(/[^a-z0-9_-]/gi, "").slice(0, 80); })
    .filter(function (id, i, a) { return id && a.indexOf(id) === i; })
    .slice(0, total || 200);
  var pct = total ? Math.round(100 * done.length / total) : 0;
  upsert_(SHEETS.progress, roll + "|" + page, function () {
    return [roll + "|" + page, roll, name, dayLabel_(page), page, done.length, total, pct, JSON.stringify(done), now];
  });
}

function saveQuiz_(roll, name, data, now) {
  var quiz = String(data.quiz || "");
  if (QUIZZES.indexOf(quiz) < 0) throw new Error("unknown quiz " + quiz);
  var total = clampInt_(data.total, 1, 50);
  var score = clampInt_(data.score, 0, total);
  upsert_(SHEETS.quizzes, roll + "|" + quiz, function (old) {
    var best = old ? Math.max(Number(old[5]) || 0, score) : score;
    var attempts = old ? (Number(old[7]) || 0) + 1 : 1;
    return [roll + "|" + quiz, roll, name, quiz.replace("day", "Day "), score, best, total, attempts, now];
  });
}

function touchStudent_(roll, name, now) {
  var sh = sheet_(SHEETS.students);
  var last = sh.getLastRow();
  var rolls = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
  var i = rolls.indexOf(roll);
  if (i < 0) sh.appendRow([roll, name, now, now]);
  else sh.getRange(i + 2, 2, 1, 3).setValues([[name || sh.getRange(i + 2, 2).getValue(), sh.getRange(i + 2, 3).getValue(), now]]);
}

/* ── Helpers ──────────────────────────────────────────────────────────── */

function upsert_(def, key, buildRow) {
  var sh = sheet_(def);
  var last = sh.getLastRow();
  var keys = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
  var i = keys.indexOf(key);
  if (i < 0) {
    sh.appendRow(buildRow(null));
  } else {
    var range = sh.getRange(i + 2, 1, 1, def.headers.length);
    range.setValues([buildRow(range.getValues()[0])]);
  }
}

function rows_(def) {
  var sh = sheet_(def);
  var last = sh.getLastRow();
  return last > 1 ? sh.getRange(2, 1, last - 1, def.headers.length).getValues() : [];
}

/* Works both as a sheet-bound script (Extensions → Apps Script) and as a standalone
   project: standalone scripts use the spreadsheet whose ID setup() stored. */
function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (id) return SpreadsheetApp.openById(id);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  throw new Error("No spreadsheet linked. Run setup() once from the Apps Script editor of THIS project (scriptId " + ScriptApp.getScriptId() + ").");
}

function sheet_(def) {
  var ss = ss_();
  var sh = ss.getSheetByName(def.name);
  if (!sh) {
    sh = ss.insertSheet(def.name);
    sh.appendRow(def.headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, def.headers.length).setFontWeight("bold");
  }
  return sh;
}

function cleanRoll_(v) {
  var s = String(v == null ? "" : v).trim().toUpperCase();
  return /^[A-Z0-9]{5,15}$/.test(s) ? s : "";
}

function cleanText_(v, max) {
  var s = String(v == null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // never let a value be read as a spreadsheet formula
}

function clampInt_(v, lo, hi) {
  var n = Math.round(Number(v));
  if (!isFinite(n)) n = lo;
  return Math.min(hi, Math.max(lo, n));
}

function dayLabel_(page) {
  var m = /^day-(\d)/.exec(page);
  return m ? "Day " + m[1] : "Setup";
}

function stamp_() {
  return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm:ss");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ── One-time setup: run this once from the Apps Script editor ─────────── */

function setup() {
  var props = PropertiesService.getScriptProperties();
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    props.setProperty("SHEET_ID", active.getId());          // remember it for web-app requests too
  } else if (!props.getProperty("SHEET_ID")) {
    props.setProperty("SHEET_ID", SpreadsheetApp.create("VNR VJIET Bootcamp Progress").getId());
  }
  var ss = ss_();
  ss.setSpreadsheetTimeZone(TZ);
  [SHEETS.students, SHEETS.progress, SHEETS.quizzes].forEach(sheet_);
  sheet_(SHEETS.progress).hideColumns(1);
  sheet_(SHEETS.quizzes).hideColumns(1);

  var sum = ss.getSheetByName("Summary") || ss.insertSheet("Summary", 0);
  sum.clear();
  var rows = [
    ["Bootcamp progress summary", "", "", ""],
    ["Students registered", "=MAX(0, COUNTA(Students!A:A) - 1)", "", ""],
    ["", "", "", ""],
    ["Lab page", "Students started", "Completed (100%)", "Average % done"]
  ];
  PAGES.forEach(function (p) {
    rows.push([p,
      '=COUNTIF(Progress!E:E, "' + p + '")',
      '=COUNTIFS(Progress!E:E, "' + p + '", Progress!H:H, 100)',
      '=IFERROR(ROUND(AVERAGEIF(Progress!E:E, "' + p + '", Progress!H:H), 1), 0)']);
  });
  rows.push(["", "", "", ""]);
  rows.push(["Quiz", "Students attempted", "Average best score", "Perfect scores"]);
  QUIZZES.forEach(function (q) {
    var label = q.replace("day", "Day ");
    rows.push([label,
      '=COUNTIF(Quizzes!D:D, "' + label + '")',
      '=IFERROR(ROUND(AVERAGEIF(Quizzes!D:D, "' + label + '", Quizzes!F:F), 2), 0)',
      '=SUMPRODUCT((Quizzes!D2:D="' + label + '")*(Quizzes!F2:F=Quizzes!G2:G))']);
  });
  sum.getRange(1, 1, rows.length, 4).setValues(rows);
  sum.getRange("A1").setFontWeight("bold").setFontSize(14);
  [4, 6 + PAGES.length].forEach(function (r) { sum.getRange(r, 1, 1, 4).setFontWeight("bold").setBackground("#EEF3FB"); });
  sum.setColumnWidth(1, 200);
  sum.autoResizeColumns(2, 3);
  SpreadsheetApp.flush();
  Logger.log("Progress sheet ready: " + ss.getUrl());
  Logger.log("Script ID: " + ScriptApp.getScriptId() + "  (compare with ?diag=1 on the web-app URL)");
}

/* ── Maintenance: run these from the Apps Script editor (no redeploy needed) ── */

var SITE_STEPS_URL = "https://maddydevcg.github.io/vnrvjiet-agentic-ai-hackathon-2026/assets/steps.json";

/** Deletes every row whose roll number starts with ZZTEST (test data). */
function deleteTestRows() {
  var removed = 0;
  [[SHEETS.students, 1], [SHEETS.progress, 2], [SHEETS.quizzes, 2]].forEach(function (pair) {
    var sh = sheet_(pair[0]), col = pair[1], last = sh.getLastRow();
    if (last < 2) return;
    var vals = sh.getRange(2, col, last - 1, 1).getValues();
    for (var i = vals.length - 1; i >= 0; i--) {             // bottom-up so row numbers stay valid
      if (/^ZZTEST/i.test(String(vals[i][0]))) { sh.deleteRow(i + 2); removed++; }
    }
  });
  Logger.log("Deleted " + removed + " test row(s).");
}

/** Builds the "Steps" tab: every lab step with live counts of students who completed it. */
function buildStepReport() {
  var steps = JSON.parse(UrlFetchApp.fetch(SITE_STEPS_URL).getContentText());
  var ss = ss_();
  var sh = ss.getSheetByName("Steps") || ss.insertSheet("Steps", 1);
  sh.clear();
  var header = ["Day", "Page", "#", "Step", "Step ID", "Students completed", "% of students who started this lab", ""];
  var rows = [header], r = 2;
  PAGES.forEach(function (page) {
    (steps[page] || []).forEach(function (st, i) {
      rows.push([dayLabel_(page), page, i + 1, st.title, st.id,
        '=COUNTIFS(Progress!$E:$E, $B' + r + ', Progress!$I:$I, "*""" & $E' + r + ' & """*")',
        '=IFERROR(F' + r + ' / COUNTIF(Progress!$E:$E, $B' + r + '), 0)',
        '=SPARKLINE(G' + r + ', {"charttype","bar";"max",1;"color1","#1E4FD8"})']);
      r++;
    });
  });
  sh.getRange(1, 1, rows.length, header.length).setValues(rows);
  sh.getRange(1, 1, 1, header.length).setFontWeight("bold").setBackground("#EEF3FB");
  sh.getRange(2, 7, Math.max(rows.length - 1, 1), 1).setNumberFormat("0%");
  sh.setFrozenRows(1);
  sh.hideColumns(5);
  sh.setColumnWidth(4, 380);
  sh.setColumnWidth(8, 160);
  Logger.log("Steps tab ready: " + (rows.length - 1) + " steps across " + Object.keys(steps).length + " pages.");
}
