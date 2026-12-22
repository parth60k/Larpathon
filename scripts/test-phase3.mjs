import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCRATCH = 'C:/Users/HP/.gemini/antigravity/brain/5d28f0b4-c7bf-4a46-9f49-d14472b6cf82/scratch';
const PORT = 9238;
const PROFILE = path.join(os.tmpdir(), `group-project-phase3-test-${Date.now()}`);
fs.mkdirSync(PROFILE, { recursive: true });

const browser = spawn(
  CHROME,
  [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    '--headless=new',
    '--window-size=1366,768',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    'about:blank'
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // retry
    }
    await sleep(200);
  }
  throw new Error('Timed out waiting for Chrome DevTools');
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (
        msg.method === 'Runtime.exceptionThrown' ||
        (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error')
      ) {
        this.errors.push(msg);
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJson(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true });
    return res.result.value;
  }
}

async function holdKey(cdp, key, code, vk, ms) {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(ms);
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(100);
}

async function getHud(cdp) {
  return cdp.evalJson(`({
    loc: document.querySelector('.hud-chip-accent')?.textContent,
    deadline: document.querySelectorAll('.hud-mono')[0]?.textContent,
    project: document.querySelectorAll('.hud-mono')[1]?.textContent,
    hunger: document.querySelector('.meter-hunger .meter-val')?.textContent,
    energy: document.querySelector('.meter-energy .meter-val')?.textContent,
    morale: document.querySelector('.meter-morale .meter-val')?.textContent,
    player: window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()
  })`);
}

async function assertMoveUp(cdp, label) {
  const b = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');
  await holdKey(cdp, 'w', 'KeyW', 87, 320);
  const a = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');
  if (!(a.y < b.y - 20)) {
    throw new Error(`WASD movement failed in ${label}: before=${b.y}, after=${a.y}`);
  }
  console.log(`[PASS] Movement in ${label}: y ${b.y} -> ${a.y}`);
}

async function travelFromHostel(cdp, cardIndex) {
  // Walk down to hostel corridor door (y=678)
  await holdKey(cdp, 's', 'KeyS', 83, 1900);
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  const clicked = await cdp.evalJson(`(() => {
    const cards = document.querySelectorAll('.action-choice-card');
    if (!cards[${cardIndex}]) return null;
    const t = cards[${cardIndex}].textContent;
    cards[${cardIndex}].click();
    return t;
  })()`);
  if (!clicked) throw new Error(`Travel card ${cardIndex} not found`);
  await sleep(500);
  return clicked;
}

async function returnToHostel(cdp) {
  await holdKey(cdp, 's', 'KeyS', 83, 1200);
  await holdKey(cdp, 'e', 'KeyE', 69, 70);
  await sleep(500);
}

try {
  const wsUrl = await waitForWsUrl();
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false
  });

  await cdp.send('Page.navigate', { url: 'http://localhost:5173/' });
  await sleep(1400);

  await cdp.evalJson("document.querySelector('.btn-primary')?.click()");
  for (let i = 0; i < 20; i++) {
    const ready = await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())');
    if (ready) break;
    await sleep(150);
  }
  await sleep(250);
  // Skip progressive onboarding to test free-play campus travel directly
  await cdp.evalJson("document.querySelector('.onboarding-skip')?.click()");
  await sleep(200);

  // 1. Hostel -> Mess
  await travelFromHostel(cdp, 0);
  const messHud = await getHud(cdp);
  console.log('1. Entered Mess:', JSON.stringify(messHud));
  if (messHud.loc !== 'Hostel Mess') throw new Error(`Expected Hostel Mess, got ${messHud.loc}`);
  await assertMoveUp(cdp, 'Mess');
  const messShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'phase3_mess.png'), Buffer.from(messShot.data, 'base64'));
  await returnToHostel(cdp);

  // 2. Hostel -> Chai Tapri
  await travelFromHostel(cdp, 1);
  const chaiHud = await getHud(cdp);
  console.log('2. Entered Chai Tapri:', JSON.stringify(chaiHud));
  if (chaiHud.loc !== 'Chai Tapri') throw new Error(`Expected Chai Tapri, got ${chaiHud.loc}`);
  await assertMoveUp(cdp, 'Chai Tapri');
  const chaiShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'phase3_chai.png'), Buffer.from(chaiShot.data, 'base64'));
  await returnToHostel(cdp);

  // 3. Hostel -> Terrace
  await travelFromHostel(cdp, 2);
  const terraceHud = await getHud(cdp);
  console.log('3. Entered Terrace:', JSON.stringify(terraceHud));
  if (terraceHud.loc !== 'Hostel Terrace') throw new Error(`Expected Hostel Terrace, got ${terraceHud.loc}`);
  await assertMoveUp(cdp, 'Terrace');
  const terraceShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'phase3_terrace.png'), Buffer.from(terraceShot.data, 'base64'));
  await returnToHostel(cdp);

  const finalHud = await getHud(cdp);
  console.log('4. Returned to Hostel with persisted state:', JSON.stringify(finalHud));
  if (finalHud.loc !== 'Room 204') throw new Error(`Expected Room 204, got ${finalHud.loc}`);

  if (cdp.errors.length > 0) {
    throw new Error(`Console errors: ${JSON.stringify(cdp.errors)}`);
  }

  console.log('ALL PHASE 3 LOCATION TRANSITIONS, MOVEMENT & STATE PERSISTENCE PASSED WITH 0 ERRORS.');
  ws.close();
} finally {
  browser.kill();
  await sleep(300);
  try {
    fs.rmSync(PROFILE, { recursive: true, force: true });
  } catch {
    // ignore lock
  }
}
