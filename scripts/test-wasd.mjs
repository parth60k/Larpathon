import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

const BROWSER_PATH = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!BROWSER_PATH) {
  console.error('Could not locate Chrome or Edge executable.');
  process.exit(1);
}

const URL = process.env.TEST_URL ?? 'http://localhost:5173/';
const PORT = 9235;
const PROFILE = path.join(os.tmpdir(), `group-project-wasd-test-${Date.now()}`);
fs.mkdirSync(PROFILE, { recursive: true });

const browser = spawn(
  BROWSER_PATH,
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
  throw new Error('Timed out waiting for browser DevTools');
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

async function testKeyMovement(cdp, label, key, code, vk, expectedAxis, expectedSign) {
  const before = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');
  if (!before) throw new Error(`Debug hook missing before testing ${label}`);

  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(320);
  const during = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(100);
  const after = await cdp.evalJson('window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()');

  const dx = after.x - before.x;
  const dy = after.y - before.y;
  const delta = expectedAxis === 'x' ? dx : dy;
  const passed = expectedSign > 0 ? delta > 20 : delta < -20;

  console.log(
    `[${passed ? 'PASS' : 'FAIL'}] ${label.padEnd(14)} before=(${before.x},${before.y}) after=(${after.x},${after.y}) delta=(${dx},${dy}) phaserWasd=${JSON.stringify(during.phaserWasd)} pressed=${JSON.stringify(during.pressedCodes)}`
  );

  if (!passed) {
    throw new Error(`Movement assertion failed for ${label}: dx=${dx}, dy=${dy}`);
  }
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

  await cdp.send('Page.navigate', { url: URL });
  await sleep(1500);

  // Click New Game, then Skip Story Intro to enter Room 204
  await cdp.evalJson("document.querySelector('.menu-item-primary')?.click()");
  await sleep(300);
  await cdp.evalJson("document.querySelector('.story-skip-btn')?.click()");
  for (let i = 0; i < 20; i++) {
    const ready = await cdp.evalJson('Boolean(window.__GROUP_PROJECT_DEBUG__?.getPlayer?.())');
    if (ready) break;
    await sleep(150);
  }

  // Test lowercase W, A, S, D individually
  await testKeyMovement(cdp, 'KeyW (w)', 'w', 'KeyW', 87, 'y', -1);
  await testKeyMovement(cdp, 'KeyS (s)', 's', 'KeyS', 83, 'y', 1);
  await testKeyMovement(cdp, 'KeyA (a)', 'a', 'KeyA', 65, 'x', -1);
  await testKeyMovement(cdp, 'KeyD (d)', 'd', 'KeyD', 68, 'x', 1);

  // Test uppercase W, A, S, D individually (Caps Lock / Shift)
  await testKeyMovement(cdp, 'KeyW (W)', 'W', 'KeyW', 87, 'y', -1);
  await testKeyMovement(cdp, 'KeyS (S)', 'S', 'KeyS', 83, 'y', 1);
  await testKeyMovement(cdp, 'KeyA (A)', 'A', 'KeyA', 65, 'x', -1);
  await testKeyMovement(cdp, 'KeyD (D)', 'D', 'KeyD', 68, 'x', 1);

  // Test Arrow keys individually
  await testKeyMovement(cdp, 'ArrowUp', 'ArrowUp', 'ArrowUp', 38, 'y', -1);
  await testKeyMovement(cdp, 'ArrowDown', 'ArrowDown', 'ArrowDown', 40, 'y', 1);
  await testKeyMovement(cdp, 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 37, 'x', -1);
  await testKeyMovement(cdp, 'ArrowRight', 'ArrowRight', 'ArrowRight', 39, 'x', 1);

  if (cdp.errors.length > 0) {
    throw new Error(`Console errors detected: ${JSON.stringify(cdp.errors)}`);
  }

  console.log('ALL 12 INDIVIDUAL MOVEMENT TESTS PASSED WITH 0 CONSOLE ERRORS.');
  ws.close();
} finally {
  browser.kill();
  await sleep(300);
  try {
    fs.rmSync(PROFILE, { recursive: true, force: true });
  } catch {
    // Ignore Windows file lock on temp browser profile cleanup
  }
}
