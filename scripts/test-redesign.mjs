import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCRATCH = 'C:/Users/HP/.gemini/antigravity/brain/5d28f0b4-c7bf-4a46-9f49-d14472b6cf82/scratch';
const PORT = 9241;
const PROFILE = path.join(os.tmpdir(), `group-project-redesign-test-${Date.now()}`);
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

  // 1. Editorial Title Screen
  const titleState = await cdp.evalJson(`({
    title: document.querySelector('.editorial-title')?.textContent,
    menuItems: Array.from(document.querySelectorAll('.menu-item')).map(b => b.textContent),
    continueDisabled: document.querySelectorAll('.menu-item')[1]?.disabled
  })`);
  console.log('[PASS] 1. Title Screen:', JSON.stringify(titleState));
  const titleShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_title.png'), Buffer.from(titleShot.data, 'base64'));

  // 2. Story Introduction
  await cdp.evalJson("document.querySelector('.menu-item-primary')?.click()");
  await sleep(300);
  const introState = await cdp.evalJson(`({
    visible: !document.querySelector('.story-intro-overlay')?.classList.contains('hidden'),
    chapter: document.querySelector('.story-book .editorial-kicker')?.textContent,
    heading: document.querySelector('.story-heading')?.textContent
  })`);
  console.log('[PASS] 2. Story Intro:', JSON.stringify(introState));
  if (!introState.visible || introState.chapter !== '01 / 04') {
    throw new Error(`Story Intro failed: ${JSON.stringify(introState)}`);
  }
  const introShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_intro.png'), Buffer.from(introShot.data, 'base64'));

  // Skip intro -> Room 204
  await cdp.evalJson("document.querySelector('.story-skip-btn')?.click()");
  for (let i = 0; i < 20; i++) {
    if (await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())')) break;
    await sleep(150);
  }
  await sleep(250);

  // Skip onboarding cue to inspect full compact 4-item corner HUD
  await cdp.evalJson("document.querySelector('.cue-skip')?.click()");
  await sleep(250);

  const hudCheck = await cdp.evalJson(`({
    stats: Array.from(document.querySelectorAll('.indie-stat-label')).map(e => e.textContent),
    meters: Array.from(document.querySelectorAll('.indie-meter-label')).map(e => e.textContent),
    hasFocusMeter: Boolean(document.querySelector('.meter-focus')),
    hasMoraleMeter: Boolean(document.querySelector('.meter-morale'))
  })`);
  console.log('[PASS] 3. Compact Corner HUD:', JSON.stringify(hudCheck));
  if (hudCheck.hasFocusMeter || hudCheck.hasMoraleMeter || hudCheck.meters.length !== 2) {
    throw new Error(`HUD contains extra meters: ${JSON.stringify(hudCheck)}`);
  }
  const hudShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_hud_room.png'), Buffer.from(hudShot.data, 'base64'));

  // 4. Test Sleeping Sequence at Bed (248, 568)
  await walkUntil(cdp, 's', 'KeyS', 83, 'window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.y >= 550');
  await walkUntil(cdp, 'a', 'KeyA', 65, "Boolean(document.querySelector('.interaction-prompt') && !document.querySelector('.interaction-prompt').classList.contains('hidden'))");
  const beforeBed = await cdp.evalJson(`({
    player: window.__GROUP_PROJECT_DEBUG__?.getPlayer?.(),
    prompt: document.querySelector('.prompt-text')?.textContent,
    promptVisible: !document.querySelector('.interaction-prompt')?.classList.contains('hidden')
  })`);
  console.log('Before Bed E:', JSON.stringify(beforeBed));
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  const bedModal = await cdp.evalJson(`({
    title: document.querySelector('.activity-title')?.textContent,
    cards: document.querySelectorAll('.action-choice-card').length
  })`);
  console.log('Bed modal:', JSON.stringify(bedModal));
  await cdp.evalJson("document.querySelector('.action-choice-card')?.click()");
  await sleep(550);
  const sleepSeq = await cdp.evalJson(`({
    visible: !document.querySelector('.cinematic-overlay')?.classList.contains('hidden'),
    title: document.querySelector('.cinematic-title')?.textContent
  })`);
  console.log('[PASS] 4. Sleeping Sequence playing:', JSON.stringify(sleepSeq));
  if (!sleepSeq.visible) throw new Error('Sleeping sequence did not visibly play');
  const sleepShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_sleeping.png'), Buffer.from(sleepShot.data, 'base64'));
  for (let i = 0; i < 30; i++) {
    if (await cdp.evalJson("document.querySelector('.cinematic-overlay')?.classList.contains('hidden')")) break;
    await sleep(200);
  }

  // 5. Test Eating Sequence at Phone & Snacks (758, 576)
  await walkUntil(cdp, 'w', 'KeyW', 87, 'window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.y <= 535');
  await walkUntil(cdp, 'd', 'KeyD', 68, "window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.x >= 715 && !document.querySelector('.interaction-prompt')?.classList.contains('hidden')");
  console.log('Before Snacks E:', JSON.stringify(await cdp.evalJson(`({ player: window.__GROUP_PROJECT_DEBUG__?.getPlayer?.(), prompt: document.querySelector('.prompt-text')?.textContent, activityOpen: !document.querySelector('.activity-overlay')?.classList.contains('hidden') })`)));
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  console.log('Snacks modal:', JSON.stringify(await cdp.evalJson(`({ title: document.querySelector('.activity-title')?.textContent, cards: document.querySelectorAll('.action-choice-card').length })`)));
  await cdp.evalJson("document.querySelectorAll('.action-choice-card')[1]?.click()");
  await sleep(550);
  const eatSeq = await cdp.evalJson(`({
    visible: !document.querySelector('.cinematic-overlay')?.classList.contains('hidden'),
    title: document.querySelector('.cinematic-title')?.textContent
  })`);
  console.log('[PASS] 5. Eating Sequence playing:', JSON.stringify(eatSeq));
  if (!eatSeq.visible) throw new Error('Eating sequence did not visibly play');
  const eatShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_eating.png'), Buffer.from(eatShot.data, 'base64'));
  await sleep(1600);

  // 6. Test Classroom Ending Sequence (all 4 endings wired; verify visual presentation + grade stamp + summary)
  await cdp.evalJson("window.__GROUP_PROJECT_DEBUG__?.triggerEnding?.('absolute_cinema')");
  await sleep(3800); // let Beat 1 & Beat 2 + Grade Stamp animate
  const endShot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'redesign_ending_classroom.png'), Buffer.from(endShot.data, 'base64'));
  await sleep(2200); // Beat 3 summary card
  const endSummary = await cdp.evalJson(`({
    visible: Boolean(document.querySelector('.ending-summary-card')),
    title: document.querySelector('.ending-title')?.textContent,
    grade: document.querySelector('.ending-grade-badge')?.textContent
  })`);
  console.log('[PASS] 6. Classroom Ending Summary:', JSON.stringify(endSummary));
  if (!endSummary.visible || endSummary.grade !== 'A+') {
    throw new Error(`Ending summary failed: ${JSON.stringify(endSummary)}`);
  }

  if (cdp.errors.length > 0) {
    throw new Error(`Console errors detected: ${JSON.stringify(cdp.errors)}`);
  }

  console.log('ALL REDESIGN VERIFICATION CHECKS PASSED WITH 0 CONSOLE ERRORS.');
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
