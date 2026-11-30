// アプリの状態。変更はすべて set() を通し、自動で localStorage に保存して購読者に通知する。

import { GROUP_IDS, PATTERNS } from './data/groups.js';

const STORAGE_KEY = 'tsurumi-planner/v2';
export const ANY = 'any'; // 目標「どれでもよい」

/**
 * @typedef {Object} AppState
 * @property {Record<string,'A'|'B'|'C'|undefined>} current
 * @property {Record<string,'A'|'B'|'C'|'any'|undefined>} target
 * @property {boolean} allowBoat
 * @property {'solo'|'hold'} mode
 * @property {Record<string, number[]>} done プランの署名 → 完了した日のインデックス
 */

/** @returns {AppState} */
function initial() {
  return { current: {}, target: {}, allowBoat: false, mode: 'solo', done: {} };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial();
    return { ...initial(), ...JSON.parse(raw) };
  } catch {
    return initial();
  }
}

/** @type {AppState} */
let state = load();
const listeners = new Set();

export const getState = () => state;

/** @param {(s:AppState)=>Partial<AppState>|AppState} updater */
export function set(updater) {
  state = { ...state, ...updater(state) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* プライベートモードなどでは保存しない */
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function isInputComplete(s = state) {
  return GROUP_IDS.every((id) => s.current[id] && s.target[id]);
}

/** solver に渡す形（any → null）に変換 */
export function toSolverInput(s = state) {
  const target = {};
  GROUP_IDS.forEach((id) => (target[id] = s.target[id] === ANY ? null : s.target[id]));
  return { current: { ...s.current }, target };
}

// ---- 共有リンク --------------------------------------------------------------
// ?c=現在10文字&i=目標10文字(- は「どれでもよい」)&m=周期ホールド&b=ボート
// 旧版 v1.x のリンク（c, i, m, b）もそのまま読める。

export function toShareUrl(s = state) {
  const url = new URL(location.href);
  url.search = new URLSearchParams({
    c: GROUP_IDS.map((id) => s.current[id] ?? 'A').join(''),
    i: GROUP_IDS.map((id) => (s.target[id] === ANY ? '-' : s.target[id] ?? '-')).join(''),
    m: s.mode === 'hold' ? '1' : '0',
    b: s.allowBoat ? '1' : '0',
  }).toString();
  url.hash = '';
  return url.toString();
}

/** URL に配置があれば状態へ取り込み、URL からは消す。取り込んだら true。 */
export function importFromUrl() {
  const params = new URLSearchParams(location.search);
  const c = params.get('c');
  const i = params.get('i');
  if (!c || !i || c.length !== GROUP_IDS.length || i.length !== GROUP_IDS.length) return false;
  const ok = [...c].every((ch) => PATTERNS.includes(ch)) && [...i].every((ch) => ch === '-' || PATTERNS.includes(ch));
  history.replaceState(null, '', location.pathname);
  if (!ok) return false;
  set(() => ({
    current: Object.fromEntries(GROUP_IDS.map((id, k) => [id, c[k]])),
    target: Object.fromEntries(GROUP_IDS.map((id, k) => [id, i[k] === '-' ? ANY : i[k]])),
    mode: params.get('m') === '1' ? 'hold' : 'solo',
    allowBoat: params.get('b') === '1',
  }));
  return true;
}
