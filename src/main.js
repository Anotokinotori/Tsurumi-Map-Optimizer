// エントリポイント: 状態・計算・描画をつなぐ。

import { GROUPS, GROUP_IDS, RECOMMENDED } from './data/groups.js';
import { getState, set, subscribe, isInputComplete, toSolverInput, importFromUrl } from './store.js';
import { solve } from './core/solver.js';
import { renderBoard } from './ui/board.js';
import { openPicker, initPicker } from './ui/picker.js';
import { renderPlan } from './ui/plan.js';
import { toast } from './ui/dom.js';

export const VERSION = '2.0.0';

const $ = (sel) => document.querySelector(sel);
const refs = {
  mapEl: $('#map'),
  listEl: $('#groups'),
  statusEl: $('#input-status'),
  bodyEl: $('#plan-body'),
  tabsEl: $('.mode-tabs'),
  openPicker,
  openFirstMissing: () => {
    const s = getState();
    const g = GROUPS.find((x) => !s.current[x.id]) ?? GROUPS.find((x) => !s.target[x.id]);
    if (g) openPicker(g.id);
  },
};

// ---- 計算（Web Worker。使えない環境ではメインスレッドで） -----------------------
let worker = null;
try {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
} catch {
  worker = null;
}
let requestId = 0;
let lastKey = '';
/** @type {{status:'incomplete'|'computing'|'ready', solo?:any, hold?:any, missing?:any}} */
let result = { status: 'incomplete' };

function computeIfNeeded(state) {
  if (!isInputComplete(state)) {
    lastKey = '';
    result = {
      status: 'incomplete',
      missing: {
        current: GROUP_IDS.filter((id) => !state.current[id]).length,
        target: GROUP_IDS.filter((id) => !state.target[id]).length,
      },
    };
    return;
  }
  const input = { ...toSolverInput(state), allowBoat: state.allowBoat };
  const key = JSON.stringify(input);
  if (key === lastKey) return;
  lastKey = key;
  const id = ++requestId;
  result = { status: 'computing' };
  const done = (data) => {
    if (data.id !== requestId) return; // 古い計算結果は捨てる
    result = { status: 'ready', solo: data.solo, hold: data.hold };
    render();
  };
  if (worker) {
    worker.onmessage = (e) => done(e.data);
    worker.onerror = () => {
      worker = null;
      lastKey = '';
      render();
    };
    worker.postMessage({ id, ...input });
  } else {
    setTimeout(() => {
      const opts = { allowBoat: input.allowBoat };
      done({
        id,
        solo: solve(input.current, input.target, { ...opts, allowHold: false }),
        hold: solve(input.current, input.target, { ...opts, allowHold: true }),
      });
    }, 0);
  }
}

function render() {
  const state = getState();
  computeIfNeeded(state);
  renderBoard(state, refs);
  renderPlan(state, result, refs);
  $('#allow-boat').checked = state.allowBoat;
  renderJump(state);
}

// スマホでは入力欄の下にスケジュールがあるので、結果が出たら飛べるボタンを出す
let planVisible = false;
function renderJump(state) {
  const btn = $('#jump-to-plan');
  const plan = result.status === 'ready' ? result[state.mode] : null;
  const show = !!plan && plan.days.length > 0 && !planVisible;
  btn.classList.toggle('is-shown', show);
  if (show) {
    btn.replaceChildren(
      `スケジュールを見る（${state.mode === 'hold' ? '周期ホールド' : 'ソロ'}）`,
      Object.assign(document.createElement('span'), { className: 'jump__days', textContent: `${plan.days.length}日` }),
    );
  }
}
new IntersectionObserver(([entry]) => {
  planVisible = entry.isIntersecting;
  renderJump(getState());
}).observe(document.querySelector('.plan'));
$('#jump-to-plan').addEventListener('click', () => {
  document.querySelector('.plan').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// ---- イベント ----------------------------------------------------------------
function bindEvents() {
  document.querySelectorAll('[data-bulk-current]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const p = btn.dataset.bulkCurrent;
      set(() => ({ current: Object.fromEntries(GROUP_IDS.map((id) => [id, p])) }));
    }),
  );
  document.querySelectorAll('[data-bulk-target]').forEach((btn) =>
    btn.addEventListener('click', () => {
      if (btn.dataset.bulkTarget === 'recommended') {
        set(() => ({ target: { ...RECOMMENDED } }));
      } else {
        const s = getState();
        if (!GROUP_IDS.some((id) => s.current[id])) {
          toast('先に現在の配置を選んでください');
          return;
        }
        set((st) => ({ target: { ...st.target, ...Object.fromEntries(GROUP_IDS.filter((id) => st.current[id]).map((id) => [id, st.current[id]])) } }));
      }
    }),
  );
  $('#allow-boat').addEventListener('change', (e) => set(() => ({ allowBoat: e.target.checked })));
  refs.tabsEl.querySelectorAll('[data-mode]').forEach((tab) =>
    tab.addEventListener('click', () => set(() => ({ mode: tab.dataset.mode }))),
  );
  refs.tabsEl.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = getState().mode === 'solo' ? 'hold' : 'solo';
    set(() => ({ mode: next }));
    refs.tabsEl.querySelector(`[data-mode="${next}"]`).focus();
  });

  // ダイアログ
  document.querySelectorAll('[data-open]').forEach((btn) =>
    btn.addEventListener('click', () => document.getElementById(btn.dataset.open).showModal()),
  );
  document.querySelectorAll('dialog').forEach((d) => {
    d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
    // 背景クリックで閉じる
    d.addEventListener('click', (e) => {
      if (e.target === d) d.close();
    });
  });

  // ご要望フォーム（Google フォームへ非表示 iframe 経由で送信）
  const form = $('#request-form');
  const status = $('#request-status');
  form.addEventListener('submit', () => {
    status.textContent = '送信しています';
    form.querySelector('button').disabled = true;
    document.querySelector('iframe[name="request-sink"]').onload = () => {
      status.textContent = '送信しました。ありがとうございます。';
      form.querySelector('button').disabled = false;
      form.reset();
    };
  });
}

// ---- 起動 --------------------------------------------------------------------
$('#app-version').textContent = VERSION;
const fromUrl = importFromUrl();
initPicker();
bindEvents();
subscribe(render);
render();
if (fromUrl) toast('共有リンクの配置を読み込みました');
