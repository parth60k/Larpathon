import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9244;
const PROFILE = path.join(os.tmpdir(), `group-project-chaos-test-${Date.now()}`);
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

async function tapKey(cdp, key, code, vk) {
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(70);
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: vk,
    nativeVirtualKeyCode: vk
  });
  await sleep(160);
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

  await cdp.send('Page.navigate', { url: 'http://localhost:5173' });
  await sleep(1500);

  // Fresh save
  await cdp.evalJson(`localStorage.clear(); location.reload();`);
  await sleep(1600);

  // New Game -> Skip Story Intro -> Enter Room 204
  await cdp.evalJson(`document.querySelector('.menu-item-primary')?.click();`);
  await sleep(500);
  await cdp.evalJson(`document.querySelector('.story-skip-btn')?.click();`);
  await sleep(1100);
  await cdp.evalJson(`document.querySelector('.cue-skip')?.click();`);
  await sleep(300);

  // 1. Open phone via keyboard shortcut P
  await tapKey(cdp, 'p', 'KeyP', 80);
  const phoneOpenByP = await cdp.evalJson(
    `!document.querySelector('.phone-overlay')?.classList.contains('hidden')`
  );
  assert('Phone opens via P shortcut', phoneOpenByP);

  // Check unread count cleared on open
  const unreadAfterOpen = await cdp.evalJson(
    `window.__GROUP_PROJECT_DEBUG__?.getState()?.phone?.unreadCount`
  );
  assert('Phone unread count clears on open', unreadAfterOpen === 0, `unread=${unreadAfterOpen}`);

  // 2. Switch to Quests tab & complete an available side quest
  await cdp.evalJson(`document.querySelector('.phone-tab-btn[data-tab="quests"]')?.click();`);
  await sleep(250);
  const beforeQuest = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    const card = document.querySelector('.phone-quest-card.phone-quest-available');
    const qId = card?.dataset?.questId || null;
    const btnText = card?.querySelector('.phone-quest-btn-primary')?.textContent || '';
    const match = btnText.match(/-(\\d+)m/);
    return {
      time: s.timeRemaining,
      qId,
      cost: match ? Number(match[1]) : 0,
      msgCount: s.phone.messages.length
    };
  })()`);
  assert('Side quest spawns and displays in Phone Quest Log', Boolean(beforeQuest?.qId), JSON.stringify(beforeQuest));

  await cdp.evalJson(`document.querySelector('.phone-quest-card.phone-quest-available .phone-quest-btn-primary')?.click();`);
  await sleep(350);

  const afterQuest = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    return {
      time: s.timeRemaining,
      status: s.quests[${JSON.stringify(beforeQuest.qId)}]?.status,
      msgCount: s.phone.messages.length
    };
  })()`);
  assert(
    'Side quest deducts time exactly once and marks completed',
    afterQuest.status === 'completed' && beforeQuest.time - afterQuest.time === beforeQuest.cost,
    `delta=${beforeQuest.time - afterQuest.time}, expected=${beforeQuest.cost}, status=${afterQuest.status}`
  );
  assert(
    'Side quest posts reaction into Group Chat',
    afterQuest.msgCount > beforeQuest.msgCount,
    `msgs ${beforeQuest.msgCount} -> ${afterQuest.msgCount}`
  );

  // Close phone with Esc
  await tapKey(cdp, 'Escape', 'Escape', 27);
  const phoneClosed = await cdp.evalJson(
    `document.querySelector('.phone-overlay')?.classList.contains('hidden')`
  );
  assert('Phone closes with Escape', phoneClosed);

  // 3. Trigger Disaster Event and resolve choice
  const timeBeforeDisaster = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.getState().timeRemaining`);
  const disasterTriggered = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.triggerDisaster()`);
  await sleep(250);
  const disasterVisible = await cdp.evalJson(
    `!document.querySelector('.disaster-overlay')?.classList.contains('hidden')`
  );
  assert('Disaster event opens full-screen alert modal', disasterTriggered && disasterVisible);

  const firstChoiceCost = await cdp.evalJson(`(() => {
    const meta = document.querySelector('.disaster-choice-btn .disaster-choice-meta')?.textContent || '';
    const m = meta.match(/-(\\d+)m/);
    return m ? Number(m[1]) : 0;
  })()`);
  await cdp.evalJson(`document.querySelector('.disaster-choice-btn')?.click();`);
  await sleep(300);
  const afterDisaster = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__.getState();
    return {
      time: s.timeRemaining,
      modalHidden: document.querySelector('.disaster-overlay')?.classList.contains('hidden'),
      seenCount: s.seenDisasters.length
    };
  })()`);
  assert(
    'Disaster choice applies single time deduction and closes modal',
    afterDisaster.modalHidden && timeBeforeDisaster - afterDisaster.time === firstChoiceCost && afterDisaster.seenCount === 1,
    `delta=${timeBeforeDisaster - afterDisaster.time}, expected=${firstChoiceCost}`
  );

  // 4. Trigger Faculty Bomb at <= 120m remaining and verify single-trigger + grade penalty flag
  await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.setTimeRemaining(115);`);
  const bombFirst = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.triggerFacultyBomb()`);
  const bombSecond = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.triggerFacultyBomb()`);
  await sleep(250);
  const bombModalVisible = await cdp.evalJson(
    `!document.querySelector('.disaster-overlay')?.classList.contains('hidden') && Boolean(document.querySelector('.disaster-theme-faculty'))`
  );
  assert(
    'Faculty Bomb triggers exactly once and opens Faculty modal',
    bombFirst === true && bombSecond === false && bombModalVisible
  );

  // Pick the grade-risk choice to verify penaltyApplied persists
  await cdp.evalJson(`document.querySelector('.disaster-choice-risk')?.click();`);
  await sleep(300);
  const bombState = await cdp.evalJson(`window.__GROUP_PROJECT_DEBUG__.getState().facultyBomb`);
  assert(
    'Faculty Bomb choice updates resolved + penaltyApplied state',
    bombState.triggered && bombState.resolved && bombState.penaltyApplied === true,
    JSON.stringify(bombState)
  );

  // Verify Faculty message arrived in Phone Faculty tab
  await cdp.evalJson(`document.querySelector('.indie-phone-btn')?.click();`);
  await sleep(200);
  await cdp.evalJson(`document.querySelector('.phone-tab-btn[data-tab="faculty"]')?.click();`);
  await sleep(200);
  const facultyBubbles = await cdp.evalJson(`document.querySelectorAll('.phone-bubble-faculty').length`);
  assert('Faculty Bomb announcement appears in Phone Faculty tab', facultyBubbles >= 1, `bubbles=${facultyBubbles}`);
  await tapKey(cdp, 'Escape', 'Escape', 27);

  // 5. Save/Continue persistence across reload
  await cdp.send('Page.reload');
  await sleep(1500);
  await cdp.evalJson(`document.querySelector('.menu-item[data-action="continue"]')?.click() || Array.from(document.querySelectorAll('.menu-item')).find(b => /continue|jaari/i.test(b.textContent || ''))?.click();`);
  await sleep(1200);
  const persisted = await cdp.evalJson(`(() => {
    const s = window.__GROUP_PROJECT_DEBUG__?.getState();
    if (!s) return null;
    return {
      questStatus: s.quests[${JSON.stringify(beforeQuest.qId)}]?.status,
      seenDisasters: s.seenDisasters.length,
      facultyTriggered: s.facultyBomb.triggered,
      facultyPenalty: s.facultyBomb.penaltyApplied,
      messages: s.phone.messages.length
    };
  })()`);
  assert(
    'Save/Continue preserves quests, phone messages, disasters, and Faculty Bomb state',
    persisted &&
      persisted.questStatus === 'completed' &&
      persisted.seenDisasters >= 1 &&
      persisted.facultyTriggered === true &&
      persisted.facultyPenalty === true &&
      persisted.messages >= 2,
    JSON.stringify(persisted)
  );

  assert('Zero console errors during full Chaos/Phone flow', cdp.errors.length === 0, `errors=${cdp.errors.length}`);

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
