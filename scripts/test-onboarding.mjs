import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const SCRATCH = 'C:/Users/HP/.gemini/antigravity/brain/5d28f0b4-c7bf-4a46-9f49-d14472b6cf82/scratch';
const PORT = 9239;
const PROFILE = path.join(os.tmpdir(), `group-project-onboarding-test-${Date.now()}`);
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

  // 1. Verify NO WASD label on title screen
  const titleHint = await cdp.evalJson("document.querySelector('.controls-summary')?.textContent");
  if (!titleHint || titleHint.includes('WASD')) {
    throw new Error(`Unexpected WASD text on title screen: ${titleHint}`);
  }
  console.log('[PASS] Title controls hint has no WASD:', titleHint);

  // Start game (fresh Episode 1)
  await cdp.evalJson("document.querySelector('.btn-primary')?.click()");
  for (let i = 0; i < 20; i++) {
    if (await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())')) break;
    await sleep(150);
  }
  await sleep(250);

  const ep1 = await cdp.evalJson(`({
    tag: document.querySelector('.onboarding-tag')?.textContent,
    hudHint: document.querySelector('.hud-bottom-hint')?.textContent,
    metersHidden: document.querySelector('.meter-hunger')?.classList.contains('hidden')
  })`);
  console.log('[PASS] Episode 1 state:', JSON.stringify(ep1));
  if (ep1.tag !== 'Episode 1/6' || !ep1.metersHidden || ep1.hudHint.includes('WASD')) {
    throw new Error(`Episode 1 assertion failed: ${JSON.stringify(ep1)}`);
  }

  const ep1Shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SCRATCH, 'onboarding_ep1.png'), Buffer.from(ep1Shot.data, 'base64'));

  // 2. Move with W/A (verify WASD still works!) to Gamer (332, 368) and talk
  await holdKey(cdp, 'a', 'KeyA', 65, 1850);
  await holdKey(cdp, 'w', 'KeyW', 87, 350);
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(200);
  // Close intro dialogue -> should now be Episode 2/6
  await cdp.evalJson("document.querySelector('.dialogue-footer .btn-primary')?.click()");
  await sleep(200);
  const ep2Tag = await cdp.evalJson("document.querySelector('.onboarding-tag')?.textContent");
  console.log('[PASS] After moving + talking to Gamer:', ep2Tag);
  if (ep2Tag !== 'Episode 2/6') throw new Error(`Expected Episode 2/6, got ${ep2Tag}`);

  // 3. Walk to Study Desk (630, 214) & open Laptop -> Episode 3/6
  await holdKey(cdp, 'd', 'KeyD', 68, 1250);
  await holdKey(cdp, 'w', 'KeyW', 87, 1300);
  const posAtDesk = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');
  console.log('Player pos before Laptop E:', JSON.stringify({ x: posAtDesk?.x, y: posAtDesk?.y }));
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  const ep3Tag = await cdp.evalJson("document.querySelector('.onboarding-tag')?.textContent");
  console.log('[PASS] After opening Laptop:', ep3Tag);
  if (ep3Tag !== 'Episode 3/6') throw new Error(`Expected Episode 3/6, got ${ep3Tag}`);

  // 4. Assign Vibe Manager to Research -> Episode 4/6 (meters unlock!)
  await cdp.evalJson("document.querySelectorAll('.task-row')[0]?.querySelectorAll('.assign-pill')[2]?.click()");
  await sleep(200);
  const ep4 = await cdp.evalJson(`({
    tag: document.querySelector('.onboarding-tag')?.textContent,
    hungerVisible: !document.querySelector('.meter-hunger')?.classList.contains('hidden')
  })`);
  console.log('[PASS] After assigning task:', JSON.stringify(ep4));
  if (ep4.tag !== 'Episode 4/6' || !ep4.hungerVisible) {
    throw new Error(`Expected Episode 4/6 with meters visible, got ${JSON.stringify(ep4)}`);
  }

  // Close Laptop modal
  await holdKey(cdp, 'Escape', 'Escape', 27, 70);
  await sleep(200);

  // 5. Reload page and verify localStorage resumes at Episode 4/6 (does not restart at Episode 1!)
  await cdp.send('Page.reload', { ignoreCache: false });
  await sleep(1400);
  await cdp.evalJson("document.querySelector('.btn-primary')?.click()");
  for (let i = 0; i < 20; i++) {
    if (await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())')) break;
    await sleep(150);
  }
  await sleep(250);
  const resumedTag = await cdp.evalJson("document.querySelector('.onboarding-tag')?.textContent");
  console.log('[PASS] Resumed after reload:', resumedTag);
  if (resumedTag !== 'Episode 4/6') throw new Error(`Expected resume at Episode 4/6, got ${resumedTag}`);

  // 6. Test Skip button -> onboarding completes & banner hides
  await cdp.evalJson("document.querySelector('.onboarding-skip')?.click()");
  await sleep(200);
  const afterSkip = await cdp.evalJson(`({
    bannerHidden: document.querySelector('.onboarding-banner')?.classList.contains('hidden')
  })`);
  console.log('[PASS] After Skip:', JSON.stringify(afterSkip));
  if (!afterSkip.bannerHidden) throw new Error('Expected onboarding banner to hide after Skip');

  if (cdp.errors.length > 0) {
    throw new Error(`Console errors: ${JSON.stringify(cdp.errors)}`);
  }

  console.log('ALL ONBOARDING TESTS (EPISODES, NO-WASD LABEL, RESUME, SKIP) PASSED WITH 0 ERRORS.');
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
