// Headless-Chrome smoke test for Rebar BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9239;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--remote-debugging-port=' + PORT,
  '--window-size=' + WIDTH + ',' + HEIGHT,
  'about:blank',
], { stdio: 'ignore' });

let ws;
try {
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      break;
    } catch { await sleep(250); }
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: true });
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const setVal = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("input", { bubbles: true }))`);
  };
  const setValChange = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("change", { bubbles: true }))`);
  };
  const setSel = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("change", { bubbles: true }))`);
  };
  const clickTab = async (tab) => {
    await evalJs(`document.querySelector('[data-tab="${tab}"]').click()`);
    await sleep(300);
  };
  const getStore = () => evalJs('JSON.parse(localStorage.getItem("rebarBD.v1") || "{}")');

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(500);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(500);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title', (await evalJs('document.title')).includes('Rebar BD'));
  check('app heading rendered', (await evalJs('document.querySelector("h1").textContent')) === 'Rebar BD');
  check('tagline EN', (await evalJs('document.querySelector(".tagline").textContent')).includes('Rod quantity'));
  check('4 tabs', (await evalJs('document.querySelectorAll(".tab-btn").length')) === 4);
  check('weight table 6 rows', (await evalJs('document.querySelectorAll("#weight-body tr").length')) === 6);
  check('12mm bar 0.888 kg/m', (await evalJs('document.getElementById("weight-body").textContent')).includes('0.888 kg/m'));
  check('25mm bar 3.853 kg/m', (await evalJs('document.getElementById("weight-body").textContent')).includes('3.853 kg/m'));
  check('project empty state', (await evalJs('document.getElementById("project-empty").textContent')).includes('No elements added yet'));
  check('stat total 0.00 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '0.00 kg');
  check('stat cost dash (no price)', (await evalJs('document.getElementById("stat-cost").textContent')) === '—');
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));

  // ---- Slab: validation + calculate + add ----
  await setVal('slab-spacing', '40');
  await evalJs('document.querySelector("#slab-form button[type=submit]").click()');
  await sleep(300);
  check('slab spacing 40 shows error', (await evalJs('document.getElementById("slab-error").textContent')).includes('50–500 mm'));
  check('no result after failed calc', (await evalJs('document.getElementById("slab-result").hidden')) === true);
  check('add disabled after failed calc', (await evalJs('document.getElementById("slab-add").disabled')) === true);
  await setVal('slab-length', '6');
  await setVal('slab-width', '4');
  await setSel('slab-dia', '12');
  await setVal('slab-spacing', '150');
  await evalJs('document.querySelector("#slab-form button[type=submit]").click()');
  await sleep(300);
  check('slab result 302.46 kg', (await evalJs('document.getElementById("slab-result").textContent')).includes('302.46 kg'));
  check('slab result 27 bars along length', (await evalJs('document.getElementById("slab-result").textContent')).includes('27 × 12 mm'));
  check('slab result total length 340.69 m', (await evalJs('document.getElementById("slab-result").textContent')).includes('340.69 m'));
  check('add enabled after calc', (await evalJs('document.getElementById("slab-add").disabled')) === false);
  await evalJs('document.getElementById("slab-add").click()');
  await sleep(400);
  check('slab stored', (await getStore()).elements.length === 1 && (await getStore()).elements[0].name === 'Slab 1');
  check('slab row in table', (await evalJs('document.getElementById("element-list").textContent')).includes('Slab 1'));
  check('project total 302.46 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '302.46 kg');
  check('project grand 317.58 kg (5% wastage)', (await evalJs('document.getElementById("stat-grand").textContent')) === '317.58 kg');
  await setValChange('price-input', '95');
  await sleep(300);
  check('cost ৳30,170 at 95/kg', (await evalJs('document.getElementById("stat-cost").textContent')) === '৳30,170', await evalJs('document.getElementById("stat-cost").textContent'));
  await setValChange('wastage-input', '25');
  await sleep(300);
  check('wastage 25 rejected', (await evalJs('document.getElementById("settings-error").textContent')).includes('0–20%'));
  check('wastage stays 5 after rejection', (await getStore()).wastagePct === 5);
  await setValChange('wastage-input', '5');

  // ---- Beam: defaults -> 52.54 kg, 34 stirrups ----
  await clickTab('beam');
  await evalJs('document.querySelector("#beam-form button[type=submit]").click()');
  await sleep(300);
  check('beam result 52.54 kg', (await evalJs('document.getElementById("beam-result").textContent')).includes('52.54 kg'));
  check('beam stirrups 34 shown', (await evalJs('document.getElementById("beam-result").textContent')).includes('34 × 8 mm'));
  await evalJs('document.getElementById("beam-add").click()');
  await sleep(400);
  check('2 elements stored', (await getStore()).elements.length === 2);
  check('project total 355.00 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '355.00 kg');
  check('project grand 372.75 kg', (await evalJs('document.getElementById("stat-grand").textContent')) === '372.75 kg');

  // ---- Column: defaults -> 33.60 kg ----
  await clickTab('column');
  await evalJs('document.querySelector("#column-form button[type=submit]").click()');
  await sleep(300);
  check('column result 33.60 kg', (await evalJs('document.getElementById("column-result").textContent')).includes('33.60 kg'));
  check('column ties 21 shown', (await evalJs('document.getElementById("column-result").textContent')).includes('21 × 8 mm'));
  await evalJs('document.getElementById("column-add").click()');
  await sleep(400);
  check('3 elements stored', (await getStore()).elements.length === 3);
  check('project total 388.60 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '388.60 kg');

  // ---- Footing: defaults -> 28.69 kg ----
  await clickTab('footing');
  await evalJs('document.querySelector("#footing-form button[type=submit]").click()');
  await sleep(300);
  check('footing result 28.69 kg', (await evalJs('document.getElementById("footing-result").textContent')).includes('28.69 kg'));
  check('footing 10 bars each way', (await evalJs('document.getElementById("footing-result").textContent')).includes('10 × 12 mm'));
  await evalJs('document.getElementById("footing-add").click()');
  await sleep(400);
  check('4 elements stored', (await getStore()).elements.length === 4);
  check('project total 417.29 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '417.29 kg');

  // ---- Delete first element (slab) ----
  await evalJs('document.querySelector("#element-list .btn-danger").click()');
  await sleep(400);
  check('delete leaves 3 elements', (await getStore()).elements.length === 3);
  check('project total 114.83 kg after delete', (await evalJs('document.getElementById("stat-total").textContent')) === '114.83 kg');

  // ---- Demo project ----
  await evalJs('document.getElementById("demo-btn").click()');
  await sleep(400);
  check('demo loads 3 elements', (await getStore()).elements.length === 3);
  check('demo total 388.60 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '388.60 kg');
  check('demo note visible', (await evalJs('document.getElementById("demo-note").hidden')) === false);

  // ---- Export / import ----
  await evalJs(`(() => {
    const f = new File([JSON.stringify({ app: 'wrong' })], 'bad.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('bad import rejected, elements kept', (await getStore()).elements.length === 3);
  check('bad import message shown', (await evalJs('document.getElementById("import-msg").textContent')).includes('not a valid'));
  await evalJs(`(() => {
    const payload = { app: 'rebar-bd', version: 1, wastagePct: 5, pricePerKg: 100,
      elements: [{ name: 'Imported Beam', type: 'beam', totalKg: 52.54 }] };
    const f = new File([JSON.stringify(payload)], 'good.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('good import replaces elements', (await getStore()).elements.length === 1 && (await getStore()).elements[0].name === 'Imported Beam');
  check('imported total 52.54 kg', (await evalJs('document.getElementById("stat-total").textContent')) === '52.54 kg');
  check('imported cost ৳5,517 at 100/kg', (await evalJs('document.getElementById("stat-cost").textContent')) === '৳5,517', await evalJs('document.getElementById("stat-cost").textContent'));

  // ---- Reload persistence ----
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(500);
  check('imported element survives reload', (await getStore()).elements[0].name === 'Imported Beam');
  check('imported row after reload', (await evalJs('document.getElementById("element-list").textContent')).includes('Imported Beam'));

  // ---- Language toggle ----
  await evalJs('document.getElementById("lang-toggle").click()');
  await sleep(400);
  check('BN tagline after toggle', (await evalJs('document.querySelector(".tagline").textContent')).includes('রডের পরিমাণ'));
  check('BN tab label', (await evalJs('document.querySelector(\'[data-tab="slab"]\').textContent')) === 'স্ল্যাব');
  check('BN total uses Bengali digits', (await evalJs('document.getElementById("stat-total").textContent')) === '৫২.৫৪ kg');
  check('language persisted', (await getStore()).lang === 'bn');
  await evalJs('document.getElementById("lang-toggle").click()');
  await sleep(400);
  check('back to EN tagline', (await evalJs('document.querySelector(".tagline").textContent')).includes('Rod quantity'));

  // ---- Layout / errors ----
  const overflow = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  check('no horizontal overflow', overflow === 0, 'overflow=' + overflow);
  check('no console errors during whole run', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests during whole run', failedReqs.length === 0, failedReqs.join(' | '));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ROOT, 'tests', `smoke-${WIDTH}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`screenshot saved: tests/smoke-${WIDTH}.png`);
} catch (e) {
  console.log('  FAIL smoke harness error :: ' + (e && e.message ? e.message : e));
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  chrome.kill();
}

console.log(`\nsmoke @ ${WIDTH}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
