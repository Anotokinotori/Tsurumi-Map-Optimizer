// 配置の入力: 全体マップの印と、10グループの一覧。

import { GROUPS } from '../data/groups.js';
import { requiredSteps } from '../core/solver.js';
import { ANY, set, toSolverInput } from '../store.js';
import { h, segmented, preserveFocus } from './dom.js';

export const CURRENT_OPTIONS = ['A', 'B', 'C'].map((p) => ({ value: p, label: p }));
export const TARGET_OPTIONS = [
  ...CURRENT_OPTIONS,
  { value: ANY, label: 'どれでも', tone: 'any', title: 'このグループは調整しない' },
];

export function setCurrent(id, value) {
  set((s) => ({ current: { ...s.current, [id]: value } }));
}
export function setTarget(id, value) {
  set((s) => ({ target: { ...s.target, [id]: value } }));
}

/** 進める回数の表示（○○ / ●○ / ●●） */
function stepsBadge(steps, targetIsAny) {
  if (targetIsAny) return h('span.steps.steps--any', { title: '調整しない' }, '調整しない');
  if (steps === null) return h('span.steps.steps--empty', { 'aria-hidden': 'true' }, '');
  if (steps === 0) return h('span.steps.steps--zero', null, 'そのまま');
  return h(
    'span.steps',
    { title: `周期を${steps}回進める`, 'aria-label': `周期を${steps}回進める` },
    h('span.pip.is-on'),
    h('span.pip', { class: steps === 2 ? 'is-on' : null }),
    h('span.steps__text', null, `${steps}回`),
  );
}

/**
 * @param {{ mapEl: HTMLElement, listEl: HTMLElement, statusEl: HTMLElement, openPicker: (id:string)=>void }} refs
 */
export function renderBoard(state, { mapEl, listEl, statusEl, openPicker }) {
  const { current, target } = toSolverInput(state);
  const steps = requiredSteps(current, target);

  // --- マップの印
  mapEl.querySelectorAll('.marker').forEach((m) => m.remove());
  for (const g of GROUPS) {
    const cur = state.current[g.id];
    const tgt = state.target[g.id];
    mapEl.append(
      h(
        'button.marker',
        {
          type: 'button',
          class: cur ? `marker--${cur.toLowerCase()}` : 'marker--empty',
          style: { left: `${g.map.x}%`, top: `${g.map.y}%` },
          'aria-label': `${g.name}（現在 ${cur ?? '未入力'}、目標 ${tgt === ANY ? 'どれでも' : tgt ?? '未入力'}）`,
          onclick: () => openPicker(g.id),
        },
        cur ? h('span.marker__now', null, cur) : h('img.marker__icon', { src: g.icon, alt: '', loading: 'lazy' }),
        tgt && tgt !== ANY && tgt !== cur ? h('span.marker__goal', { class: `tone-${tgt.toLowerCase()}` }, tgt) : null,
      ),
    );
  }

  // --- 一覧
  preserveFocus(listEl, () => {
    listEl.replaceChildren(
      ...GROUPS.map((g) =>
        h(
          'li.group',
          { dataset: { id: g.id } },
          h(
            'button.group__name',
            { type: 'button', onclick: () => openPicker(g.id), 'data-focus-key': `name:${g.id}` },
            h('img.group__icon', { src: g.icon, alt: '', loading: 'lazy', width: 32, height: 32 }),
            h('span.group__label', null, g.name),
            h('span.group__look', null, '画像で確認'),
          ),
          h(
            'div.group__fields',
            null,
            h('span.group__field', null, h('span.group__field-label', null, '現在'),
            segmented({
              value: state.current[g.id],
              options: CURRENT_OPTIONS,
              label: `${g.name}の現在`,
              onChange: (v) => setCurrent(g.id, v),
            })),
            h('span.group__field', null, h('span.group__field-label', null, '目標'),
            segmented({
              value: state.target[g.id],
              options: TARGET_OPTIONS,
              label: `${g.name}の目標`,
              onChange: (v) => setTarget(g.id, v),
            })),
          ),
          stepsBadge(steps[g.id], state.target[g.id] === ANY),
        ),
      ),
    );
  });

  // --- 入力状況
  const missingCurrent = GROUPS.filter((g) => !state.current[g.id]).length;
  const missingTarget = GROUPS.filter((g) => !state.target[g.id]).length;
  statusEl.textContent =
    missingCurrent || missingTarget
      ? `未入力: 現在 ${missingCurrent}か所、目標 ${missingTarget}か所`
      : '入力済み';
  statusEl.classList.toggle('is-complete', !missingCurrent && !missingTarget);
}
