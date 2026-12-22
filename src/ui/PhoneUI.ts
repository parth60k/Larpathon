import { getLocale, type Language } from '../data/locales';
import { SIDE_QUESTS, type QuestId } from '../data/quests/sideQuests';
import { TASK_ORDER } from '../data/tasks';
import { audioManager } from '../game/audio/AudioManager';
import { gameBus } from '../game/events/GameBus';
import { gameState } from '../game/systems/GameState';
import { markPhoneRead } from '../game/systems/PhoneSystem';
import { completeSideQuest, declineSideQuest, refreshQuestsForClock } from '../game/systems/QuestSystem';
import { formatClockTime } from '../game/systems/TimeSystem';

type PhoneTab = 'chat' | 'faculty' | 'alerts' | 'quests';

const PHONE_COPY: Record<
  Language,
  {
    headerTitle: string;
    tabs: Record<PhoneTab, string>;
    emptyChat: string;
    emptyFaculty: string;
    emptyAlerts: string;
    emptyQuests: string;
    tasksHeading: string;
    alertsHeading: string;
    doQuest: string;
    decline: string;
    statusAvailable: string;
    statusCompleted: string;
    statusExpired: string;
    statusFailed: string;
    timeCostPrefix: string;
    expiresPrefix: string;
    facultySender: string;
    systemSender: string;
    closeHint: string;
  }
> = {
  hinglish: {
    headerTitle: 'Room 204 · Group Chat',
    tabs: {
      chat: 'Chat',
      faculty: 'Faculty',
      alerts: 'Updates',
      quests: 'Quests'
    },
    emptyChat: 'Abhi group shaant hai. Kuch der mein koi na koi panic karega.',
    emptyFaculty: 'Faculty ka koi naya notice nahi hai... abhi tak.',
    emptyAlerts: 'Koi naya alert nahi hai.',
    emptyQuests: 'Abhi koi side quest active nahi hai. Thodi der mein koi distraction aayegi.',
    tasksHeading: 'Live Task Board',
    alertsHeading: 'Recent Alerts',
    doQuest: 'Kar Lete Hain',
    decline: 'Skip Karo',
    statusAvailable: 'Active',
    statusCompleted: 'Done',
    statusExpired: 'Expired',
    statusFailed: 'Skipped',
    timeCostPrefix: 'Time',
    expiresPrefix: 'Expires in',
    facultySender: 'Prof. Sharma (Guide)',
    systemSender: 'College Portal',
    closeHint: 'P ya Esc se band karo'
  },
  en: {
    headerTitle: 'Room 204 · Group Chat',
    tabs: {
      chat: 'Chat',
      faculty: 'Faculty',
      alerts: 'Updates',
      quests: 'Quests'
    },
    emptyChat: 'The group chat is quiet for now. Someone will panic soon.',
    emptyFaculty: 'No new faculty announcements... yet.',
    emptyAlerts: 'No recent alerts.',
    emptyQuests: 'No side quests available right now. Check back after an action.',
    tasksHeading: 'Live Task Board',
    alertsHeading: 'Recent Alerts',
    doQuest: 'Do Quest',
    decline: 'Skip',
    statusAvailable: 'Active',
    statusCompleted: 'Done',
    statusExpired: 'Expired',
    statusFailed: 'Skipped',
    timeCostPrefix: 'Time',
    expiresPrefix: 'Expires in',
    facultySender: 'Prof. Sharma (Guide)',
    systemSender: 'College Portal',
    closeHint: 'Press P or Esc to close'
  }
};

export class PhoneUI {
  private overlay: HTMLDivElement;
  private clockEl: HTMLSpanElement;
  private titleEl: HTMLDivElement;
  private tabRow: HTMLDivElement;
  private bodyEl: HTMLDivElement;
  private footerHintEl: HTMLDivElement;
  private isOpen = false;
  private activeTab: PhoneTab = 'chat';

  constructor(root: HTMLElement) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'phone-overlay ui-interactive hidden';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Smartphone');

    const device = document.createElement('div');
    device.className = 'phone-device';

    const statusBar = document.createElement('div');
    statusBar.className = 'phone-status-bar';
    this.clockEl = document.createElement('span');
    this.clockEl.className = 'phone-clock';
    const signalEl = document.createElement('span');
    signalEl.className = 'phone-signal';
    signalEl.textContent = 'Hostel-WiFi · 42%';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'phone-close-btn';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Close phone');
    closeBtn.addEventListener('click', () => this.close(true));
    statusBar.append(this.clockEl, signalEl, closeBtn);

    const header = document.createElement('div');
    header.className = 'phone-header';
    this.titleEl = document.createElement('div');
    this.titleEl.className = 'phone-title';
    header.appendChild(this.titleEl);

    this.tabRow = document.createElement('div');
    this.tabRow.className = 'phone-tabs';

    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'phone-body';

    this.footerHintEl = document.createElement('div');
    this.footerHintEl.className = 'phone-footer';

    device.append(statusBar, header, this.tabRow, this.bodyEl, this.footerHintEl);
    this.overlay.appendChild(device);
    root.appendChild(this.overlay);

    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close(true);
      }
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen || e.defaultPrevented) return;
      if (e.key === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        e.stopPropagation();
        this.close(true);
      }
    });

    gameBus.on('phone:open', () => this.open());
    gameBus.on('phone:close', () => {
      if (this.isOpen) this.close(false);
    });
    gameBus.on('scene:title-ready', () => this.close(false));
    gameBus.on('scene:ending-ready', () => this.close(false));
    gameBus.on('language:changed', () => {
      if (this.isOpen) this.render();
    });
    gameBus.on('state:changed', () => {
      if (this.isOpen) this.render();
    });
  }

  public open(): void {
    if (this.isOpen) return;
    // Ensure at least one tempting quest is available once the run is underway
    refreshQuestsForClock();
    this.isOpen = true;
    markPhoneRead();
    audioManager.playSfx('ui_click');
    this.overlay.classList.remove('hidden');
    this.render();
  }

  public close(emitEvent: boolean): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.overlay.classList.add('hidden');
    if (emitEvent) {
      audioManager.playSfx('ui_click');
      gameBus.emit('phone:close', undefined);
    }
  }

  private render(): void {
    const s = gameState.getState();
    const lang = s.language;
    const copy = PHONE_COPY[lang];
    const loc = getLocale(lang);

    this.clockEl.textContent = formatClockTime(s.timeRemaining);
    this.titleEl.textContent = copy.headerTitle;
    this.footerHintEl.textContent = copy.closeHint;

    this.tabRow.innerHTML = '';
    const tabs: PhoneTab[] = ['chat', 'faculty', 'alerts', 'quests'];
    for (const tab of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `phone-tab-btn${this.activeTab === tab ? ' active' : ''}`;
      btn.dataset.tab = tab;
      let label = copy.tabs[tab];
      if (tab === 'quests') {
        const activeCount = Object.values(s.quests).filter((q) => q?.status === 'available').length;
        if (activeCount > 0) label = `${label} (${activeCount})`;
      }
      btn.textContent = label;
      btn.addEventListener('click', () => {
        audioManager.playSfx('ui_click');
        this.activeTab = tab;
        this.render();
      });
      this.tabRow.appendChild(btn);
    }

    this.bodyEl.innerHTML = '';
    if (this.activeTab === 'chat') {
      this.renderMessages('group', copy, loc);
    } else if (this.activeTab === 'faculty') {
      this.renderMessages('faculty', copy, loc);
    } else if (this.activeTab === 'alerts') {
      this.renderAlertsAndTasks(copy, loc);
    } else {
      this.renderQuests(copy, loc);
    }
  }

  private renderMessages(
    channel: 'group' | 'faculty',
    copy: (typeof PHONE_COPY)[Language],
    loc: ReturnType<typeof getLocale>
  ): void {
    const s = gameState.getState();
    const lang = s.language;
    const msgs = s.phone.messages.filter((m) => m.channel === channel);

    if (msgs.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'phone-empty';
      empty.textContent = channel === 'group' ? copy.emptyChat : copy.emptyFaculty;
      this.bodyEl.appendChild(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'phone-chat-list';
    for (const msg of msgs) {
      const bubble = document.createElement('div');
      bubble.className = `phone-bubble ${msg.senderId === 'faculty' ? 'phone-bubble-faculty' : ''}`;

      const meta = document.createElement('div');
      meta.className = 'phone-bubble-meta';
      const senderName =
        msg.senderId === 'faculty'
          ? copy.facultySender
          : msg.senderId === 'system'
            ? copy.systemSender
            : loc.characters[msg.senderId].name;
      const senderEl = document.createElement('span');
      senderEl.className = 'phone-sender';
      senderEl.textContent = senderName;
      const timeEl = document.createElement('span');
      timeEl.className = 'phone-msg-time';
      timeEl.textContent = msg.clock;
      meta.append(senderEl, timeEl);

      const textEl = document.createElement('div');
      textEl.className = 'phone-bubble-text';
      textEl.textContent = msg.text[lang];

      bubble.append(meta, textEl);
      list.appendChild(bubble);
    }
    this.bodyEl.appendChild(list);
    this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
  }

  private renderAlertsAndTasks(
    copy: (typeof PHONE_COPY)[Language],
    loc: ReturnType<typeof getLocale>
  ): void {
    const s = gameState.getState();
    const lang = s.language;

    const tasksHeading = document.createElement('div');
    tasksHeading.className = 'phone-section-heading';
    tasksHeading.textContent = copy.tasksHeading;
    this.bodyEl.appendChild(tasksHeading);

    const taskList = document.createElement('div');
    taskList.className = 'phone-task-list';
    for (const taskId of TASK_ORDER) {
      const tState = s.tasks[taskId];
      const row = document.createElement('div');
      row.className = 'phone-task-row';

      const nameEl = document.createElement('div');
      nameEl.className = 'phone-task-name';
      nameEl.textContent = loc.tasks[taskId].shortTitle;

      const ownerEl = document.createElement('div');
      ownerEl.className = 'phone-task-meta';
      const assigneeName =
        tState.assignedTo.length > 0
          ? tState.assignedTo.map((id) => loc.characters[id].name).join(', ')
          : loc.activities.unassignedTaskLabel;
      ownerEl.textContent = `${assigneeName} · ${tState.progress}%`;

      row.append(nameEl, ownerEl);
      taskList.appendChild(row);
    }
    this.bodyEl.appendChild(taskList);

    const alertsHeading = document.createElement('div');
    alertsHeading.className = 'phone-section-heading';
    alertsHeading.textContent = copy.alertsHeading;
    this.bodyEl.appendChild(alertsHeading);

    if (s.phone.notifications.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'phone-empty';
      empty.textContent = copy.emptyAlerts;
      this.bodyEl.appendChild(empty);
      return;
    }

    const notifList = document.createElement('div');
    notifList.className = 'phone-notif-list';
    for (const n of s.phone.notifications) {
      const item = document.createElement('div');
      item.className = `phone-notif-item phone-notif-${n.kind}`;
      const timeEl = document.createElement('span');
      timeEl.className = 'phone-msg-time';
      timeEl.textContent = n.clock;
      const txtEl = document.createElement('span');
      txtEl.textContent = n.text[lang];
      item.append(txtEl, timeEl);
      notifList.appendChild(item);
    }
    this.bodyEl.appendChild(notifList);
  }

  private renderQuests(
    copy: (typeof PHONE_COPY)[Language],
    loc: ReturnType<typeof getLocale>
  ): void {
    const s = gameState.getState();
    const lang = s.language;

    const entries = SIDE_QUESTS.filter((def) => Boolean(s.quests[def.id]));
    if (entries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'phone-empty';
      empty.textContent = copy.emptyQuests;
      this.bodyEl.appendChild(empty);
      return;
    }

    // Show available quests first
    entries.sort((a, b) => {
      const sa = s.quests[a.id]?.status === 'available' ? 0 : 1;
      const sb = s.quests[b.id]?.status === 'available' ? 0 : 1;
      return sa - sb;
    });

    const list = document.createElement('div');
    list.className = 'phone-quest-list';
    for (const def of entries) {
      const qState = s.quests[def.id]!;
      const card = document.createElement('div');
      card.className = `phone-quest-card phone-quest-${qState.status}`;
      card.dataset.questId = def.id;

      const head = document.createElement('div');
      head.className = 'phone-quest-head';
      const titleEl = document.createElement('div');
      titleEl.className = 'phone-quest-title';
      titleEl.textContent = def.title[lang];

      const badge = document.createElement('span');
      badge.className = `phone-quest-badge badge-${qState.status}`;
      badge.textContent =
        qState.status === 'available'
          ? copy.statusAvailable
          : qState.status === 'completed'
            ? copy.statusCompleted
            : qState.status === 'expired'
              ? copy.statusExpired
              : copy.statusFailed;
      head.append(titleEl, badge);

      const giverEl = document.createElement('div');
      giverEl.className = 'phone-quest-meta';
      const remainingMins = Math.max(0, Math.round(s.timeRemaining - qState.expiresAtTimeRemaining));
      giverEl.textContent =
        qState.status === 'available'
          ? `${loc.characters[def.giver].name} · -${def.timeCost}m · ${copy.expiresPrefix} ${remainingMins}m`
          : `${loc.characters[def.giver].name} · -${def.timeCost}m`;

      const descEl = document.createElement('div');
      descEl.className = 'phone-quest-desc';
      descEl.textContent = def.description[lang];

      card.append(head, giverEl, descEl);

      if (qState.status === 'available') {
        const actions = document.createElement('div');
        actions.className = 'phone-quest-actions';

        const doBtn = document.createElement('button');
        doBtn.type = 'button';
        doBtn.className = 'phone-quest-btn-primary';
        doBtn.textContent = `${copy.doQuest} (-${def.timeCost}m)`;
        doBtn.addEventListener('click', () => {
          this.handleDoQuest(def.id);
        });

        const skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.className = 'phone-quest-btn-ghost';
        skipBtn.textContent = copy.decline;
        skipBtn.addEventListener('click', () => {
          audioManager.playSfx('ui_click');
          declineSideQuest(def.id);
          this.render();
        });

        actions.append(doBtn, skipBtn);
        card.appendChild(actions);
      }

      list.appendChild(card);
    }

    this.bodyEl.appendChild(list);
  }

  private handleDoQuest(questId: QuestId): void {
    completeSideQuest(questId);
    if (gameState.getState().runStatus !== 'playing') {
      this.close(false);
      return;
    }
    this.render();
  }
}
