// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS } from '../src/data/actions.js';
import { GROUP_IDS, PATTERNS } from '../src/data/groups.js';
import {
  solve, simulate, encodeConfig, decodeState, buildMoves, groupsToMask, requiredSteps,
} from '../src/core/solver.js';

// 乱数は固定シードで再現可能に
function rng(seed) {
  let x = seed >>> 0;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const randomConfig = (r) => Object.fromEntries(GROUP_IDS.map((id) => [id, PATTERNS[Math.floor(r() * 3)]]));

// ---- 旧版 (v1.4.1) の探索をそのまま移植した参照実装。日数の一致確認に使う ----
function legacyPatterns(allowBoat) {
  const actions = ACTIONS.filter((a) => allowBoat || a.type !== 'boat');
  const map = new Map([['[]', new Set()]]);
  for (let i = 1; i < 1 << actions.length; i++) {
    const set = new Set();
    for (let j = 0; j < actions.length; j++) if ((i >> j) & 1) actions[j].groups.forEach((g) => set.add(g));
    const key = JSON.stringify([...set].sort());
    if (!map.has(key)) map.set(key, set);
  }
  return [...map.values()];
}
function legacyDays(start, goal, isMulti, patterns) {
  const idx = { A: 0, B: 1, C: 2 };
  const toArr = (c) => GROUP_IDS.map((k) => idx[c[k]]);
  const key = (a) => a.join('');
  const goalArr = toArr(goal);
  const startArr = toArr(start);
  if (key(startArr) === key(goalArr)) return 0;
  const apply = (arr, groups) => {
    const n = [...arr];
    for (const g of groups) { const i = GROUP_IDS.indexOf(g); n[i] = (n[i] + 1) % 3; }
    return n;
  };
  const effects = [];
  for (const s of patterns) effects.push(s);
  if (isMulti) for (const h of patterns) for (const s of patterns) {
    const e = [...s].filter((x) => !h.has(x));
    if (e.length) effects.push(e);
  }
  let frontier = [startArr];
  const seen = new Set([key(startArr)]);
  for (let d = 1; d <= 8; d++) {
    const next = [];
    for (const a of frontier) for (const e of effects) {
      const n = apply(a, e);
      const k = key(n);
      if (seen.has(k)) continue;
      if (k === key(goalArr)) return d;
      seen.add(k);
      next.push(n);
    }
    frontier = next;
  }
  return null;
}

test('状態の符号化と復号が往復する', () => {
  const r = rng(1);
  for (let i = 0; i < 50; i++) {
    const c = randomConfig(r);
    assert.deepEqual(decodeState(encodeConfig(c)), c);
  }
});

test('同じ配置なら0日', () => {
  const c = randomConfig(rng(2));
  const plan = solve(c, c, { allowBoat: false, allowHold: false });
  assert.equal(plan.days.length, 0);
});

test('プランを実行すると目標に一致する（ソロ/ホールド × ボート有無）', () => {
  const r = rng(3);
  for (const allowBoat of [false, true]) for (const allowHold of [false, true]) {
    for (let i = 0; i < 40; i++) {
      const cur = randomConfig(r);
      const tgt = randomConfig(r);
      const plan = solve(cur, tgt, { allowBoat, allowHold });
      assert.ok(plan, 'プランが見つかる');
      const snaps = simulate(cur, plan.days);
      assert.deepEqual(snaps.at(-1), tgt);
    }
  }
});

test('各日の行動が、そのマスクを正しく作っている', () => {
  const byId = new Map(ACTIONS.map((a) => [a.id, a]));
  const unionMask = (ids) => ids.reduce((m, id) => m | groupsToMask(byId.get(id).groups), 0);
  for (const allowBoat of [false, true]) {
    for (const mv of buildMoves({ allowBoat, allowHold: true })) {
      const host = unionMask(mv.host);
      if (mv.hold) assert.equal(host & ~unionMask(mv.hold), mv.mask);
      else assert.equal(host, mv.mask);
      if (!allowBoat) {
        for (const id of [...mv.host, ...(mv.hold ?? [])]) assert.notEqual(byId.get(id).type, 'boat');
      }
    }
  }
});

test('「どれでもよい」のグループは無視される', () => {
  const r = rng(4);
  for (let i = 0; i < 30; i++) {
    const cur = randomConfig(r);
    const tgt = randomConfig(r);
    const free = GROUP_IDS.filter(() => r() < 0.4);
    const partial = { ...tgt };
    free.forEach((id) => (partial[id] = null));
    const opts = { allowBoat: true, allowHold: false };
    const full = solve(cur, tgt, opts);
    const loose = solve(cur, partial, opts);
    assert.ok(loose.days.length <= full.days.length);
    const end = simulate(cur, loose.days).at(-1);
    GROUP_IDS.forEach((id) => partial[id] && assert.equal(end[id], partial[id]));
  }
});

test('requiredSteps は A→C を2回と数える', () => {
  const cur = Object.fromEntries(GROUP_IDS.map((id) => [id, 'A']));
  const tgt = { ...cur, A: 'C', B: 'B', C: null };
  const s = requiredSteps(cur, tgt);
  assert.equal(s.A, 2);
  assert.equal(s.B, 1);
  assert.equal(s.C, null);
  assert.equal(s.D, 0);
});

test('旧版 v1.4.1 と同じ最短日数になる', () => {
  const r = rng(5);
  for (const allowBoat of [false, true]) {
    const patterns = legacyPatterns(allowBoat);
    for (const allowHold of [false, true]) {
      for (let i = 0; i < (allowHold ? 8 : 25); i++) {
        const cur = randomConfig(r);
        const tgt = randomConfig(r);
        const legacy = legacyDays(cur, tgt, allowHold, patterns);
        const plan = solve(cur, tgt, { allowBoat, allowHold });
        if (legacy === null) assert.ok(plan.days.length > 8);
        else assert.equal(plan.days.length, legacy, `boat=${allowBoat} hold=${allowHold}`);
      }
    }
  }
});
