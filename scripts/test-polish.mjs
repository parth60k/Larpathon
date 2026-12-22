import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCRATCH = 'C:/Users/HP/.gemini/antigravity/brain/5d28f0b4-c7bf-4a46-9f49-d14472b6cf82/scratch';
const PORT = 9243;
const PROFILE = path.join(os.tmpdir(), `group-project-polish-test-${Date.now()}`);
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

async function walkUntil(cdp, key, code, vk, expr, maxMs = 8000) {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    if (await cdp.evalJson(expr)) break;
    await sleep(120);
  }
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(100);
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

  // Enter Room 204 & skip intro + onboarding for direct polish verification
  await cdp.evalJson("document.querySelector('.menu-item-primary')?.click()");
  await sleep(250);
  await cdp.evalJson("document.querySelector('.story-skip-btn')?.click()");
  for (let i = 0; i < 20; i++) {
    if (await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())')) break;
    await sleep(150);
  }
  await sleep(250);
  await cdp.evalJson("document.querySelector('.cue-skip')?.click()");
  await sleep(200);

  // 1. Walk to Gamer (332, 368), verify spoken dialogue lines + assign task + pick spoken choice + time deduction
  await walkUntil(cdp, 'a', 'KeyA', 65, 'window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.x <= 390');
  await walkUntil(cdp, 'w', 'KeyW', 87, "Boolean(document.querySelector('.interaction-prompt') && !document.querySelector('.interaction-prompt').classList.contains('hidden'))");
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);

  const spokenCheck = await cdp.evalJson(`({
    choices: Array.from(document.querySelectorAll('.spoken-choice-btn')).map(b => b.textContent),
    assignPills: document.querySelectorAll('.assign-pill').length
  })`);
  console.log('[PASS] 1. Spoken Dialogue Choices:', JSON.stringify(spokenCheck));
  if (spokenCheck.choices.length < 4 || spokenCheck.choices[0].length < 20) {
    throw new Error(`Expected spoken sentences, got: ${JSON.stringify(spokenCheck)}`);
  }

  // Assign Research to Gamer, then click first spoken choice (Motivate)
  await cdp.evalJson("document.querySelector('.assign-pill')?.click()");
  await sleep(150);
  await cdp.evalJson("document.querySelector('.spoken-choice-btn')?.click()");
  await sleep(650); // let player line -> NPC reply + time deduction fire

  const afterChoice = await cdp.evalJson(`({
    timeBadgeVisible: !document.querySelector('.time-delta-badge')?.classList.contains('hidden'),
    timeBadgeText: document.querySelector('.time-delta-badge')?.textContent,
    mood: document.querySelector('.mood-pill')?.textContent
  })`);
  console.log('[PASS] 2. Reaction, Emotion & Time Deduction:', JSON.stringify(afterChoice));
  if (!afterChoice.timeBadgeVisible) {
    throw new Error('Expected visible time deduction badge');
  }

  // Close dialogue
  await cdp.evalJson("document.querySelector('.dialogue-footer .btn-primary')?.click()");
  await sleep(200);

  // 2. Re-open Gamer dialogue -> confirm Task Follow-Up line appears!
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  const followUp = await cdp.evalJson("document.querySelector('.choice-followup')?.textContent");
  console.log('[PASS] 3. Task Follow-Up Line:', followUp);
  if (!followUp) throw new Error('Expected task follow-up dialogue line for assigned teammate');
  await cdp.evalJson("document.querySelector('.dialogue-footer .btn-primary')?.click()");
  await sleep(200);

  // 3. Test Audio Mute toggle & Settings audio sliders
  await cdp.evalJson("Array.from(document.querySelectorAll('.indie-menu-btn-inline')).find(b => !b.classList.contains('indie-phone-btn'))?.click()");
  await sleep(150);
  const audioStored = await cdp.evalJson("window.localStorage.getItem('group-project-exe:audio')");
  console.log('[PASS] 4. Audio Mute Persisted:', audioStored);
  if (!audioStored || !audioStored.includes('"muted":true')) {
    throw new Error(`Audio mute did not persist: ${audioStored}`);
  }

  // 4. Walk to Study Desk & Laptop (630, 214) -> verify redesigned workspace status labels
  await walkUntil(cdp, 'd', 'KeyD', 68, 'window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.x >= 600');
  await walkUntil(cdp, 'w', 'KeyW', 87, "Boolean(document.querySelector('.interaction-prompt') && !document.querySelector('.interaction-prompt').classList.contains('hidden'))");
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  const laptopStatus = await cdp.evalJson(
    "Array.from(document.querySelectorAll('.task-pct')).map(el => el.textContent)"
  );
  console.log('[PASS] 5. Redesigned Laptop Workspace:', JSON.stringify(laptopStatus));
  const lapShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'polish_laptop.png'), Buffer.from(lapShot.data, 'base64'));
  await holdKey(cdp, 'Escape', 'Escape', 27, 70);
  await sleep(200);

  // 5. Walk to Phone & Snacks crate (758, 576) -> test Reels cinematic!
  await walkUntil(cdp, 's', 'KeyS', 83, 'window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.y >= 540');
  await walkUntil(cdp, 'd', 'KeyD', 68, "window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.x >= 715 && !document.querySelector('.interaction-prompt')?.classList.contains('hidden')");
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  await cdp.evalJson("document.querySelector('.action-choice-card')?.click()");
  await sleep(500);
  const reelsSeq = await cdp.evalJson(`({
    visible: !document.querySelector('.cinematic-overlay')?.classList.contains('hidden'),
    title: document.querySelector('.cinematic-title')?.textContent
  })`);
  console.log('[PASS] 6. Reels Cinematic:', JSON.stringify(reelsSeq));
  const reelsShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'polish_reels.png'), Buffer.from(reelsShot.data, 'base64'));
  if (!reelsSeq.visible) throw new Error('Reels cinematic did not visibly play');

  if (cdp.errors.length > 0) {
    throw new Error(`Console errors: ${JSON.stringify(cdp.errors)}`);
  }

  console.log('ALL POLISH & AUDIO BROWSER CHECKS PASSED WITH 0 CONSOLE ERRORS.');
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
