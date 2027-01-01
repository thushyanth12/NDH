import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import contact from '../netlify/functions/contact.mjs';

// Run the actual handler against a small in-memory substitute for Apps Script services.
function simulateSheets() {
  const rows = [];
  const emails = [];
  const props = {};
  const sheet = {
    getLastRow: () => rows.length, getMaxRows: () => 1000,
    setFrozenRows() {}, setColumnWidth() {}, setColumnWidths() {}, hideColumns() {},
    getRange(row, column, height = 1, width = 1) {
      return {
        setFontWeight() { return this; }, setBackground() { return this; },
        setFontColor() { return this; }, setNumberFormat() { return this; },
        setValues([values]) {
          assert.equal(values.length, width);
          rows[row - 1] = [...values];
          return this;
        },
        getValues: () => rows.slice(row - 1, row - 1 + height).map(r => r.slice(column - 1, column - 1 + width)),
        getValue: () => rows[row - 1][column - 1],
        isBlank() { return this.getValues().flat().every(value => value === ''); }
      };
    }
  };
  const book = { getSheetById: n => n === 0 && sheet, getName: () => 'CLIENT RESPONSE', getId: () => 'test' };
  const runtime = vm.createContext({
    MailApp: { sendEmail: mail => emails.push(mail) },
    SpreadsheetApp: { getActiveSpreadsheet: () => book, openById: id => id === 'test' && book, flush() {} },
    PropertiesService: { getScriptProperties: () => ({
      getProperties: () => props, setProperty: (k,v) => { props[k] = v; }, getProperty: k => props[k]
    }) },
    Utilities: { getUuid: randomUUID },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { createTextOutput: text => ({ setMimeType: () => text }), MimeType: { JSON: 'json' } }
  });
  vm.runInContext(readFileSync(new URL('../apps-script/Contact.gs', import.meta.url), 'utf8'), runtime);
  runtime.setupContact();
  return { rows, props, runtime, emails };
}

function send(input = {}) {
  const body = new URLSearchParams({
    name: 'Example', email: 'test@example.invalid', service: 'web-dev',
    message: 'Requesting a website', submissionId: randomUUID(), ...input
  });
  return contact(new Request('https://example.invalid/.netlify/functions/contact', { method: 'POST', body }));
}

test('the function and script save a single safe row even after a lost response', async t => {
  const { rows, props, runtime, emails } = simulateSheets();
  process.env.NDH_SCRIPT_URL = 'https://script.google.com/macros/s/test/exec';
  process.env.NDH_CONTACT_SECRET = props.NDH_CONTACT_SECRET;
  let loseReply = true;
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    const json = runtime.doPost({ postData: { contents: body } });
    if (loseReply) {
      loseReply = false;
      throw new Error('Dropped after write');
    }
    return new Response(json);
  });
  const data = { submissionId: randomUUID(), message: '=2+3 and more' };
  assert.equal((await send(data)).status, 502);
  assert.equal(rows.length, 2);
  assert.deepEqual(await (await send(data)).json(), { ok: true, submissionId: data.submissionId });
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1].slice(1), ['Example','test@example.invalid','Website',"'=2+3 and more", data.submissionId]);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, 'ninjadesignhub@gmail.com');
  assert.equal(emails[0].replyTo, 'test@example.invalid');
  assert.match(emails[0].body, /Name: Example\nEmail: test@example.invalid\nService: Website/);
  assert.ok(emails[0].body.endsWith(data.message));
  runtime.setupContact();
  assert.equal((await send()).status, 200);
  assert.equal(rows.length, 3);
  process.env.NDH_CONTACT_SECRET = randomUUID();
  assert.equal((await send()).status, 502);
  process.env.NDH_CONTACT_SECRET = props.NDH_CONTACT_SECRET;
  rows[0][1] = 'Wrong header';
  assert.equal((await send()).status, 502);
  assert.equal(rows.length, 3);
  assert.equal(emails.length, 2);
});

test('mail failure preserves receipt and row without retrying the notification', () => {
  const { rows, props, runtime } = simulateSheets();
  const submissionId = randomUUID();
  const event = { postData: { contents: JSON.stringify({
    secret: props.NDH_CONTACT_SECRET, submissionId, name: 'Test', email: 'test@example.invalid',
    service: 'Website', message: 'Test inquiry'
  }) } };
  let attempts = 0;
  runtime.MailApp.sendEmail = () => {
    attempts++;
    throw new Error('Quota exceeded');
  };
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(JSON.parse(runtime.doPost(event)), { ok: true, submissionId });
  }
  assert.equal(attempts, 1);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][5], submissionId);
});

test('reuse cleared rows from row 2 while preserving partial entries and later retries', () => {
  const { rows, props, runtime } = simulateSheets();
  const save = submissionId => JSON.parse(runtime.doPost({ postData: { contents: JSON.stringify({
    secret: props.NDH_CONTACT_SECRET, submissionId, name: 'Test', email: 'test@example.invalid',
    service: 'Website', message: 'Test message'
  }) } }));
  for (let i = 0; i < 5; i++) rows.push(['', '', '', '', '', randomUUID()]);
  const first = rows[1][5];
  assert.equal(save(first).ok, true);
  assert.equal(rows[1][1], 'Test');
  rows[3][2] = 'preserve@example.invalid';
  const later = randomUUID();
  rows[5] = [new Date(), 'Later', 'later@example.invalid', 'Website', 'Keep', later];
  assert.equal(save(later).ok, true);
  assert.equal(rows[2][1], '');
  for (const i of [2, 4, 6]) {
    const id = randomUUID();
    assert.equal(save(id).ok, true);
    assert.equal(rows[i][5], id);
  }
  assert.equal(rows[3][2], 'preserve@example.invalid');
  assert.equal(rows[5][1], 'Later');
});

test('invalid input, missing settings and non-JSON upstream replies cannot report success', async t => {
  const upstream = t.mock.method(globalThis, 'fetch', async () => new Response('<html>Sign in</html>'));
  for (const invalid of [{email:'a@b@c.com'}, {name:''}, {message:'short'}, {service:'unknown'},
    {'bot-field':'spam'}, {submissionId:'wrong'}, {message:'x'.repeat(5001)}]) {
    assert.equal((await send(invalid)).status, 400);
  }
  delete process.env.NDH_SCRIPT_URL;
  assert.equal((await send()).status, 503);
  assert.equal(upstream.mock.callCount(), 0);
  process.env.NDH_SCRIPT_URL = 'https://script.google.com/macros/s/test/exec';
  process.env.NDH_CONTACT_SECRET = randomUUID();
  assert.equal((await send()).status, 502);
});
