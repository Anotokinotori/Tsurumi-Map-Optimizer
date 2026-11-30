// 調整スケジュールの表示: ソロ / 周期ホールドの切り替え、日ごとのカード、進捗、配置の推移。

import { ACTIONS, TYPE_LABEL } from '../data/actions.js';
import { GROUPS, GROUP_IDS } from '../data/groups.js';
import { maskToGroups, simulate, groupsToMask, advanceConfig } from '../core/solver.js';
import { set, toShareUrl, ANY } from '../store.js';
import { h, toast, copyText, preserveFocus } from './dom.js';

const ACTION_BY_ID = new Map(ACTIONS.map((a) => [a.id, a]));
const NAME = Object.fromEntries(GROUPS.map((g) => [g.id, g.name]));

/** プランごとの進捗を区別するための署名 */
export function planSignature(state, plan) {
  const cfg = (c) => GROUP_IDS.map((id) => c[id] ?? '-').join('');
  const tgt = GROUP_IDS.map((id) => (state.target[id] === ANY ? '-' : state.target[id])).join('');
  return [state.mode, state.allowBoat ? 'b' : '', cfg(state.current), tgt, plan.days.map((d) => d.mask).join('.')].join('|');
}

function actionNames(ids) {
  return ids.map((id) => ACTION_BY_ID.get(id).name).join(' ＋ ');
}

/**
 * @param {import('../store.js').AppState} state
 * @param {{status:'incomplete'|'computing'|'ready', solo?:any, hold?:any, missing?:{current:number,target:number}}} result
 * @param {{ bodyEl: HTMLElement, tabsEl: HTMLElement, openFirstMissing: ()=>void }} refs
 */
export function renderPlan(state, result, { bodyEl, tabsEl, openFirstMissing }) {
  // --- タブ
  for (const tab of tabsEl.querySelectorAll('[data-mode]')) {
    const mode = tab.dataset.mode;
    const plan = result[mode];
    tab.setAttribute('aria-selected', String(state.mode === mode));
    tab.querySelector('[data-days]').textContent =
      result.status !== 'ready' ? '' : plan ? `${plan.days.length}日` : '届かない';
  }
  tabsEl.classList.toggle('is-idle', result.status !== 'ready');

  if (result.status === 'incomplete') {
    const { current, target } = result.missing;
    bodyEl.replaceChildren(
      h(
        'div.empty',
        null,
        h('p.empty__lead', null, '配置をすべて選ぶと、ここにスケジュールが出ます。'),
        h('p', null, `あと 現在 ${current}か所、目標 ${target}か所です。決めていないグループは目標を「どれでも」にできます。`),
        h('button.button', { type: 'button', onclick: openFirstMissing }, '未入力のグループを選ぶ'),
      ),
    );
    return;
  }
  if (result.status === 'computing') {
    bodyEl.replaceChildren(h('p.empty.empty--quiet', null, '計算しています'));
    return;
  }

  const plan = result[state.mode];
  if (!plan) {
    bodyEl.replaceChildren(
      h(
        'div.empty',
        null,
        h('p.empty__lead', null, 'この条件では目標の配置に届きません。'),
        h('p', null, state.allowBoat ? '目標の一部を「どれでも」にすると届く場合があります。' : '「ボートも使う」をオンにすると届く場合があります。'),
      ),
    );
    return;
  }
  if (plan.days.length === 0) {
    bodyEl.replaceChildren(h('div.empty', null, h('p.empty__lead', null, 'すでに目標の配置です。調整は必要ありません。')));
    return;
  }

  const sig = planSignature(state, plan);
  const done = new Set(state.done[sig] ?? []);
  const snaps = simulate(state.current, plan.days);
  const other = result[state.mode === 'solo' ? 'hold' : 'solo'];

  const toggleDone = (i) =>
    set((s) => {
      const cur = new Set(s.done[sig] ?? []);
      cur.has(i) ? cur.delete(i) : cur.add(i);
      return { done: { ...s.done, [sig]: [...cur].sort((a, b) => a - b) } };
    });

  const applyDone = () => {
    if (!done.size) return;
    const next = plan.days.reduce((c, d, i) => (done.has(i) ? advanceConfig(c, d.mask) : c), state.current);
    set((s) => {
      const rest = { ...s.done };
      delete rest[sig];
      return { current: next, done: rest };
    });
    toast(`完了した${done.size}日分を現在の配置に反映しました`);
  };

  const share = async () => {
    toast((await copyText(toShareUrl(state))) ? '共有リンクをコピーしました' : 'コピーできませんでした');
  };

  // 再描画しても、開いていた「手順を見る」「配置の推移」は開いたままにする
  const openKeys = new Set([...bodyEl.querySelectorAll('details[open][data-key]')].map((d) => d.dataset.key));
  preserveFocus(bodyEl, () => {
    bodyEl.replaceChildren(
      ...[comparisonNote(state.mode, plan, other)].filter(Boolean),
      h('div.progress', null,
        h('div.progress__bar', { role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': plan.days.length, 'aria-valuenow': done.size, 'aria-label': '完了した日数' },
          h('span', { style: { width: `${(done.size / plan.days.length) * 100}%` } })),
        h('span.progress__text', null, `${done.size} / ${plan.days.length}日 完了`),
      ),
      h('p.plan__hint', null, 'ゲーム内の1日に、カード1枚分を実行します。どのカードから実行しても、最終的な配置は同じです。'),
      h('ol.days', null, plan.days.map((day, i) => dayCard(day, i, snaps[i], snaps[i + 1], done.has(i), () => toggleDone(i), state.mode))),
      h('div.plan__actions', null,
        h('button.button', { type: 'button', onclick: applyDone, disabled: done.size === 0, 'data-focus-key': 'apply',
          title: 'ゲーム内で実行した日の分だけ現在の配置を進め、残りのスケジュールを計算し直します' }, '完了した日を現在の配置に反映'),
        h('button.button.button--ghost', { type: 'button', onclick: share, 'data-focus-key': 'share' }, '共有リンクをコピー'),
      ),
      timeline(snaps, done),
    );
  });
  bodyEl.querySelectorAll('details[data-key]').forEach((d) => {
    if (openKeys.has(d.dataset.key)) d.open = true;
  });
}

function comparisonNote(mode, plan, other) {
  if (!other) return null;
  const diff = other.days.length - plan.days.length;
  if (mode === 'solo' && diff < 0) {
    return h('p.plan__compare', null, `周期ホールドを使うと ${plan.days.length + diff}日 に縮められます。`);
  }
  if (mode === 'hold' && diff === 0) {
    return h('p.plan__compare', null, 'この配置ではソロでも同じ日数です。ホールドを使わない日はソロで進められます。');
  }
  return null;
}

/** 1日分のカード */
function dayCard(day, i, before, after, isDone, onToggle, mode) {
  const advanced = maskToGroups(day.mask);
  const isHold = !!day.hold;
  const guide = h('div.guide');
  return h(
    'li.day',
    { class: isDone ? 'is-done' : null },
    h('label.day__check', null,
      h('input', { type: 'checkbox', checked: isDone, onchange: onToggle, 'data-focus-key': `day:${i}` }),
      h('span.visually-hidden', null, `${i + 1}日目を完了にする`),
    ),
    h('div.day__main', null,
      h('div.day__head', null,
        h('span.day__num', null, `${i + 1}日目`),
        isHold ? h('span.badge', null, '周期ホールド') : mode === 'hold' ? h('span.badge.badge--solo', null, '1人でできる日') : null,
      ),
      isHold
        ? h('dl.day__who', null,
            h('dt', null, '2P'), h('dd', null, actionNames(day.hold)),
            h('dt', null, '1P'), h('dd', null, actionNames(day.host)))
        : h('p.day__actions', null, actionNames(day.host)),
      h('ul.day__effect', { 'aria-label': 'この日に進むグループ' },
        advanced.map((id) =>
          h('li', null, NAME[id], ' ',
            h('span.shift', null,
              h('span', { class: `tone-${before[id].toLowerCase()}` }, before[id]), '→',
              h('span', { class: `tone-${after[id].toLowerCase()}` }, after[id])))),
      ),
      h('details.day__guide', { 'data-key': `guide:${i}:${day.mask}`, ontoggle: (e) => e.target.open && !guide.childElementCount && fillGuide(guide, day) },
        h('summary', null, '手順を見る'),
        guide,
      ),
    ),
  );
}

function fillGuide(el, day) {
  const mask = day.mask;
  const caution = h('p.guide__caution', null,
    '歩きとボートは、意図しないグループをロードしないようルートを確認してから動いてください。放浪者などの飛行できるキャラクターは使わないでください。');
  if (!day.hold) {
    el.replaceChildren(caution, actionList(day.host, mask));
    return;
  }
  const holdMask = day.hold.reduce((m, id) => m | groupsToMask(ACTION_BY_ID.get(id).groups), 0);
  el.replaceChildren(
    caution,
    h('ol.guide__steps', null,
      h('li', null,
        h('strong', null, '準備'),
        h('p', null, '1P（ホスト）は鶴観以外の場所で 2P を世界に招き入れ、層岩巨淵・地下鉱区などテイワット以外のマップへ移動して待ちます。')),
      h('li', null,
        h('strong', null, '2P がロードする'),
        h('p', null, 'ここでロードしたグループは、この日は進まなくなります。終わったらすぐ 1P の世界から退出してください。'),
        actionList(day.hold, holdMask)),
      h('li', null,
        h('strong', null, '1P がロードする'),
        h('p', null, '2P の退出後、1P がソロで次の行動を行います。'),
        actionList(day.host, mask)),
    ),
  );
}

function actionList(ids, effectiveMask) {
  return h('ul.guide__actions', null,
    ids.map((id) => {
      const a = ACTION_BY_ID.get(id);
      const loaded = a.groups.filter((g) => effectiveMask & groupsToMask([g]));
      return h('li.guide__action', null,
        h('div.guide__action-head', null,
          h('strong', null, a.name),
          h('span.type', { class: `type--${a.type}` }, TYPE_LABEL[a.type])),
        h('p.guide__loads', null, `ロードされる: ${a.groups.map((g) => NAME[g]).join('、')}`,
          loaded.length < a.groups.length && loaded.length ? `（このうち進むのは ${loaded.map((g) => NAME[g]).join('、')}）` : ''),
        a.note ? a.note.split('\n').map((line) => h('p', null, line)) : null,
        a.images.map((src) => h('img.guide__img', { src, alt: `${a.name}のルート`, loading: 'lazy' })),
        a.video ? h('a.guide__video', { href: a.video, target: '_blank', rel: 'noopener' }, '移動ルートの動画を見る（YouTube）') : null,
      );
    }),
  );
}

function timeline(snaps, done) {
  return h('details.timeline', { 'data-key': 'timeline' },
    h('summary', null, '配置の推移を見る'),
    h('div.timeline__scroll', null,
      h('table', null,
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, ''), GROUPS.map((g) => h('th', { scope: 'col' }, g.name)))),
        h('tbody', null,
          snaps.map((snap, row) =>
            h('tr', { class: row > 0 && done.has(row - 1) ? 'is-done' : null },
              h('th', { scope: 'row' }, row === 0 ? '開始' : `${row}日目後`),
              GROUP_IDS.map((id) => {
                const changed = row > 0 && snaps[row - 1][id] !== snap[id];
                return h('td', { class: `tone-${snap[id].toLowerCase()}${changed ? ' is-changed' : ''}` }, snap[id]);
              })),
          )),
      ),
    ),
  );
}
