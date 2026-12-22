import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9245;
const PROFILE = path.join(os.tmpdir(), `group-project-release-test-${Date.now()}`);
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

const results = [];
const assert = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
};

try {
  const wsUrl = await waitForWsUrl();
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1366,
    height: 768,
    deviceScaleFactor: 1,
    mobile: false
  });

  await cdp.send('Page.navigate', { url: 'http://localhost:5173' });
  await sleep(1500);
  await cdp.evalJson(`localStorage.clear(); location.reload();`);
  await sleep(1500);

  // Start fresh run
  await cdp.evalJson(`document.querySelector('.menu-item-primary')?.click();`);
  await sleep(400);
  await cdp.evalJson(`document.querySelector('.story-skip-btn')?.click();`);
  await sleep(1000);
  await cdp.evalJson(`document.querySelector('.cue-skip')?.click();`);
  await sleep(300);

  // 1. Verify 8-hour initial deadline (480m)
  const initState = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    return {
      timeRemaining: s.timeRemaining,
      hunger: s.player.hunger,
      energy: s.player.energy,
      deadlineText: document.querySelector('.indie-stat-val')?.textContent
    };
  })()`);
  assert(
    'Initial deadline is 8h 00m (480m)',
    initState.timeRemaining === 480 && initState.deadlineText === '8h 00m',
    JSON.stringify(initState)
  );

  // 2. Center-screen time feedback + passive hunger & energy depletion
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.advanceTime(30, 'Test Activity');`);
  await sleep(250);
  const centerCheck = await cdp.evalJson(`(() => {
    const el = document.querySelector('.time-delta-badge');
    const r = el ? el.getBoundingClientRect() : null;
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    return {
      visible: Boolean(el && !el.classList.contains('hidden')),
      isMajor: Boolean(el?.classList.contains('time-delta-major')),
      cx: r ? Math.round(r.left + r.width / 2) : 0,
      winCenterX: Math.round(window.innerWidth / 2),
      text: el?.textContent?.trim(),
      timeRemaining: s.timeRemaining,
      hunger: s.player.hunger,
      energy: s.player.energy
    };
  })()`);
  assert(
    'Center-screen time feedback renders centrally with single exact deduction',
    centerCheck.visible &&
      centerCheck.isMajor &&
      Math.abs(centerCheck.cx - centerCheck.winCenterX) < 30 &&
      centerCheck.timeRemaining === 450,
    JSON.stringify(centerCheck)
  );
  assert(
    'Passive hunger & energy drain with elapsed time',
    centerCheck.hunger < initState.hunger && centerCheck.energy < initState.energy,
    `hunger ${initState.hunger}->${centerCheck.hunger}, energy ${initState.energy}->${centerCheck.energy}`
  );

  // 3. Location transition Hostel -> Mess -> Hostel (no stuck input!)
  await walkUntil(
    cdp,
    's',
    'KeyS',
    83,
    "window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.y >= 610 && !document.querySelector('.interaction-prompt')?.classList.contains('hidden')"
  );
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(250);
  await cdp.evalJson(`document.querySelectorAll('.action-choice-card')[0]?.click();`);
  await sleep(1100);
  const inMess = await cdp.evalJson(`(() => {
    const p = window.__GROUP_PROJECT_DEBUG__?.getPlayer?.();
    return {
      loc: window.__GROUP_PROJECT_DEBUG__?.location || 'unknown',
      locked: p?.movementLocked,
      yBefore: p?.y
    };
  })()`);
  await holdKey(cdp, 'w', 'KeyW', 87, 400);
  const yAfterMessMove = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__?.getPlayer?.()?.y`);
  assert(
    'Cinematic transition Hostel -> Mess completes with unlocked movement',
    inMess.loc === 'mess' && inMess.locked === false && yAfterMessMove < inMess.yBefore - 15,
    `loc=${inMess.loc}, locked=${inMess.locked}, y=${inMess.yBefore}->${yAfterMessMove}`
  );

  // Return to Hostel
  await walkUntil(
    cdp,
    's',
    'KeyS',
    83,
    "window.__GROUP_PROJECT_DEBUG__?.getPlayer()?.y >= 610 && !document.querySelector('.interaction-prompt')?.classList.contains('hidden')"
  );
  await holdKey(cdp, 'e', 'KeyE', 69, 90);
  await sleep(1100);
  const backInHostel = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__?.getState?.();
    const p = window.__GROUP_PROJECT_DEBUG__?.getPlayer?.();
    return { loc: s?.currentLocation, locked: p?.movementLocked };
  })()`);
  assert(
    'Cinematic transition Mess -> Hostel completes with unlocked movement',
    backInHostel.loc === 'hostel' && backInHostel.locked === false,
    JSON.stringify(backInHostel)
  );

  // 4. Test smaller viewport (960x640) layout & HUD visibility
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 960,
    height: 640,
    deviceScaleFactor: 1,
    mobile: false
  });
  await sleep(250);
  const smallViewport = await cdp.evalJson(`(() => {
    const hud = document.querySelector('.indie-hud')?.getBoundingClientRect();
    const phoneBtn = document.querySelector('.indie-phone-btn')?.getBoundingClientRect();
    return {
      hudInBounds: Boolean(hud && hud.right <= 960 && hud.bottom <= 640),
      phoneInBounds: Boolean(phoneBtn && phoneBtn.right <= 960 && phoneBtn.top >= 0)
    };
  })()`);
  assert(
    'Smaller viewport (960x640) keeps HUD and Phone controls cleanly in bounds',
    smallViewport.hudInBounds && smallViewport.phoneInBounds,
    JSON.stringify(smallViewport)
  );

  // 5. Urgency Stages (3h -> 2h -> 1h) + Vignette + Critical HUD
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.setTimeRemaining(185);`);
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.advanceTime(10, 'Stage 1 Check');`);
  await sleep(150);
  const stage1 = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.getState().urgencyStage`);
  assert('Urgency Stage 1 activates at <= 3h remaining', stage1 === 1, `stage=${stage1}`);

  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.setTimeRemaining(65);`);
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.advanceTime(10, 'Final Hour Check');`);
  await sleep(200);
  // Dismiss Faculty Bomb if it triggered simultaneously
  await cdp.evalJson(`document.querySelector('.disaster-choice-btn')?.click();`);
  await sleep(200);
  const stage3 = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    return {
      stage: s.urgencyStage,
      vignette3: document.querySelector('.urgency-vignette')?.classList.contains('urgency-3'),
      criticalHud: Boolean(document.querySelector('.deadline-critical'))
    };
  })()`);
  assert(
    'Urgency Stage 3 (Full Panic <= 1h) activates vignette & critical HUD',
    stage3.stage === 3 && stage3.vignette3 && stage3.criticalHud,
    JSON.stringify(stage3)
  );

  // 6. Deadline Reached -> Dramatic Panic Sequence -> Classroom Ending
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.setTimeRemaining(5);`);
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.advanceTime(10, 'Final Push');`);
  await sleep(300);
  const panicCheck = await cdp.evalJson(`(() => {
    const card = document.querySelector('.deadline-panic-card');
    const visible = Boolean(card && !card.closest('.disaster-overlay')?.classList.contains('hidden'));
    const reactions = document.querySelectorAll('.deadline-reaction-row').length;
    return { visible, reactions };
  })()`);
  assert(
    'Deadline triggers contextual Deadline Panic sequence with 3 teammate reactions',
    panicCheck.visible && panicCheck.reactions === 3,
    JSON.stringify(panicCheck)
  );

  await cdp.evalJson(`document.querySelector('.deadline-panic-card .btn-primary')?.click();`);
  await sleep(1400);
  const endingCheck = await cdp.evalJson(`({
    loc: window.__GROUP_PROJECT_DEBUG__?.getState?.()?.currentLocation,
    runStatus: window.__GROUP_PROJECT_DEBUG__?.getState?.()?.runStatus,
    panicHidden: document.querySelector('.deadline-panic-card')?.closest('.disaster-overlay')?.classList.contains('hidden'),
    hasSkipBtn: Boolean(document.querySelector('.ending-skip-btn'))
  })`);
  assert(
    'Deadline Panic transitions cleanly into EndingScene',
    endingCheck.loc === 'ending' || endingCheck.hasSkipBtn,
    JSON.stringify(endingCheck)
  );

  assert('Zero console errors during entire final release QA', cdp.errors.length === 0, `errors=${cdp.errors.length}`);

  ws.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed.`);
  process.exitCode = failed.length === 0 ? 0 : 1;
} finally {
  browser.kill();
  await sleep(300);
  try {
    fs.rmSync(PROFILE, { recursive: true, force: true });
  } catch {
    // ignore Windows file lock
  }
}
