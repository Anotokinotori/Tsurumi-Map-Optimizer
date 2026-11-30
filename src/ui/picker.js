// パターン選択シート。拡大マップと A/B/C のゲーム画面を見比べて、その場で現在・目標を選ぶ。
// 前後の矢印で10グループを順に回れる。

import { GROUPS, PATTERNS } from '../data/groups.js';
import { getState, subscribe } from '../store.js';
import { h, segmented, preserveFocus } from './dom.js';
import { CURRENT_OPTIONS, TARGET_OPTIONS, setCurrent, setTarget } from './board.js';

const dialog = () => /** @type {HTMLDialogElement} */ (document.getElementById('picker'));
let index = 0;
/** @type {'map'|'A'|'B'|'C'} */
let view = 'map';

export function openPicker(groupId) {
  index = Math.max(0, GROUPS.findIndex((g) => g.id === groupId));
  view = 'map';
  render();
  if (!dialog().open) dialog().showModal();
}

export function initPicker() {
  const d = dialog();
  d.querySelectorAll('[data-picker-step]').forEach((btn) =>
    btn.addEventListener('click', () => {
      index = (index + Number(btn.dataset.pickerStep) + GROUPS.length) % GROUPS.length;
      view = 'map';
      render();
    }),
  );
  d.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLButtonElement && e.target.getAttribute('role') === 'radio') return;
    if (e.key === 'ArrowRight') d.querySelector('[data-picker-step="1"]').click();
    if (e.key === 'ArrowLeft') d.querySelector('[data-picker-step="-1"]').click();
  });
  subscribe(() => d.open && render());
}

function setView(v) {
  view = v;
  render();
}

function render() {
  const g = GROUPS[index];
  const state = getState();
  const d = dialog();
  d.querySelector('#picker-title').textContent = g.name;
  d.querySelector('#picker-sub').textContent = `${index + 1} / ${GROUPS.length}`;
  d.querySelector('#picker-hint').textContent =
    view === 'map'
      ? 'A・B・C の印をタップすると、そのパターンのゲーム画面を表示します。'
      : `パターン ${view} のゲーム画面です。自分の画面と見比べてください。`;

  // 画像
  const viewer = d.querySelector('#picker-viewer');
  const img = /** @type {HTMLImageElement} */ (d.querySelector('#picker-image'));
  const src = view === 'map' ? g.zoomMap : g.patterns[view].screenshot;
  if (img.getAttribute('src') !== src) {
    const loading = viewer.querySelector('.viewer__loading');
    viewer.classList.remove('is-loaded');
    loading.textContent = '画像を読み込んでいます';
    img.onload = () => viewer.classList.add('is-loaded');
    img.onerror = () => (loading.textContent = '画像を読み込めませんでした。通信状況を確認してください。');
    img.src = src;
    img.alt = view === 'map' ? `${g.name}の拡大マップ` : `${g.name} パターン${view}のゲーム画面`;
  }

  const spots = d.querySelector('#picker-spots');
  spots.replaceChildren(
    ...(view === 'map'
      ? PATTERNS.map((p) =>
          h(
            'button.spot',
            {
              type: 'button',
              class: `tone-${p.toLowerCase()}`,
              style: { left: `${g.patterns[p].x}%`, top: `${g.patterns[p].y}%` },
              onclick: () => setView(p),
              'aria-label': `パターン${p}のゲーム画面を見る`,
            },
            p,
          ),
        )
      : []),
  );

  // サムネイル切り替え
  preserveFocus(d, () => {
    d.querySelector('#picker-thumbs').replaceChildren(
      h('button.thumb', { type: 'button', 'aria-pressed': String(view === 'map'), onclick: () => setView('map'), 'data-focus-key': 'thumb:map' }, '拡大マップ'),
      ...PATTERNS.map((p) =>
        h(
          'button.thumb',
          { type: 'button', class: `tone-${p.toLowerCase()}`, 'aria-pressed': String(view === p), onclick: () => setView(p), 'data-focus-key': `thumb:${p}` },
          `${p} の画面`,
        ),
      ),
    );

    d.querySelector('#picker-current').replaceWith(
      Object.assign(
        segmented({ value: state.current[g.id], options: CURRENT_OPTIONS, label: '現在の配置', size: 'lg', onChange: (v) => setCurrent(g.id, v) }),
        { id: 'picker-current' },
      ),
    );
    d.querySelector('#picker-target').replaceWith(
      Object.assign(
        segmented({ value: state.target[g.id], options: TARGET_OPTIONS, label: '目標の配置', size: 'lg', onChange: (v) => setTarget(g.id, v) }),
        { id: 'picker-target' },
      ),
    );
  });
}
