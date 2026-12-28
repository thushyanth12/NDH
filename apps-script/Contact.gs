// Bound to CLIENT RESPONSE. Run setupContact once from its Apps Script editor.
const HEADERS = ['Timestamp', 'Name', 'Email', 'Service', 'Project description', 'Submission ID'];

function setupContact() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetById(0);
  if (!sheet || book.getName() !== 'CLIENT RESPONSE') throw new Error('Check the bound spreadsheet.');
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#151515').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 175);
    sheet.setColumnWidths(2, 3, 220);
    sheet.setColumnWidth(5, 420);
  }
  checkHeaders_(sheet);
  sheet.hideColumns(6);
  const properties = PropertiesService.getScriptProperties();
  properties.setProperty('NDH_SHEET_ID', book.getId());
  if (!properties.getProperty('NDH_CONTACT_SECRET')) {
    properties.setProperty('NDH_CONTACT_SECRET', Utilities.getUuid() + Utilities.getUuid());
  }
}

function checkHeaders_(sheet) {
  const row = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  if (!HEADERS.every((title, i) => title === row[i])) throw new Error('Unexpected column headings.');
}

function receipt_(id) {
  return ContentService.createTextOutput(JSON.stringify({ ok: !!id, submissionId: id }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const config = PropertiesService.getScriptProperties().getProperties();
    const data = JSON.parse(e.postData.contents);
    if (!config.NDH_CONTACT_SECRET || config.NDH_CONTACT_SECRET.length < 32 ||
        data.secret !== config.NDH_CONTACT_SECRET) return receipt_();
    const id = data.submissionId;
    const answers = [data.name, data.email, data.service, data.message];
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id) ||
        answers.some(value => typeof value !== 'string' || !value.trim() || value.length > 5000)) {
      return receipt_();
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(8000);
    try {
      const sheet = SpreadsheetApp.openById(config.NDH_SHEET_ID).getSheetById(0);
      checkHeaders_(sheet);
      const last = sheet.getLastRow();
      let row = last + 1;
      if (last > 1) {
        // Clearing A:E can leave a retry ID in F. Only real responses occupy a row.
        const entries = sheet.getRange(2, 1, last - 1, 6).getValues();
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.slice(0, 5).some(value => value !== '')) {
            if (entry[5] === id) return receipt_(id);
          } else if (row > last && sheet.getRange(i + 2, 1, 1, 5).isBlank()) {
            // Keep checking later rows for retries before filling the first gap.
            row = i + 2;
          }
        }
      }
      // Escape formulas before writing the answers and retry ID in a single operation.
      const text = answers.map(value => /^[=+@'-]/.test(value) ? "'" + value : value);
      if (row > sheet.getMaxRows()) sheet.insertRowAfter(last);
      sheet.getRange(row, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      sheet.getRange(row, 2, 1, 5).setNumberFormat('@');
      sheet.getRange(row, 1, 1, 6).setValues([[new Date(), ...text, id]]);
      SpreadsheetApp.flush();
      return receipt_(sheet.getRange(row, 6).getValue() === id ? id : undefined);
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    // Return no submitted values or internal errors to public callers.
    return receipt_();
  }
}
