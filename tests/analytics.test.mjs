import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const client = readFileSync(join(root, 'assets/analytics.js'), 'utf8');
const { initializeTracking } = await import(`data:text/javascript;base64,${Buffer.from(client).toString('base64')}`);

function fixture(privacyControl = () => false) {
  const values = new Map();
  const sent = [];
  const control = () => ({ addEventListener(type, handler) { this[type] = handler; } });
  const accept = control();
  const reject = control();
  const settings = control();
  const panel = { dataset: {}, querySelector(selector) {
    if (selector === '[data-consent-accept]') return accept;
    if (selector === '[data-consent-reject]') return reject;
    return {};
  } };
  const documentRef = {
    querySelector: () => panel,
    querySelectorAll: () => [settings],
    addEventListener() {},
    documentElement: { lang: 'de' },
    location: { href: 'https://getpos.de/' },
    referrer: '',
  };
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const tracker = initializeTracking({ site: 'getpos', page: 'home', documentRef, storage, privacyControl,
    extendedTracking: false, send: event => sent.push(event), random: { getRandomValues: bytes => bytes.fill(1) } });
  return { accept, reject, tracker, sent, values };
}

test('only consent enables a page view and withdrawal removes the identifier', () => {
  const state = fixture();
  state.tracker.track('page_view');
  assert.equal(state.sent.length, 0);
  state.accept.click();
  assert.equal(state.sent.length, 1);
  assert.equal(state.sent[0].site, 'getpos');
  assert.equal(state.sent[0].event, 'page_view');
  assert.equal(state.sent[0].extended, undefined);
  state.reject.click();
  state.tracker.track('page_view');
  assert.equal(state.sent.length, 1);
  assert.equal(state.values.has('getpos.analytics.visitor.v3'), false);
});

test('GPC prevents consent and transmission', () => {
  const state = fixture(() => true);
  assert.equal(state.accept.disabled, true);
  state.accept.click();
  state.tracker.track('page_view');
  assert.equal(state.sent.length, 0);
});

test('loader enables the shared client only for the production HTTPS origin', () => {
  const code = readFileSync(join(root, 'assets/tracking.js'), 'utf8').replace(/import\('\.\/analytics\.js\?v=[0-9-]+'\)/, 'load()');
  for (const [origin, expected] of [['https://getpos.de', 1], ['http://127.0.0.1:19093', 0],
    ['http://getpos.de', 0], ['https://getpos.de:8443', 0], ['https://int.getpos.de', 0]]) {
    let loads = 0;
    runInNewContext(code, { location: { origin }, load: () => { loads++; } });
    assert.equal(loads, expected, origin);
  }
});