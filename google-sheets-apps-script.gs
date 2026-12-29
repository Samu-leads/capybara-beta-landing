/*
  CAPYBARA UPRISING — GOOGLE SHEET SIGN UP RECEIVER
  -------------------------------------------------
  HOW TO USE (also in MUSE-INSTRUCTIONS.md):
    1. Create a Google Sheet. Rename its first tab to "Signups" (or let this script create it).
    2. In the Sheet: Extensions > Apps Script. Delete the example code and paste this whole file.
    3. Save, then Deploy > New deployment > Web app.
         Execute as: Me
         Who has access: Anyone
       Copy the Web app URL (it ends with /exec).
    4. In Vercel, add that URL as an Environment Variable called GOOGLE_SHEET_WEBHOOK_URL and redeploy.
    5. Fill in the live sign up form once and check the row appears here.

  This script is called by /api/signup.js on Vercel (server to server), so there are no
  browser CORS problems and no Google credentials are stored in the website repository.
*/

var SHEET_NAME = 'Signups';
var HEADERS = ['Timestamp', 'Name', 'Email', 'Phone', 'Source', 'Contacted', 'Notes'];

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'Capybara Uprising beta sign ups' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '{}';
    var data = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setFontWeight('bold')
        .setBackground('#EFE9FF')
        .setFontColor('#1B1440');
      sheet.setFrozenRows(1);
      sheet.getRange('A2:A').setNumberFormat('dd mmm yyyy, hh:mm');
      sheet.setColumnWidth(1, 150);
      sheet.setColumnWidth(2, 170);
      sheet.setColumnWidth(3, 230);
      sheet.setColumnWidth(4, 150);
      sheet.setColumnWidth(5, 150);
      sheet.setColumnWidth(6, 110);
      sheet.setColumnWidth(7, 320);

      var rule = SpreadsheetApp.newDataValidation()
        .requireValueInList(['No', 'Yes'], true)
        .setAllowInvalid(false)
        .build();
      sheet.getRange('F2:F').setDataValidation(rule);
    }

    // Keep values simple and safe for the sheet.
    var name = String(data.name || '').trim().slice(0, 80);
    var email = String(data.email || '').trim().toLowerCase().slice(0, 160);
    var phone = String(data.phone || '').trim().slice(0, 24);
    var source = String(data.source || '').trim().slice(0, 80);

    if (!name || !email) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Name and email are required' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    sheet.appendRow([
      new Date(),
      name,
      email,
      phone,
      source,
      'No',   // Contacted: change to Yes in the Sheet once this person has been contacted
      ''      // Notes: add anything useful (date contacted, reply, etc.)
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
