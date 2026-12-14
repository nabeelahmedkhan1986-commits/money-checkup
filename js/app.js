import {
  STORAGE_KEY,
  SNAPSHOTS_KEY,
  MONTHS,
  GLOSSARY,
  ESSENTIAL_ITEMS,
  OTHER_ESSENTIAL_KEYS,
  WANT_ITEMS,
  createBlankState,
  createExampleState,
  formatGBP,
  formatCompactGBP,
} from './data.js';
import { computeMetrics } from './calculations.js';
import {
  renderRunwayBar,
  renderTrendsBar,
  renderYearWaveChart,
  renderHorizonChart,
} from './charts.js';

const ICONS = {
  housing: { color: '#3B82F6', bg: '#EFF6FF', svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>' },
  bills: { color: '#F59E0B', bg: '#FFFBEB', svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
  groceries: { color: '#10B981', bg: '#ECFDF5', svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  transport: { color: '#6366F1', bg: '#EEF2FF', svg: '<rect x="3" y="11" width="18" height="7" rx="2"/><path d="M5 11l2-5h10l2 5"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="16.5" cy="18" r="1.5"/>' },
  childcare: { color: '#EC4899', bg: '#FDF2F8', svg: '<circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/>' },
  debtMinimums: { color: '#EF4444', bg: '#FEF2F2', svg: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>' },
  insuranceOther: { color: '#64748B', bg: '#F1F5F9', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
  eatingOut: { color: '#F97316', bg: '#FFF7ED', svg: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>' },
  shopping: { color: '#8B5CF6', bg: '#F5F3FF', svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  subscriptions: { color: '#06B6D4', bg: '#ECFEFF', svg: '<rect x="2" y="7" width="20" height="14" rx="2"/><polyline points="17 2 12 7 7 2"/>' },
  goingOut: { color: '#EC4899', bg: '#FDF2F8', svg: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 3h10l-1 9a4 4 0 0 1-8 0L7 3z"/>' },
  kidsClubs: { color: '#14B8A6', bg: '#F0FDFA', svg: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/>' },
  other: { color: '#64748B', bg: '#F1F5F9', svg: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>' },
  yearly: { color: '#0EA5E9', bg: '#F0F9FF', svg: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
  cash: { color: '#00A86B', bg: '#E6F7F0', svg: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>' },
  invest: { color: '#3B82F6', bg: '#EFF6FF', svg: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
  pension: { color: '#D97706', bg: '#FFFBEB', svg: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
  home: { color: '#64748B', bg: '#F1F5F9', svg: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>' },
  caution: { color: '#FE5C57', bg: '#FFF0EF', svg: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' },
  safe: { color: '#00A86B', bg: '#E6F7F0', svg: '<polyline points="20 6 9 17 4 12"/>' },
  info: { color: '#3B82F6', bg: '#EFF6FF', svg: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>' },
  pot: { color: '#00A86B', bg: '#E6F7F0', svg: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/>' },
  spark: { color: '#D97706', bg: '#FFFBEB', svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
};

const WANT_TAG_META = {
  love: { label: '♥ Love it', next: 'fine', cls: 'tag-love' },
  fine: { label: 'Fine', next: 'cut', cls: 'tag-fine' },
  cut: { label: '✂ Cut it', next: 'love', cls: 'tag-cut' },
};

function renderIconBadge(key) {
  const ic = ICONS[key] || ICONS.other;
  return `
    <span class="mz-icon" style="color:${ic.color};background:${ic.bg}" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic.svg}</svg>
    </span>
  `;
}

// App State
let state = loadSavedState() || createBlankState();
let hasSavedUserState = Boolean(localStorage.getItem(STORAGE_KEY));
let view = 'welcome'; // 'welcome' | 'setup' | 'app'
let setupStep = 0; // 0..4
let setupShowAllBills = false;
let activeTab = 'home'; // 'home' | 'runway' | 'spending' | 'future'
let activeScenarioId = 'both';
let spendingSeg = 'essentials'; // 'essentials' | 'wants' | 'yearly'
let futureSeg = 'year'; // 'year' | 'networth' | 'horizon'
let whatIf = { useBonusForCash: false, useCutItForCash: false, trimWantsMonthly: 0 };
let emergencyChecked = [false, false, false, false];
let toastTimer = null;

const root = document.getElementById('app-root');
const bottomNav = document.getElementById('bottom-nav');
const sheetBackdrop = document.getElementById('sheet-backdrop');
const sheetTitle = document.getElementById('sheet-title');
const sheetBody = document.getElementById('sheet-body');
const sheetCloseBtn = document.getElementById('sheet-close-btn');
const toastEl = document.getElementById('toast');
const importFileInput = document.getElementById('import-file-input');

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = createBlankState();
    return {
      ...base,
      ...parsed,
      essentials: { ...base.essentials, ...(parsed.essentials || {}) },
      wants: { ...base.wants, ...(parsed.wants || {}) },
      wantTags: { ...base.wantTags, ...(parsed.wantTags || {}) },
    };
  } catch {
    return null;
  }
}

function persistState() {
  if (state.isExample) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    hasSavedUserState = true;
  } catch {
    // ignore
  }
}

function loadSnapshots() {
  try {
    return JSON.parse(localStorage.getItem(SNAPSHOTS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSnapshot() {
  if (state.isExample) {
    showToast('Switch to your own numbers to save a snapshot');
    return;
  }
  const m = computeMetrics(state);
  const snaps = loadSnapshots();
  snaps.unshift({
    id: Date.now(),
    dateLabel: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    cashMonths: Number(m.worstCase.cashMonths.toFixed(1)),
    cashTotal: m.cashTotal,
    savedTotalYear: m.savedTotalYear,
  });
  localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snaps.slice(0, 8)));
  showToast('Snapshot saved on this device');
  render();
}

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2500);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadReminderICS() {
  const now = new Date();
  const future = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate(), 10, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const end = new Date(future.getTime() + 15 * 60 * 1000);
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Money Check-Up//UK//EN',
    'BEGIN:VEVENT', `UID:money-checkup-${Date.now()}@local`,
    `DTSTAMP:${fmt(now)}`, `DTSTART:${fmt(future)}`, `DTEND:${fmt(end)}`,
    'SUMMARY:2-Minute Money Check-Up',
    'DESCRIPTION:Quick quarterly check on your 6-month cash runway and saving cushion.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  downloadFile('money-checkup-reminder.ics', ics, 'text/calendar;charset=utf-8');
  showToast('3-month reminder downloaded');
}

// Proportionally updates the 5 "other essential" buckets when user edits the Big-3 lump sum
function setOtherEssentialsTotal(newTotal) {
  const target = Math.max(0, Math.round(Number(newTotal) || 0));
  const currentSum = OTHER_ESSENTIAL_KEYS.reduce((s, k) => s + (Number(state.essentials[k]) || 0), 0);
  if (currentSum <= 0) {
    // Default UK split across groceries / bills / transport / insurance
    state.essentials.bills = Math.round(target * 0.28);
    state.essentials.groceries = Math.round(target * 0.42);
    state.essentials.transport = Math.round(target * 0.18);
    state.essentials.debtMinimums = 0;
    state.essentials.insuranceOther = Math.max(0, target - state.essentials.bills - state.essentials.groceries - state.essentials.transport);
    return;
  }
  let assigned = 0;
  OTHER_ESSENTIAL_KEYS.forEach((k, idx) => {
    if (idx === OTHER_ESSENTIAL_KEYS.length - 1) {
      state.essentials[k] = Math.max(0, target - assigned);
    } else {
      const scaled = Math.round(((Number(state.essentials[k]) || 0) / currentSum) * target);
      state.essentials[k] = scaled;
      assigned += scaled;
    }
  });
}

// ============================================================
// BOTTOM SHEETS
// ============================================================

function openSheet(title, html, onBind) {
  sheetTitle.textContent = title;
  sheetBody.innerHTML = html;
  sheetBackdrop.hidden = false;
  requestAnimationFrame(() => sheetBackdrop.classList.add('is-open'));
  if (onBind) onBind(sheetBody);
}

function closeSheet() {
  sheetBackdrop.classList.remove('is-open');
  setTimeout(() => {
    sheetBackdrop.hidden = true;
    sheetBody.innerHTML = '';
  }, 180);
}

function openNumberSheet({ title, subtitle = '', value, max = 10000, step = 50, chips = [], suffix = '', onChange }) {
  const safeVal = Math.max(0, Number(value) || 0);
  const sliderMax = Math.max(max, Math.ceil(safeVal / step) * step);
  openSheet(title, `
    ${subtitle ? `<p class="sheet-sub">${subtitle}</p>` : ''}
    <div class="sheet-big-num">
      <span class="sheet-pound">£</span>
      <input type="number" id="sheet-num-input" class="sheet-num-input" min="0" step="${step}" value="${safeVal}" />
      ${suffix ? `<span class="sheet-suffix">${suffix}</span>` : ''}
    </div>
    <input type="range" id="sheet-range" class="mz-slider" min="0" max="${sliderMax}" step="${step}" value="${Math.min(sliderMax, safeVal)}" />
    ${chips.length ? `
      <div class="mz-chip-row">
        ${chips.map((c) => `<button type="button" class="mz-chip ${safeVal === c ? 'is-active' : ''}" data-sheet-chip="${c}">£${c.toLocaleString('en-GB')}</button>`).join('')}
      </div>
    ` : ''}
    <button type="button" class="mz-btn mz-btn-coral mz-btn-block" id="sheet-done-btn">Done</button>
  `, (body) => {
    const numInp = body.querySelector('#sheet-num-input');
    const range = body.querySelector('#sheet-range');
    const apply = (val) => {
      const clean = Math.max(0, Number(val) || 0);
      state.isExample = false;
      onChange(clean);
      persistState();
    };
    numInp.addEventListener('input', () => {
      const v = Math.max(0, Number(numInp.value) || 0);
      range.value = Math.min(Number(range.max), v);
      apply(v);
    });
    range.addEventListener('input', () => {
      const v = Number(range.value) || 0;
      numInp.value = v;
      apply(v);
    });
    body.querySelectorAll('[data-sheet-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = Number(btn.dataset.sheetChip);
        numInp.value = v;
        range.value = Math.min(Number(range.max), v);
        body.querySelectorAll('[data-sheet-chip]').forEach((b) => b.classList.toggle('is-active', b === btn));
        apply(v);
      });
    });
    body.querySelector('#sheet-done-btn').addEventListener('click', () => {
      closeSheet();
      render();
    });
  });
}

function openRichLifeSheet() {
  openSheet('What this plan funds', `
    <p class="sheet-sub">One honest line — what would you love to spend on without guilt, or never stress about again?</p>
    <textarea id="sh-richlife" class="mz-textarea" rows="3" placeholder="e.g. Two big trips a year, never stressing about a bill.">${escapeHtml(state.richLifeLine)}</textarea>
    <div class="mz-chip-row mz-chip-row--tight">
      <button type="button" class="mz-chip" data-rl-preset="Never stressing about an unexpected bill or job change.">Calm &amp; bill-proof</button>
      <button type="button" class="mz-chip" data-rl-preset="Two proper holidays a year and eating out guilt-free.">Travel &amp; food</button>
      <button type="button" class="mz-chip" data-rl-preset="A home we love and total freedom to work less later.">Home &amp; freedom</button>
    </div>
    <button type="button" class="mz-btn mz-btn-coral mz-btn-block" id="sh-rl-done">Save</button>
  `, (b) => {
    const ta = b.querySelector('#sh-richlife');
    b.querySelectorAll('[data-rl-preset]').forEach((btn) => {
      btn.addEventListener('click', () => { ta.value = btn.dataset.rlPreset; });
    });
    b.querySelector('#sh-rl-done').addEventListener('click', () => {
      state.richLifeLine = ta.value.trim();
      state.isExample = false;
      persistState();
      closeSheet();
      render();
    });
  });
}

function openYearlyCostSheet(idx) {
  const item = state.yearlyCosts[idx];
  if (!item) return;
  openSheet(item.label, `
    <p class="sheet-sub">Once-a-year cost — averaged monthly in your true saving check.</p>
    <div class="sheet-big-num">
      <span class="sheet-pound">£</span>
      <input type="number" id="sheet-num-input" class="sheet-num-input" min="0" step="100" value="${item.amount}" />
      <span class="sheet-suffix">/yr</span>
    </div>
    <input type="range" id="sheet-range" class="mz-slider" min="0" max="6000" step="100" value="${Math.min(6000, item.amount)}" />
    <div class="sheet-field">
      <label class="sheet-label">Usually paid in</label>
      <select id="sheet-month" class="mz-select">
        ${MONTHS.map((m) => `<option value="${m}" ${m === item.month ? 'selected' : ''}>${m}</option>`).join('')}
      </select>
    </div>
    <button type="button" class="mz-btn mz-btn-coral mz-btn-block" id="sheet-done-btn">Done</button>
  `, (body) => {
    const numInp = body.querySelector('#sheet-num-input');
    const range = body.querySelector('#sheet-range');
    const monthSel = body.querySelector('#sheet-month');
    const save = () => {
      state.yearlyCosts[idx].amount = Math.max(0, Number(numInp.value) || 0);
      state.yearlyCosts[idx].month = monthSel.value;
      state.isExample = false;
      persistState();
    };
    numInp.addEventListener('input', () => { range.value = Math.min(6000, Number(numInp.value) || 0); save(); });
    range.addEventListener('input', () => { numInp.value = range.value; save(); });
    monthSel.addEventListener('change', save);
    body.querySelector('#sheet-done-btn').addEventListener('click', () => { closeSheet(); render(); });
  });
}

function openSettingsSheet() {
  const m = computeMetrics(state);
  openSheet('Household & privacy', `
    <p class="sheet-sub">Everything stays on your device. Nothing is sent anywhere.</p>

    <div class="mz-list-card">
      <button type="button" class="mz-row" id="sh-edit-household">
        ${renderIconBadge('childcare')}
        <div class="mz-row-main">
          <strong>Re-run 2-minute setup</strong>
          <span>${state.hasPartner ? `${m.names.me} & ${m.names.partner}` : m.names.me} · ${state.hasKids ? 'With kids' : 'No kids'}</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
      <button type="button" class="mz-row" id="sh-save-snap">
        ${renderIconBadge('safe')}
        <div class="mz-row-main">
          <strong>Save quarterly snapshot</strong>
          <span>Compare progress next time you check in</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
      <button type="button" class="mz-row" id="sh-ics">
        ${renderIconBadge('yearly')}
        <div class="mz-row-main">
          <strong>Remind me in 3 months</strong>
          <span>Downloads a simple calendar event</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
      <button type="button" class="mz-row" id="sh-print">
        ${renderIconBadge('info')}
        <div class="mz-row-main">
          <strong>Print or save 1-page PDF</strong>
          <span>Great for reviewing together on the sofa</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
      <button type="button" class="mz-row" id="sh-export">
        ${renderIconBadge('cash')}
        <div class="mz-row-main">
          <strong>Export private backup</strong>
          <span>Save a local JSON copy</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
      <button type="button" class="mz-row" id="sh-import">
        ${renderIconBadge('invest')}
        <div class="mz-row-main">
          <strong>Restore backup file</strong>
          <span>Load a saved JSON file</span>
        </div>
        <span class="mz-chev">›</span>
      </button>
    </div>

    <div class="sheet-danger-row">
      <button type="button" class="mz-btn mz-btn-danger-soft mz-btn-block" id="sh-wipe">Wipe my numbers from this device</button>
    </div>
  `, (body) => {
    body.querySelector('#sh-edit-household').addEventListener('click', () => {
      closeSheet();
      setupStep = 0;
      view = 'setup';
      render();
    });
    body.querySelector('#sh-save-snap').addEventListener('click', () => { closeSheet(); saveSnapshot(); });
    body.querySelector('#sh-ics').addEventListener('click', () => { closeSheet(); downloadReminderICS(); });
    body.querySelector('#sh-print').addEventListener('click', () => { closeSheet(); setTimeout(() => window.print(), 220); });
    body.querySelector('#sh-export').addEventListener('click', () => {
      downloadFile('money-checkup-backup.json', JSON.stringify({ state, snapshots: loadSnapshots() }, null, 2), 'application/json');
      showToast('Backup saved');
      closeSheet();
    });
    body.querySelector('#sh-import').addEventListener('click', () => { closeSheet(); importFileInput.click(); });
    body.querySelector('#sh-wipe').addEventListener('click', () => {
      if (window.confirm('Wipe all saved numbers and snapshots from this browser?')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(SNAPSHOTS_KEY);
        hasSavedUserState = false;
        state = createBlankState();
        view = 'welcome';
        closeSheet();
        showToast('All numbers wiped');
        render();
      }
    });
  });
}

function openGlossarySheet(key) {
  const g = GLOSSARY[key];
  if (!g) return;
  openSheet(g.title, `
    <p class="sheet-copy">${g.body}</p>
    <button type="button" class="mz-btn mz-btn-navy mz-btn-block" id="sheet-ok">Got it</button>
  `, (b) => b.querySelector('#sheet-ok').addEventListener('click', closeSheet));
}

// ============================================================
// MAIN RENDERER
// ============================================================

function render() {
  bottomNav.hidden = view !== 'app';
  if (view === 'welcome') {
    root.innerHTML = renderWelcome();
  } else if (view === 'setup') {
    root.innerHTML = renderSetup();
  } else {
    root.innerHTML = renderAppTab();
    bottomNav.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
    });
  }
  bindEvents();
}

// ============================================================
// WELCOME
// ============================================================

function renderWelcome() {
  return `
    <section class="mz-welcome">
      <div class="mz-welcome-top">
        <div class="mz-brand-row">
          <span class="mz-logo-pill">
            <span class="mz-logo-dot"></span>
            Money Check-Up
          </span>
          <span class="mz-lock-badge">Private · On-device</span>
        </div>

        <div class="mz-card-preview" aria-hidden="true">
          <div class="mz-card-preview-top">
            <span class="mz-chip-gold"></span>
            <span class="mz-card-label">6-MONTH SAFETY NET</span>
          </div>
          <div class="mz-card-preview-val">6.0 months</div>
          <div class="mz-card-preview-sub">Calm clarity in 2 minutes</div>
        </div>

        <h1 class="mz-welcome-title">Know if you’re safe — without the spreadsheet dread.</h1>
        <p class="mz-welcome-sub">Rough numbers only. No bank logins, no statements, no judgement.</p>
      </div>

      <div class="mz-welcome-bottom">
        <div class="mz-mini-checks">
          <span>✓ 6-month job-loss runway</span>
          <span>✓ Real saving vs. hidden yearly hits</span>
          <span>✓ Spend guilt-free on what you love</span>
        </div>
        <button type="button" class="mz-btn mz-btn-coral mz-btn-block" data-action="start-setup">
          Start 2-minute check-up
        </button>
        <button type="button" class="mz-btn mz-btn-ghost-dark mz-btn-block" data-action="peek-example">
          Explore example (Ali &amp; Sam)
        </button>
        ${hasSavedUserState ? `
          <button type="button" class="mz-link-light" data-action="resume-saved">
            Continue my saved check-up →
          </button>
        ` : ''}
      </div>
    </section>
  `;
}

// ============================================================
// 5-STEP QUICK SETUP (with Big 3 Essentials)
// ============================================================

function renderSetup() {
  const m = computeMetrics(state);
  const totalSteps = 5;
  const pct = ((setupStep + 1) / totalSteps) * 100;

  let body = '';
  let ctaLabel = 'Continue';

  if (setupStep === 0) {
    body = `
      <h2 class="setup-title">Who is this check-up for?</h2>
      <p class="setup-sub">We’ll hide anything you don’t need.</p>

      <div class="mz-seg-cards">
        <button type="button" class="mz-choice ${!state.hasPartner ? 'is-selected' : ''}" data-set-bool="hasPartner:false">
          <strong>Just me</strong>
          <span>Single income</span>
        </button>
        <button type="button" class="mz-choice ${state.hasPartner ? 'is-selected' : ''}" data-set-bool="hasPartner:true">
          <strong>Me &amp; partner</strong>
          <span>Household view</span>
        </button>
      </div>

      <div class="setup-name-fields">
        <input type="text" class="mz-input" placeholder="Your first name (optional)" value="${escapeHtml(state.myName)}" data-bind="myName" />
        ${state.hasPartner ? `<input type="text" class="mz-input" placeholder="Partner’s first name (optional)" value="${escapeHtml(state.partnerName)}" data-bind="partnerName" />` : ''}
      </div>

      <div class="setup-toggle-box">
        <div>
          <strong>Any kids you pay for?</strong>
          <span>Adds childcare &amp; UK free-hours check</span>
        </div>
        <label class="mz-switch">
          <input type="checkbox" ${state.hasKids ? 'checked' : ''} data-toggle="hasKids" />
          <span class="mz-switch-track"></span>
        </label>
      </div>
    `;
  } else if (setupStep === 1) {
    body = `
      <h2 class="setup-title">What lands in your bank each month?</h2>
      <p class="setup-sub">Rough monthly take-home pay, after tax. <button type="button" class="mz-q-inline" data-glossary="takeHome">What’s this?</button></p>

      <div class="setup-amount-card">
        <span class="setup-amount-label">${m.names.me === 'You' ? 'Your' : `${m.names.me}’s`} monthly take-home</span>
        <div class="sheet-big-num">
          <span class="sheet-pound">£</span>
          <input type="number" class="sheet-num-input" min="0" step="50" value="${state.myTakeHome}" data-bind-num="myTakeHome" />
        </div>
        <input type="range" class="mz-slider" min="0" max="10000" step="50" value="${Math.min(10000, state.myTakeHome)}" data-slider="myTakeHome" />
        <div class="mz-chip-row">
          ${[2200, 3200, 4600, 6000].map((v) => `<button type="button" class="mz-chip ${state.myTakeHome === v ? 'is-active' : ''}" data-set-num="myTakeHome:${v}">£${v.toLocaleString('en-GB')}</button>`).join('')}
        </div>
      </div>

      ${state.hasPartner ? `
        <div class="setup-amount-card">
          <span class="setup-amount-label">${m.names.partner === 'Your partner' ? 'Partner’s' : `${m.names.partner}’s`} monthly take-home</span>
          <div class="sheet-big-num">
            <span class="sheet-pound">£</span>
            <input type="number" class="sheet-num-input" min="0" step="50" value="${state.partnerTakeHome}" data-bind-num="partnerTakeHome" />
          </div>
          <input type="range" class="mz-slider" min="0" max="10000" step="50" value="${Math.min(10000, state.partnerTakeHome)}" data-slider="partnerTakeHome" />
        </div>
      ` : ''}

      <div class="setup-toggle-box">
        <div>
          <strong>Get an annual bonus?</strong>
          <span>Kept separate from monthly bills</span>
        </div>
        <label class="mz-switch">
          <input type="checkbox" ${state.hasBonus ? 'checked' : ''} data-toggle="hasBonus" />
          <span class="mz-switch-track"></span>
        </label>
      </div>
      ${state.hasBonus ? `
        <div class="setup-inline-box">
          <label>Bonus before tax (£/yr)</label>
          <input type="number" class="mz-input mz-input--sm" min="0" step="500" value="${state.myBonusGross}" data-bind-num="myBonusGross" />
        </div>
      ` : ''}

      <div class="setup-toggle-box">
        <div>
          <strong>Anyone earn over £80k?</strong>
          <span>Spots UK Child Benefit &amp; £100k tax trap</span>
        </div>
        <label class="mz-switch">
          <input type="checkbox" ${state.over80kToggle ? 'checked' : ''} data-toggle="over80kToggle" />
          <span class="mz-switch-track"></span>
        </label>
      </div>
      ${state.over80kToggle ? `
        <div class="setup-inline-box">
          <label>Highest gross salary (£/yr)</label>
          <input type="number" class="mz-input mz-input--sm" min="0" step="1000" value="${state.myGrossSalary}" data-bind-num="myGrossSalary" />
        </div>
      ` : ''}
    `;
  } else if (setupStep === 2) {
    body = `
      <h2 class="setup-title">Cash you could spend tomorrow</h2>
      <p class="setup-sub">Current accounts, easy-access savings &amp; Premium Bonds. <button type="button" class="mz-q-inline" data-glossary="liquidCash">Why only cash?</button></p>

      <div class="setup-amount-card">
        <div class="sheet-big-num">
          <span class="sheet-pound">£</span>
          <input type="number" class="sheet-num-input" min="0" step="250" value="${state.cashTotal}" data-bind-num="cashTotal" />
        </div>
        <input type="range" class="mz-slider" min="0" max="50000" step="250" value="${Math.min(50000, state.cashTotal)}" data-slider="cashTotal" />
        <div class="mz-chip-row">
          ${[2000, 6000, 12000, 25000].map((v) => `<button type="button" class="mz-chip ${state.cashTotal === v ? 'is-active' : ''}" data-set-num="cashTotal:${v}">£${v.toLocaleString('en-GB')}</button>`).join('')}
        </div>
      </div>

      <div class="mz-list-card">
        <button type="button" class="mz-row" data-edit-field="investmentsTotal">
          ${renderIconBadge('invest')}
          <div class="mz-row-main">
            <strong>Backup ISAs &amp; shares</strong>
            <span>Optional — usable in an emergency</span>
          </div>
          <span class="mz-row-val">${formatGBP(state.investmentsTotal)}</span>
          <span class="mz-chev">›</span>
        </button>
        <button type="button" class="mz-row" data-edit-field="debtsTotal">
          ${renderIconBadge('debtMinimums')}
          <div class="mz-row-main">
            <strong>Carried debt (not mortgage)</strong>
            <span>Cards not cleared monthly, car finance</span>
          </div>
          <span class="mz-row-val">${formatGBP(state.debtsTotal)}</span>
          <span class="mz-chev">›</span>
        </button>
      </div>
    `;
  } else if (setupStep === 3) {
    const detailedItems = ESSENTIAL_ITEMS.filter((it) => !it.kidsOnly || state.hasKids);
    body = `
      <h2 class="setup-title">The Big ${state.hasKids ? '3' : '2'} bills</h2>
      <p class="setup-sub">Get housing${state.hasKids ? ', childcare' : ''} and core bills roughly right — coffees don’t decide this.</p>

      <div class="setup-summary-pill">
        <span>Monthly essentials</span>
        <strong>${formatGBP(m.essentialsTotal)}/mo</strong>
      </div>

      ${!setupShowAllBills ? `
        <div class="mz-list-card">
          <button type="button" class="mz-row" data-edit-ess="housing">
            ${renderIconBadge('housing')}
            <div class="mz-row-main">
              <strong>Rent or mortgage</strong>
              <span>Full monthly payment</span>
            </div>
            <span class="mz-row-val">${formatGBP(m.housingTotal)}</span>
            <span class="mz-chev">›</span>
          </button>
          ${state.hasKids ? `
            <button type="button" class="mz-row" data-edit-ess="childcare">
              ${renderIconBadge('childcare')}
              <div class="mz-row-main">
                <strong>Kids &amp; childcare</strong>
                <span>Nursery, school, nappies</span>
              </div>
              <span class="mz-row-val">${formatGBP(m.childcareTotal)}</span>
              <span class="mz-chev">›</span>
            </button>
          ` : ''}
          <button type="button" class="mz-row" data-edit-other-bills>
            ${renderIconBadge('bills')}
            <div class="mz-row-main">
              <strong>All other bills</strong>
              <span>Food shop, energy, council tax, transport, loans</span>
            </div>
            <span class="mz-row-val">${formatGBP(m.otherEssentialsTotal)}</span>
            <span class="mz-chev">›</span>
          </button>
        </div>
        <button type="button" class="mz-text-link mz-center-link" data-action="toggle-all-bills">
          Prefer to enter all ${detailedItems.length} bills separately? ›
        </button>
      ` : `
        <div class="mz-list-card">
          ${detailedItems.map((it) => `
            <button type="button" class="mz-row" data-edit-ess="${it.key}">
              ${renderIconBadge(it.key)}
              <div class="mz-row-main">
                <strong>${it.label}</strong>
                <span>${it.hint}</span>
              </div>
              <span class="mz-row-val">${formatGBP(state.essentials[it.key] || 0)}</span>
              <span class="mz-chev">›</span>
            </button>
          `).join('')}
        </div>
        <button type="button" class="mz-text-link mz-center-link" data-action="toggle-all-bills">
          Back to quick Big ${state.hasKids ? '3' : '2'} view
        </button>
      `}
    `;
  } else {
    ctaLabel = 'See my check-up';
    body = `
      <h2 class="setup-title">Guilt-free spending &amp; yearly hits</h2>
      <p class="setup-sub">Rough numbers — you can tag what you love or want to cut inside the app.</p>

      <div class="setup-amount-card">
        <span class="setup-amount-label">Monthly fun stuff (could pause tomorrow)</span>
        <div class="sheet-big-num">
          <span class="sheet-pound">£</span>
          <input type="number" class="sheet-num-input" min="0" step="50" value="${m.wantsTotal}" data-bind-num="wantsTotal" />
        </div>
        <input type="range" class="mz-slider" min="0" max="3000" step="50" value="${Math.min(3000, m.wantsTotal)}" data-slider="wantsTotal" />
        <div class="mz-chip-row">
          ${[300, 600, 1000, 1500].map((v) => `<button type="button" class="mz-chip ${m.wantsTotal === v ? 'is-active' : ''}" data-set-num="wantsTotal:${v}">£${v.toLocaleString('en-GB')}</button>`).join('')}
        </div>
      </div>

      <div class="mz-list-card">
        ${state.yearlyCosts.map((yc, idx) => `
          <button type="button" class="mz-row" data-edit-yearly="${idx}">
            ${renderIconBadge('yearly')}
            <div class="mz-row-main">
              <strong>${escapeHtml(yc.label)}</strong>
              <span>Once a year · ${yc.month.slice(0, 3)}</span>
            </div>
            <span class="mz-row-val">${formatGBP(yc.amount)}</span>
            <span class="mz-chev">›</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  return `
    <section class="mz-setup">
      <div class="setup-topbar">
        <button type="button" class="mz-icon-btn" data-action="setup-back" aria-label="Back">←</button>
        <div class="setup-progress">
          <div class="setup-progress-fill" style="width:${pct}%"></div>
        </div>
        <span class="setup-step-count">${setupStep + 1}/${totalSteps}</span>
      </div>

      <div class="setup-scroll">
        ${body}
      </div>

      <div class="setup-footer">
        <button type="button" class="mz-btn mz-btn-coral mz-btn-block" data-action="setup-next">
          ${ctaLabel}
        </button>
      </div>
    </section>
  `;
}

// ============================================================
// MAIN 4-TAB MONZO APP
// ============================================================

function renderAppTab() {
  const m = computeMetrics(state, whatIf);
  if (activeTab === 'home') return renderHomeTab(m);
  if (activeTab === 'runway') return renderRunwayTab(m);
  if (activeTab === 'spending') return renderSpendingTab(m);
  return renderFutureTab(m);
}

function renderTopHeader(m, title = null) {
  const who = state.hasPartner ? `${m.names.me} & ${m.names.partner}` : m.names.me;
  return `
    <header class="mz-header">
      ${title ? `<h1 class="mz-page-title">${title}</h1>` : `
        <button type="button" class="mz-who-pill" data-action="open-settings">
          <span class="mz-avatar">${escapeHtml(m.names.me.slice(0, 1).toUpperCase())}</span>
          <span>${escapeHtml(who)}</span>
          ${state.isExample ? '<span class="mz-ex-tag">Example</span>' : ''}
        </button>
      `}
      <div class="mz-header-right">
        ${state.isExample ? `<button type="button" class="mz-coral-mini" data-action="start-setup">Use mine</button>` : ''}
        <button type="button" class="mz-icon-btn" data-action="open-settings" aria-label="Settings and privacy">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </button>
      </div>
    </header>
  `;
}

function renderHomeTab(m) {
  const sc = m.worstCase;
  const runwayLabel = sc.coveredByOther ? 'Covered' : `${sc.cashMonths >= 24 ? '24+' : sc.cashMonths.toFixed(1)} months`;
  const snaps = loadSnapshots();
  const prev = !state.isExample && snaps.length > 0 ? snaps[0] : null;

  return `
    <div class="mz-page">
      ${renderTopHeader(m)}

      <!-- DARK NAVY MONZO HERO CARD -->
      <section class="mz-hero-card">
        <div class="mz-hero-top">
          <span class="mz-hero-kicker">Cash runway${state.hasPartner ? ' (if both stop)' : ''}</span>
          <span class="mz-status-pill mz-status--${m.status.key}">${m.status.pill}</span>
        </div>

        <div class="mz-hero-big">${runwayLabel}</div>
        <div class="mz-hero-sub">
          ${formatGBP(m.cashTotal)} cash · ${formatGBP(m.targetCash6m)} needed for 6 months
        </div>

        ${renderRunwayBar(sc, { dark: true })}

        <div class="mz-hero-actions">
          <button type="button" class="mz-hero-pill-btn mz-hero-pill-btn--coral" data-jump-tab="runway">
            Play “what if”
          </button>
          <button type="button" class="mz-hero-pill-btn" data-edit-field="cashTotal">
            Edit cash
          </button>
        </div>
      </section>

      <!-- OPTIONAL 1-LINE "WHAT THIS FUNDS" ANCHOR -->
      <button type="button" class="mz-richlife-pill" data-action="edit-richlife">
        ${renderIconBadge('spark')}
        <div class="mz-row-main">
          <span class="mz-rl-kicker">What this funds</span>
          <strong class="mz-rl-text">${state.richLifeLine ? escapeHtml(state.richLifeLine) : 'Add your 1-line calm-life goal (optional)'}</strong>
        </div>
        <span class="mz-chev">›</span>
      </button>

      ${prev ? `
        <div class="mz-delta-strip">
          <span>Since ${prev.dateLabel}:</span>
          <strong>${prev.cashMonths}m → ${sc.cashMonths.toFixed(1)}m</strong>
          <span class="c-muted">·</span>
          <strong>${formatGBP(m.cashTotal)}</strong>
        </div>
      ` : ''}

      <!-- TWO SIDE-BY-SIDE MONZO POTS -->
      <div class="mz-pots-grid">
        <button type="button" class="mz-pot-card" data-jump-tab="spending">
          <span class="mz-pot-label">True buffer / mo</span>
          <strong class="mz-pot-val ${m.trueSalaryNetMonthly < 0 ? 'c-coral' : 'c-mint'}">
            ${formatGBP(Math.round(m.trueSalaryNetMonthly), { signed: true })}
          </strong>
          <span class="mz-pot-hint">${formatGBP(m.monthlyLeftOver, { signed: true })} before holidays</span>
        </button>

        <button type="button" class="mz-pot-card" data-edit-field="investmentsTotal">
          <span class="mz-pot-label">Backup ISAs</span>
          <strong class="mz-pot-val">${formatGBP(m.investmentsTotal)}</strong>
          <span class="mz-pot-hint">${sc.coveredByOther ? 'Extra cushion' : `Extends to ${sc.withInvMonths.toFixed(1)}m`}</span>
        </button>
      </div>

      <!-- COMPACT EVERY £100 TRENDS CARD + SALARY SORTER CALLOUT -->
      <section class="mz-card">
        <div class="mz-card-head">
          <h2>Every £100 that lands</h2>
          <button type="button" class="mz-text-link" data-jump-tab="spending">Details ›</button>
        </div>
        ${renderTrendsBar(m)}

        ${m.unassignedMonthly >= 50 ? `
          <button type="button" class="mz-unassigned-strip" data-jump-wants>
            <span><strong>${formatGBP(m.unassignedMonthly)}/mo</strong> has no job yet — give it one on payday</span>
            <span>›</span>
          </button>
        ` : `
          <p class="mz-card-note">
            ${m.monthlyLeftOver < 0
              ? `Spending is ${formatGBP(Math.abs(m.monthlyLeftOver))}/mo above take-home pay.`
              : m.essentialsShare > 0.6
                ? `Essentials are ${Math.round(m.essentialsShare * 100)}% — normal with UK housing or childcare. Big wins beat cutting coffees.`
                : `Every pound of your ${formatGBP(m.monthlyLeftOver)}/mo surplus already has a payday job.`}
          </p>
        `}
      </section>

      <!-- NEXT STEPS · SET UP ONCE ON PAYDAY -->
      <section class="mz-section">
        <div class="mz-section-title">Next steps · Set up once on payday</div>
        <div class="mz-list-card">
          ${m.topMoves.map((mv, i) => `
            <button type="button" class="mz-row" data-open-move="${i}">
              ${renderIconBadge(mv.tone === 'caution' ? 'caution' : mv.tone === 'safe' ? 'safe' : 'info')}
              <div class="mz-row-main">
                <strong>${mv.title}</strong>
                <span>${mv.tag} · Tap for guide</span>
              </div>
              <span class="mz-chev">›</span>
            </button>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderRunwayTab(m) {
  const sc = m.scenarios.find((s) => s.id === activeScenarioId) || m.scenarios[0];
  const runwayLabel = sc.coveredByOther ? 'Covered by pay' : `${sc.cashMonths >= 24 ? '24+' : sc.cashMonths.toFixed(1)} months`;

  return `
    <div class="mz-page">
      ${renderTopHeader(m, 'Runway')}

      ${m.scenarios.length > 1 ? `
        <div class="mz-seg-control" role="tablist">
          ${m.scenarios.map((s) => `
            <button type="button" class="mz-seg-btn ${s.id === sc.id ? 'is-active' : ''}" data-scenario="${s.id}">
              ${s.label}
            </button>
          `).join('')}
        </div>
      ` : ''}

      <section class="mz-card">
        <div class="mz-card-head">
          <span class="mz-kicker">Essentials-only survival <button type="button" class="mz-q-dot" data-glossary="runway">?</button></span>
          <span class="mz-pill mz-pill--${sc.tone}">${sc.badge}</span>
        </div>

        <div class="mz-runway-big ${sc.tone === 'safe' ? 'c-mint' : sc.tone === 'building' ? 'c-amber' : 'c-coral'}">
          ${runwayLabel}
        </div>
        <p class="mz-runway-desc">
          ${sc.coveredByOther
            ? `Remaining pay (${formatGBP(sc.remainingPay)}/mo) covers essentials (${formatGBP(m.essentialsTotal)}/mo).`
            : `${formatGBP(m.cashTotal)} cash covering ${formatGBP(sc.netBurn)}/mo shortfall${m.investmentsTotal > 0 ? ` · ${sc.withInvMonths.toFixed(1)}m with ISAs` : ''}.`}
        </p>

        ${renderRunwayBar(sc)}

        <div class="mz-stat-pair">
          <button type="button" class="mz-mini-stat" data-edit-field="cashTotal">
            <span>Cash today</span>
            <strong>${formatGBP(m.cashTotal)} ›</strong>
          </button>
          <div class="mz-mini-stat">
            <span>6-month target</span>
            <strong>${formatGBP(m.targetCash6m)}</strong>
          </div>
        </div>
      </section>

      ${m.cashGap6m > 0 ? `
        <section class="mz-card">
          <div class="mz-card-head">
            <h2>Close the ${formatGBP(m.cashGap6m)} gap</h2>
            <span class="mz-eta-badge" id="sim-eta-value">${
              m.monthsTo6mSimulated === 0 ? 'Closed!' : m.monthsTo6mSimulated === null ? 'No surplus' : `~${m.monthsTo6mSimulated} mo`
            }</span>
          </div>

          <div class="mz-payday-callout">
            <strong>12-month payday plan:</strong>
            ${m.totalBonusNet > 0 && m.paydayMonthlyFor12m > 0
              ? `Next bonus (${formatGBP(m.totalBonusNet)}) + <strong>${formatGBP(m.paydayMonthlyFor12m)}/mo</strong> into an Emergency pot.`
              : `Automate <strong>${formatGBP(Math.round(m.cashGap6m / 12 / 10) * 10)}/mo</strong> on payday into an Emergency pot.`}
          </div>

          ${m.totalBonusNet > 0 ? `
            <div class="mz-switch-row">
              <div>
                <strong>Put bonus into cash</strong>
                <span>Adds ${formatGBP(m.totalBonusNet)} after tax</span>
              </div>
              <label class="mz-switch">
                <input type="checkbox" ${whatIf.useBonusForCash ? 'checked' : ''} data-whatif-bonus />
                <span class="mz-switch-track"></span>
              </label>
            </div>
          ` : ''}

          ${m.cutItMonthly > 0 ? `
            <div class="mz-switch-row">
              <div>
                <strong>Cancel “Cut it” spending</strong>
                <span>Frees ${formatGBP(m.cutItMonthly)}/mo (${formatGBP(m.cutItAnnual)}/yr)</span>
              </div>
              <label class="mz-switch">
                <input type="checkbox" ${whatIf.useCutItForCash ? 'checked' : ''} data-whatif-cutit />
                <span class="mz-switch-track"></span>
              </label>
            </div>
          ` : ''}

          ${m.wantsTotal > 0 ? `
            <div class="mz-slider-block">
              <div class="mz-slider-head">
                <span>Extra temporary trim on wants</span>
                <strong id="sim-trim-val">${formatGBP(whatIf.trimWantsMonthly)}/mo</strong>
              </div>
              <input
                type="range"
                class="mz-slider"
                min="0"
                max="${Math.max(50, Math.round(m.wantsTotal / 50) * 50)}"
                step="50"
                value="${whatIf.trimWantsMonthly}"
                data-whatif-trim
              />
            </div>
          ` : ''}
        </section>
      ` : `
        <section class="mz-card mz-card-mint">
          <strong>6-month cash target reached</strong>
          <p>You have ${formatGBP(m.cashTotal)} in accessible cash — ${formatGBP(m.cashTotal - m.targetCash6m)} above your 6-month essentials floor.</p>
        </section>
      `}

      <section class="mz-section">
        <div class="mz-section-title">If it happened tomorrow</div>
        <div class="mz-list-card">
          ${[
            { title: `Pause wants (${formatGBP(m.wantsTotal)}/mo)`, sub: 'Eating out, shopping, subscriptions & clubs' },
            { title: `Pause payday transfers (${formatGBP(m.assignedSavingMonthly)}/mo)`, sub: 'Keep cash liquid in your current account' },
            { title: `Call lender${state.hasKids ? ' & nursery' : ''} early`, sub: 'Payment holidays & notice periods buy time' },
            { title: 'Claim what you’re owed', sub: `Redundancy, notice pay, Universal Credit${state.hasKids ? ', Child Benefit' : ''}` },
          ].map((step, i) => `
            <label class="mz-check-row ${emergencyChecked[i] ? 'is-checked' : ''}">
              <input type="checkbox" ${emergencyChecked[i] ? 'checked' : ''} data-em-check="${i}" />
              <div class="mz-row-main">
                <strong>${step.title}</strong>
                <span>${step.sub}</span>
              </div>
            </label>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderSpendingTab(m) {
  const essItems = ESSENTIAL_ITEMS.filter((it) => !it.kidsOnly || state.hasKids);
  const wantItems = WANT_ITEMS.filter((it) => !it.kidsOnly || state.hasKids);

  return `
    <div class="mz-page">
      ${renderTopHeader(m, 'Spending')}

      <section class="mz-card">
        <div class="mz-card-head">
          <h2>Monthly cashflow</h2>
          <button type="button" class="mz-text-link" data-edit-field="myTakeHome">${formatGBP(m.totalTakeHome)} in ›</button>
        </div>

        ${renderTrendsBar(m)}

        <div class="mz-reality-strip ${m.trueSalaryNetMonthly < 0 ? 'is-warn' : ''}">
          <div>
            <span>Normal leftover</span>
            <strong>${formatGBP(m.monthlyLeftOver, { signed: true })}</strong>
          </div>
          <div class="mz-reality-op">−</div>
          <div>
            <span>Yearly hits / 12</span>
            <strong>${formatGBP(Math.round(m.yearlyCostsMonthlyAvg))}</strong>
          </div>
          <div class="mz-reality-op">=</div>
          <div>
            <span>True cushion</span>
            <strong class="${m.trueSalaryNetMonthly < 0 ? 'c-coral' : 'c-mint'}">${formatGBP(Math.round(m.trueSalaryNetMonthly), { signed: true })}</strong>
          </div>
        </div>
      </section>

      <div class="mz-seg-control" role="tablist">
        <button type="button" class="mz-seg-btn ${spendingSeg === 'essentials' ? 'is-active' : ''}" data-spend-seg="essentials">
          Essentials
        </button>
        <button type="button" class="mz-seg-btn ${spendingSeg === 'wants' ? 'is-active' : ''}" data-spend-seg="wants">
          Guilt-free
        </button>
        <button type="button" class="mz-seg-btn ${spendingSeg === 'yearly' ? 'is-active' : ''}" data-spend-seg="yearly">
          Yearly hits
        </button>
      </div>

      ${spendingSeg === 'essentials' ? `
        <div class="mz-list-header">
          <span>Tap any row to edit</span>
          <strong>${formatGBP(m.essentialsTotal)}/mo</strong>
        </div>
        <div class="mz-list-card">
          ${essItems.map((it) => `
            <button type="button" class="mz-row" data-edit-ess="${it.key}">
              ${renderIconBadge(it.key)}
              <div class="mz-row-main">
                <strong>${it.label}</strong>
                <span>${it.hint}</span>
              </div>
              <span class="mz-row-val">${formatGBP(state.essentials[it.key] || 0)}</span>
              <span class="mz-chev">›</span>
            </button>
          `).join('')}
        </div>
      ` : ''}

      ${spendingSeg === 'wants' ? `
        ${state.useWantsBreakdown ? `
          <div class="mz-love-cut-bar">
            <div class="mz-lc-cell mz-lc-love">
              <span>♥ Love it (keep guilt-free)</span>
              <strong>${formatGBP(m.loveItMonthly)}/mo</strong>
            </div>
            <div class="mz-lc-cell mz-lc-cut">
              <span>✂ Cut it (${formatGBP(m.cutItAnnual)}/yr back)</span>
              <strong>${formatGBP(m.cutItMonthly)}/mo</strong>
            </div>
          </div>
        ` : ''}

        <div class="mz-list-header">
          <span>Tap tag to cycle · Tap amount to edit</span>
          <strong>${formatGBP(m.wantsTotal)}/mo</strong>
        </div>
        <div class="mz-list-card">
          ${state.useWantsBreakdown ? wantItems.map((it) => {
            const tagKey = (state.wantTags && state.wantTags[it.key]) || 'fine';
            const meta = WANT_TAG_META[tagKey] || WANT_TAG_META.fine;
            return `
              <div class="mz-row mz-row--split">
                <button type="button" class="mz-row-hit" data-edit-want="${it.key}">
                  ${renderIconBadge(it.key)}
                  <div class="mz-row-main">
                    <strong>${it.label}</strong>
                    <span>${formatGBP(state.wants[it.key] || 0)}/mo</span>
                  </div>
                </button>
                <button type="button" class="mz-tag-pill ${meta.cls}" data-cycle-tag="${it.key}" title="Tap to switch Love it / Fine / Cut it">
                  ${meta.label}
                </button>
              </div>
            `;
          }).join('') : `
            <button type="button" class="mz-row" data-edit-field="wantsTotal">
              ${renderIconBadge('eatingOut')}
              <div class="mz-row-main">
                <strong>Total monthly wants</strong>
                <span>Tap to edit amount</span>
              </div>
              <span class="mz-row-val">${formatGBP(m.wantsTotal)}</span>
              <span class="mz-chev">›</span>
            </button>
            <button type="button" class="mz-row" data-action="enable-wants-breakdown">
              ${renderIconBadge('spark')}
              <div class="mz-row-main">
                <strong>Tag “Love it” vs “Cut it”</strong>
                <span>Split into categories to spot painless cuts</span>
              </div>
              <span class="mz-chev">›</span>
            </button>
          `}
        </div>

        <div class="mz-list-header mz-mt-sm">
          <span>Payday jobs (from ${formatGBP(Math.max(0, m.monthlyLeftOver))} left over)</span>
          <button type="button" class="mz-q-dot" data-glossary="savingTransfer">?</button>
        </div>
        <div class="mz-list-card">
          <button type="button" class="mz-row" data-edit-field="alreadySavingMonthly">
            ${renderIconBadge('invest')}
            <div class="mz-row-main">
              <strong>Into investments (ISAs)</strong>
              <span>Automated on payday</span>
            </div>
            <span class="mz-row-val c-mint">${formatGBP(state.alreadySavingMonthly)}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-field="alreadyPotsMonthly">
            ${renderIconBadge('pot')}
            <div class="mz-row-main">
              <strong>Into savings pots</strong>
              <span>Holidays, Christmas, Emergency pot</span>
            </div>
            <span class="mz-row-val c-mint">${formatGBP(state.alreadyPotsMonthly)}</span>
            <span class="mz-chev">›</span>
          </button>
          <div class="mz-row mz-row--static">
            ${renderIconBadge(m.unassignedMonthly > 0 ? 'info' : 'safe')}
            <div class="mz-row-main">
              <strong>No job yet</strong>
              <span>${m.unassignedMonthly > 0 ? 'Sitting idle — give it a payday pot' : 'Every spare pound has a job'}</span>
            </div>
            <span class="mz-row-val ${m.unassignedMonthly > 0 ? 'c-amber' : 'c-mint'}">${formatGBP(m.unassignedMonthly)}</span>
          </div>
        </div>
      ` : ''}

      ${spendingSeg === 'yearly' ? `
        <div class="mz-list-header">
          <span>Once-a-year hits</span>
          <strong>${formatGBP(m.yearlyCostsTotal)}/yr</strong>
        </div>
        <div class="mz-list-card">
          ${state.yearlyCosts.map((yc, idx) => `
            <button type="button" class="mz-row" data-edit-yearly="${idx}">
              ${renderIconBadge('yearly')}
              <div class="mz-row-main">
                <strong>${escapeHtml(yc.label)}</strong>
                <span>Paid in ${yc.month}</span>
              </div>
              <span class="mz-row-val">${formatGBP(yc.amount)}</span>
              <span class="mz-chev">›</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function renderFutureTab(m) {
  const nw = m.netWorthBreakdown;
  const h = m.horizon;
  const last = h.projection[h.projection.length - 1];

  return `
    <div class="mz-page">
      ${renderTopHeader(m, 'Big picture')}

      <button type="button" class="mz-richlife-pill" data-action="edit-richlife">
        ${renderIconBadge('spark')}
        <div class="mz-row-main">
          <span class="mz-rl-kicker">What this funds</span>
          <strong class="mz-rl-text">${state.richLifeLine ? escapeHtml(state.richLifeLine) : 'Add your 1-line calm-life goal (optional)'}</strong>
        </div>
        <span class="mz-chev">›</span>
      </button>

      <div class="mz-seg-control" role="tablist">
        <button type="button" class="mz-seg-btn ${futureSeg === 'year' ? 'is-active' : ''}" data-future-seg="year">This year</button>
        <button type="button" class="mz-seg-btn ${futureSeg === 'networth' ? 'is-active' : ''}" data-future-seg="networth">Net worth</button>
        <button type="button" class="mz-seg-btn ${futureSeg === 'horizon' ? 'is-active' : ''}" data-future-seg="horizon">30 years</button>
      </div>

      ${futureSeg === 'year' ? `
        <section class="mz-card">
          <span class="mz-kicker">Projected year saving</span>
          <div class="mz-runway-big ${m.savedTotalYear < 0 ? 'c-coral' : 'c-mint'}">
            ${formatGBP(m.savedTotalYear, { signed: true })}
          </div>
          <p class="mz-runway-desc">
            Salary surplus (${formatGBP(m.savedFromSalaryYear)}) ${m.totalBonusNet > 0 ? `+ bonus (${formatGBP(m.totalBonusNet)})` : ''} − yearly hits (${formatGBP(m.yearlyCostsTotal)}).
          </p>
          ${renderYearWaveChart(m.monthlyWave)}
          <div class="mz-chip-row mz-chip-row--tight">
            ${m.monthlyWave.filter((w) => w.bonus > 0 || w.yearlyCost > 0).map((w) => `
              <span class="mz-wave-tag ${w.netMonth < 0 ? 'is-dip' : 'is-up'}">
                ${w.short}: ${formatGBP(w.netMonth, { signed: true })}
              </span>
            `).join('')}
          </div>
        </section>
      ` : ''}

      ${futureSeg === 'networth' ? `
        <section class="mz-card">
          <span class="mz-kicker">Everything owned minus owed</span>
          <div class="mz-runway-big">${formatGBP(nw.netWorth)}</div>
          <p class="mz-runway-desc">Tap any pot below to add or update rough figures.</p>
        </section>

        <div class="mz-list-card">
          <button type="button" class="mz-row" data-edit-field="cashTotal">
            ${renderIconBadge('cash')}
            <div class="mz-row-main"><strong>Cash today</strong><span>Spendable immediately</span></div>
            <span class="mz-row-val">${formatGBP(nw.cashTotal)}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-field="investmentsTotal">
            ${renderIconBadge('invest')}
            <div class="mz-row-main"><strong>ISAs &amp; investments</strong><span>Accessible in days</span></div>
            <span class="mz-row-val">${formatGBP(nw.investmentsTotal)}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-field="pensionsTotal">
            ${renderIconBadge('pension')}
            <div class="mz-row-main"><strong>Pensions</strong><span>Locked until 57</span></div>
            <span class="mz-row-val">${formatGBP(nw.pensionsTotal)}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-home>
            ${renderIconBadge('home')}
            <div class="mz-row-main"><strong>Home equity</strong><span>${state.homeValue > 0 ? `${formatGBP(state.homeValue)} − ${formatGBP(state.mortgageRemaining)}` : 'Optional — tap to add'}</span></div>
            <span class="mz-row-val">${formatGBP(nw.homeEquity)}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-field="debtsTotal">
            ${renderIconBadge('debtMinimums')}
            <div class="mz-row-main"><strong>Carried debt</strong><span>Cards, loans, car finance</span></div>
            <span class="mz-row-val ${nw.debtsTotal > 0 ? 'c-coral' : ''}">${nw.debtsTotal > 0 ? `−${formatGBP(nw.debtsTotal)}` : '£0'}</span>
            <span class="mz-chev">›</span>
          </button>
        </div>
      ` : ''}

      ${futureSeg === 'horizon' ? `
        <section class="mz-card">
          <span class="mz-kicker">In today’s money · Age ${h.endAge}</span>
          <div class="mz-runway-big c-mint">${formatCompactGBP(last.low)} – ${formatCompactGBP(last.high)}</div>
          <p class="mz-runway-desc">Starting from ${formatGBP(h.startingPot)}, adding ${formatGBP(h.isaMonthly + h.pensionMonthlyTotal)}/mo.</p>
          ${renderHorizonChart(h)}
        </section>

        <div class="mz-list-card">
          <button type="button" class="mz-row" data-edit-age>
            ${renderIconBadge('info')}
            <div class="mz-row-main"><strong>Your age today</strong><span>Projects 30 years ahead</span></div>
            <span class="mz-row-val">${state.age}</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-field="bigPictureIsaMonthly">
            ${renderIconBadge('invest')}
            <div class="mz-row-main"><strong>Monthly into ISAs</strong><span>Accessible anytime</span></div>
            <span class="mz-row-val">${formatGBP(state.bigPictureIsaMonthly)}/mo</span>
            <span class="mz-chev">›</span>
          </button>
          <button type="button" class="mz-row" data-edit-pension-monthly>
            ${renderIconBadge('pension')}
            <div class="mz-row-main"><strong>Monthly into pensions</strong><span>You + employer combined</span></div>
            <span class="mz-row-val">${formatGBP(h.pensionMonthlyTotal)}/mo</span>
            <span class="mz-chev">›</span>
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

// ============================================================
// EVENT BINDING
// ============================================================

function bindEvents() {
  root.querySelectorAll('[data-glossary]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openGlossarySheet(btn.dataset.glossary);
    });
  });

  root.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.action;
      if (act === 'start-setup') {
        state = createBlankState();
        state.isExample = false;
        whatIf = { useBonusForCash: false, useCutItForCash: false, trimWantsMonthly: 0 };
        setupStep = 0;
        setupShowAllBills = false;
        view = 'setup';
        persistState();
        render();
      } else if (act === 'peek-example') {
        state = createExampleState();
        whatIf = { useBonusForCash: false, useCutItForCash: false, trimWantsMonthly: 0 };
        activeScenarioId = 'both';
        activeTab = 'home';
        view = 'app';
        render();
      } else if (act === 'resume-saved') {
        state = loadSavedState() || createBlankState();
        activeTab = 'home';
        view = 'app';
        render();
      } else if (act === 'setup-back') {
        if (setupStep === 0) view = 'welcome';
        else setupStep -= 1;
        render();
      } else if (act === 'setup-next') {
        if (setupStep < 4) {
          setupStep += 1;
          persistState();
          render();
        } else {
          state.bigPictureIsaMonthly = state.alreadySavingMonthly;
          persistState();
          activeTab = 'home';
          activeScenarioId = 'both';
          view = 'app';
          render();
        }
      } else if (act === 'toggle-all-bills') {
        setupShowAllBills = !setupShowAllBills;
        render();
      } else if (act === 'open-settings') {
        openSettingsSheet();
      } else if (act === 'edit-richlife') {
        openRichLifeSheet();
      } else if (act === 'enable-wants-breakdown') {
        state.useWantsBreakdown = true;
        persistState();
        render();
      }
    });
  });

  root.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.jumpTab;
      render();
      root.scrollTop = 0;
    });
  });

  root.querySelectorAll('[data-jump-wants]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = 'spending';
      spendingSeg = 'wants';
      render();
      root.scrollTop = 0;
    });
  });

  root.querySelectorAll('[data-set-bool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [k, v] = btn.dataset.setBool.split(':');
      state[k] = v === 'true';
      state.isExample = false;
      persistState();
      render();
    });
  });

  root.querySelectorAll('[data-toggle]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state[cb.dataset.toggle] = cb.checked;
      state.isExample = false;
      persistState();
      render();
    });
  });

  root.querySelectorAll('[data-bind]').forEach((inp) => {
    inp.addEventListener('input', () => {
      state[inp.dataset.bind] = inp.value;
      state.isExample = false;
      persistState();
    });
  });

  root.querySelectorAll('[data-bind-num]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const key = inp.dataset.bindNum;
      const val = Math.max(0, Number(inp.value) || 0);
      if (key === 'wantsTotal') state.useWantsBreakdown = false;
      state[key] = val;
      state.isExample = false;
      const sl = root.querySelector(`[data-slider="${key}"]`);
      if (sl) sl.value = Math.min(Number(sl.max), val);
      persistState();
    });
  });

  root.querySelectorAll('[data-slider]').forEach((sl) => {
    sl.addEventListener('input', () => {
      const key = sl.dataset.slider;
      const val = Number(sl.value) || 0;
      if (key === 'wantsTotal') state.useWantsBreakdown = false;
      state[key] = val;
      state.isExample = false;
      const inp = root.querySelector(`[data-bind-num="${key}"]`);
      if (inp) inp.value = val;
      persistState();
    });
  });

  root.querySelectorAll('[data-set-num]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [key, v] = btn.dataset.setNum.split(':');
      if (key === 'wantsTotal') state.useWantsBreakdown = false;
      state[key] = Number(v);
      state.isExample = false;
      persistState();
      render();
    });
  });

  const FIELD_CONFIG = {
    cashTotal: { title: 'Cash you can spend tomorrow', subtitle: 'Current accounts, easy-access savings & Premium Bonds', max: 60000, step: 250, chips: [2000, 6000, 12300, 25000] },
    investmentsTotal: { title: 'Backup ISAs & investments', subtitle: 'Stocks & Shares ISA, Cash ISA, shares (usable in a pinch)', max: 100000, step: 500, chips: [0, 5000, 21000, 50000] },
    debtsTotal: { title: 'Carried debt (not mortgage)', subtitle: 'Credit cards not cleared monthly, car finance, personal loans', max: 40000, step: 250, chips: [0, 2000, 8300, 15000] },
    myTakeHome: { title: 'Monthly take-home pay', subtitle: 'What lands in your bank after tax & pension', max: 12000, step: 50, suffix: '/mo', chips: [2200, 3200, 4600, 6000] },
    wantsTotal: { title: 'Monthly guilt-free spending', subtitle: 'Eating out, shopping, subscriptions — could pause tomorrow', max: 4000, step: 50, suffix: '/mo', chips: [300, 600, 1000, 1500] },
    alreadySavingMonthly: { title: 'Into investments each month', subtitle: 'ISA or investment account standing orders (not pension)', max: 4000, step: 50, suffix: '/mo', chips: [0, 150, 300, 750] },
    alreadyPotsMonthly: { title: 'Into savings pots each month', subtitle: 'Pots for holidays, Christmas, or your Emergency pot', max: 3000, step: 50, suffix: '/mo', chips: [0, 150, 250, 500] },
    pensionsTotal: { title: 'Total pensions', subtitle: 'Workplace pensions & SIPPs (locked until age 57)', max: 300000, step: 2000, chips: [15000, 50000, 82000, 150000] },
    bigPictureIsaMonthly: { title: 'Monthly into ISAs', subtitle: 'Used for your 30-year projection', max: 2000, step: 50, suffix: '/mo', chips: [100, 300, 500, 1000] },
  };

  root.querySelectorAll('[data-edit-field]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.editField;
      const cfg = FIELD_CONFIG[key];
      if (!cfg) return;
      openNumberSheet({
        ...cfg,
        value: state[key],
        onChange: (val) => {
          if (key === 'wantsTotal') state.useWantsBreakdown = false;
          state[key] = val;
        },
      });
    });
  });

  // Big-3 "All other bills" sheet
  const otherBillsBtn = root.querySelector('[data-edit-other-bills]');
  if (otherBillsBtn) {
    otherBillsBtn.addEventListener('click', () => {
      const m = computeMetrics(state);
      openNumberSheet({
        title: 'All other essential bills',
        subtitle: 'Groceries, energy, council tax, transport, phone, insurance & loan minimums',
        value: m.otherEssentialsTotal,
        max: 4500,
        step: 50,
        suffix: '/mo',
        chips: [900, 1400, 2050, 2800],
        onChange: (val) => setOtherEssentialsTotal(val),
      });
    });
  }

  root.querySelectorAll('[data-edit-ess]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.editEss;
      const item = ESSENTIAL_ITEMS.find((i) => i.key === key);
      if (!item) return;
      openNumberSheet({
        title: item.label,
        subtitle: item.hint,
        value: state.essentials[key] || 0,
        max: item.max,
        step: 25,
        suffix: '/mo',
        chips: item.chips,
        onChange: (val) => { state.essentials[key] = val; },
      });
    });
  });

  root.querySelectorAll('[data-edit-want]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.editWant;
      const item = WANT_ITEMS.find((i) => i.key === key);
      if (!item) return;
      openNumberSheet({
        title: item.label,
        subtitle: item.hint,
        value: state.wants[key] || 0,
        max: 1500,
        step: 10,
        suffix: '/mo',
        chips: [50, 150, 250, 400],
        onChange: (val) => {
          state.wants[key] = val;
          state.wantsTotal = computeMetrics(state).wantsTotal;
        },
      });
    });
  });

  // 1-tap Love it / Fine / Cut it pill cycle
  root.querySelectorAll('[data-cycle-tag]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.cycleTag;
      if (!state.wantTags) state.wantTags = {};
      const curr = state.wantTags[key] || 'fine';
      const next = (WANT_TAG_META[curr] || WANT_TAG_META.fine).next;
      state.wantTags[key] = next;
      state.isExample = false;
      persistState();
      render();
    });
  });

  root.querySelectorAll('[data-edit-yearly]').forEach((btn) => {
    btn.addEventListener('click', () => openYearlyCostSheet(Number(btn.dataset.editYearly)));
  });

  const homeBtn = root.querySelector('[data-edit-home]');
  if (homeBtn) {
    homeBtn.addEventListener('click', () => {
      openSheet('Home equity', `
        <p class="sheet-sub">Optional — rough Rightmove value minus mortgage left.</p>
        <div class="sheet-field">
          <label class="sheet-label">Estimated home value (£)</label>
          <input type="number" id="sh-home-val" class="mz-input" min="0" step="5000" value="${state.homeValue}" />
        </div>
        <div class="sheet-field">
          <label class="sheet-label">Mortgage left to pay (£)</label>
          <input type="number" id="sh-mort-val" class="mz-input" min="0" step="5000" value="${state.mortgageRemaining}" />
        </div>
        <button type="button" class="mz-btn mz-btn-coral mz-btn-block" id="sh-home-done">Done</button>
      `, (b) => {
        b.querySelector('#sh-home-done').addEventListener('click', () => {
          state.homeValue = Math.max(0, Number(b.querySelector('#sh-home-val').value) || 0);
          state.mortgageRemaining = Math.max(0, Number(b.querySelector('#sh-mort-val').value) || 0);
          state.isExample = false;
          persistState();
          closeSheet();
          render();
        });
      });
    });
  }

  const ageBtn = root.querySelector('[data-edit-age]');
  if (ageBtn) {
    ageBtn.addEventListener('click', () => {
      openSheet('Your age today', `
        <p class="sheet-sub">We project 30 years ahead in today’s money.</p>
        <div class="sheet-big-num">
          <input type="number" id="sh-age" class="sheet-num-input" min="18" max="70" value="${state.age}" />
          <span class="sheet-suffix">years old</span>
        </div>
        <input type="range" id="sh-age-range" class="mz-slider" min="18" max="70" value="${state.age}" />
        <button type="button" class="mz-btn mz-btn-coral mz-btn-block" id="sh-age-done">Done</button>
      `, (b) => {
        const inp = b.querySelector('#sh-age');
        const rng = b.querySelector('#sh-age-range');
        inp.addEventListener('input', () => { rng.value = inp.value; });
        rng.addEventListener('input', () => { inp.value = rng.value; });
        b.querySelector('#sh-age-done').addEventListener('click', () => {
          state.age = Math.max(18, Math.min(70, Number(inp.value) || 35));
          persistState();
          closeSheet();
          render();
        });
      });
    });
  }

  const penBtn = root.querySelector('[data-edit-pension-monthly]');
  if (penBtn) {
    penBtn.addEventListener('click', () => {
      const m = computeMetrics(state);
      openNumberSheet({
        title: 'Monthly pension contributions',
        subtitle: 'Combined total paid in by you and your employer(s)',
        value: m.horizon.pensionMonthlyTotal,
        max: 3000,
        step: 50,
        suffix: '/mo',
        chips: [300, 600, 1240, 2000],
        onChange: (val) => {
          state.myPensionMonthly = val;
          state.myEmployerPensionMonthly = 0;
          state.partnerPensionMonthly = 0;
          state.partnerEmployerPensionMonthly = 0;
        },
      });
    });
  }

  root.querySelectorAll('[data-open-move]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = computeMetrics(state, whatIf);
      const mv = m.topMoves[Number(btn.dataset.openMove)];
      if (!mv) return;
      openSheet(mv.title, `
        <span class="mz-sheet-tag">${mv.tag}</span>
        <p class="sheet-copy">${mv.detail}</p>
        <button type="button" class="mz-btn mz-btn-navy mz-btn-block" id="sh-mv-ok">Got it</button>
      `, (b) => b.querySelector('#sh-mv-ok').addEventListener('click', closeSheet));
    });
  });

  root.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScenarioId = btn.dataset.scenario;
      render();
    });
  });

  const bonusCb = root.querySelector('[data-whatif-bonus]');
  if (bonusCb) {
    bonusCb.addEventListener('change', () => {
      whatIf.useBonusForCash = bonusCb.checked;
      updateSimEta();
    });
  }

  const cutItCb = root.querySelector('[data-whatif-cutit]');
  if (cutItCb) {
    cutItCb.addEventListener('change', () => {
      whatIf.useCutItForCash = cutItCb.checked;
      updateSimEta();
    });
  }

  const trimSl = root.querySelector('[data-whatif-trim]');
  if (trimSl) {
    trimSl.addEventListener('input', () => {
      whatIf.trimWantsMonthly = Number(trimSl.value) || 0;
      const v = document.getElementById('sim-trim-val');
      if (v) v.textContent = `${formatGBP(whatIf.trimWantsMonthly)}/mo`;
      updateSimEta();
    });
  }

  root.querySelectorAll('[data-em-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      emergencyChecked[Number(cb.dataset.emCheck)] = cb.checked;
      cb.closest('.mz-check-row')?.classList.toggle('is-checked', cb.checked);
    });
  });

  root.querySelectorAll('[data-spend-seg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      spendingSeg = btn.dataset.spendSeg;
      render();
    });
  });
  root.querySelectorAll('[data-future-seg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      futureSeg = btn.dataset.futureSeg;
      render();
    });
  });
}

function updateSimEta() {
  const m = computeMetrics(state, whatIf);
  const el = document.getElementById('sim-eta-value');
  if (!el) return;
  if (m.monthsTo6mSimulated === 0) el.textContent = 'Closed!';
  else if (m.monthsTo6mSimulated === null) el.textContent = 'No surplus';
  else el.textContent = `~${m.monthsTo6mSimulated} mo`;
}

bottomNav.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    render();
    root.scrollTop = 0;
  });
});

sheetCloseBtn.addEventListener('click', closeSheet);
sheetBackdrop.addEventListener('click', (e) => {
  if (e.target === sheetBackdrop) closeSheet();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheetBackdrop.hidden) closeSheet();
});

importFileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed.state) throw new Error();
    state = { ...createBlankState(), ...parsed.state, isExample: false };
    persistState();
    if (Array.isArray(parsed.snapshots)) {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(parsed.snapshots));
    }
    activeTab = 'home';
    view = 'app';
    showToast('Backup restored');
    render();
  } catch {
    showToast('Could not read that backup file');
  } finally {
    importFileInput.value = '';
  }
});

render();
