// 鶴観調整の最短プラン探索。DOM に依存しない純粋なロジック。
//
// モデル
// - 10グループそれぞれが A→B→C→A の3状態を持つ。全体は 3^10 = 59,049 状態。
// - 1日にできるのは「いくつかのロード行動」。その日ロードしたグループの周期が1つ進む。
//   同じグループを1日に何度ロードしても進むのは1つだけなので、1日の効果は
//   「進めるグループの集合（10bitのマスク）」で表せる。
// - 周期ホールド（マルチ）の日は、2Pが先にロードした集合 H は進まず、
//   1Pがロードした集合 S のうち S \ H だけが進む。
// - 各日の効果は足し算なので、日の順番を入れ替えても結果は同じ（可換）。
//
// 探索
// - 1日で作れるマスクごとに「最も手間の少ない行動の組み合わせ」を前計算する。
// - 状態空間を日数の層ごとに幅優先探索し、日数が最短の中で手間（effort）が最小のプランを選ぶ。
//   最短日数の経路上の状態は、必ずその状態自身の最短日数の層にあるため、層ごとの最小化で厳密解になる。

import { ACTIONS, EFFORT, HOLD_DAY_EFFORT } from '../data/actions.js';
import { GROUP_IDS } from '../data/groups.js';

const N_GROUPS = GROUP_IDS.length;
const N_MASKS = 1 << N_GROUPS;
const POW3 = Array.from({ length: N_GROUPS }, (_, i) => 3 ** i);
export const N_STATES = 3 ** N_GROUPS;
const PATTERN_INDEX = { A: 0, B: 1, C: 2 };
const PATTERN_LETTER = ['A', 'B', 'C'];

/** グループ集合 → マスク */
export function groupsToMask(groups) {
  let m = 0;
  for (const g of groups) m |= 1 << GROUP_IDS.indexOf(g);
  return m;
}

/** マスク → グループID配列（GROUP_IDS順） */
export function maskToGroups(mask) {
  return GROUP_IDS.filter((_, i) => mask & (1 << i));
}

/** 配置オブジェクト {A:'B', ...} → 状態番号 */
export function encodeConfig(config) {
  let s = 0;
  GROUP_IDS.forEach((id, i) => {
    s += PATTERN_INDEX[config[id]] * POW3[i];
  });
  return s;
}

/** 状態番号 → 配置オブジェクト */
export function decodeState(state) {
  const config = {};
  GROUP_IDS.forEach((id, i) => {
    config[id] = PATTERN_LETTER[Math.floor(state / POW3[i]) % 3];
  });
  return config;
}

/** 配置にマスク分の前進を適用 */
export function advanceConfig(config, mask) {
  const next = { ...config };
  GROUP_IDS.forEach((id, i) => {
    if (mask & (1 << i)) next[id] = PATTERN_LETTER[(PATTERN_INDEX[config[id]] + 1) % 3];
  });
  return next;
}

/** 現在→目標で、各グループを何回進める必要があるか（0〜2）。目標が null のグループは null。 */
export function requiredSteps(current, target) {
  const out = {};
  for (const id of GROUP_IDS) {
    if (!current[id] || !target[id]) out[id] = null;
    else out[id] = (PATTERN_INDEX[target[id]] - PATTERN_INDEX[current[id]] + 3) % 3;
  }
  return out;
}

// ---------------------------------------------------------------------------
// 1日で作れる効果（マスク）の前計算

/**
 * ソロで1日に作れる各マスクについて、最小手間の行動の組み合わせを求める。
 * 和集合がちょうどそのマスクになる行動集合の中で、手間の合計が最小のもの。
 * @returns {{effort:Float64Array, actions:Array<number[]|null>}}
 */
export function buildSoloTable({ allowBoat }) {
  const usable = ACTIONS.filter((a) => allowBoat || a.type !== 'boat');
  const effort = new Float64Array(N_MASKS).fill(Infinity);
  /** @type {Array<number[]|null>} */
  const actions = new Array(N_MASKS).fill(null);
  effort[0] = 0;
  actions[0] = [];
  for (const a of usable) {
    const am = groupsToMask(a.groups);
    const cost = EFFORT[a.type];
    const snapshot = [];
    for (let m = 0; m < N_MASKS; m++) if (actions[m]) snapshot.push(m);
    for (const m of snapshot) {
      const to = m | am;
      const c = effort[m] + cost;
      const better =
        c < effort[to] || (c === effort[to] && actions[m].length + 1 < actions[to].length);
      if (better) {
        effort[to] = c;
        actions[to] = [...actions[m], a.id];
      }
    }
  }
  return { effort, actions };
}

/**
 * 1日分の「手」の一覧を作る。
 * @param {{allowBoat:boolean, allowHold:boolean}} options
 * @returns {Array<{mask:number, effort:number, host:number[], hold:number[]|null}>}
 *   host: 1P（ソロなら本人）が行う行動ID、hold: 2Pが行う行動ID（ソロの日は null）
 */
export function buildMoves({ allowBoat, allowHold }) {
  const solo = buildSoloTable({ allowBoat });
  const best = new Map();
  const reachable = [];
  for (let m = 1; m < N_MASKS; m++) {
    if (!solo.actions[m]) continue;
    reachable.push(m);
    best.set(m, { mask: m, effort: solo.effort[m], host: solo.actions[m], hold: null });
  }
  if (allowHold) {
    for (const s of reachable) {
      for (const h of reachable) {
        if ((s & h) === 0) continue; // 重ならないホールドは意味がない
        const e = s & ~h;
        if (e === 0) continue;
        const effort = solo.effort[s] + solo.effort[h] + HOLD_DAY_EFFORT;
        const cur = best.get(e);
        if (!cur || effort < cur.effort) {
          best.set(e, { mask: e, effort, host: solo.actions[s], hold: solo.actions[h], hostMask: s, holdMask: h });
        }
      }
    }
  }
  return [...best.values()];
}

// ---------------------------------------------------------------------------
// 探索

/**
 * 最短日数・最小手間のプランを求める。
 * @param {Record<string,'A'|'B'|'C'>} current 現在の配置（全グループ必須）
 * @param {Record<string,'A'|'B'|'C'|null>} target 目標の配置（null は「どれでもよい」）
 * @param {{allowBoat:boolean, allowHold:boolean}} options
 * @returns {{days:Array<{mask:number,effort:number,host:number[],hold:number[]|null}>, effort:number, final:Record<string,string>} | null}
 *   到達できない場合は null
 */
export function solve(current, target, options) {
  const moves = buildMoves(options);
  const M = moves.length;
  const moveMask = new Int32Array(M);
  const moveAdd = new Int32Array(M);
  const moveEffort = new Float64Array(M);
  // P[m] = マスク m に含まれるグループの 3^i の和
  const P = new Int32Array(N_MASKS);
  for (let m = 1; m < N_MASKS; m++) {
    const low = m & -m;
    P[m] = P[m ^ low] + POW3[31 - Math.clz32(low)];
  }
  moves.forEach((mv, i) => {
    moveMask[i] = mv.mask;
    moveAdd[i] = P[mv.mask];
    moveEffort[i] = mv.effort;
  });

  // 各状態で「値が C(=2) のグループ」のマスク。+1 で A に戻るぶんの繰り下げに使う。
  const twoMask = new Int32Array(N_STATES);
  for (let s = 0; s < N_STATES; s++) {
    let m = 0;
    let x = s;
    for (let i = 0; i < N_GROUPS; i++) {
      if (x % 3 === 2) m |= 1 << i;
      x = Math.floor(x / 3);
    }
    twoMask[s] = m;
  }

  // ゴール判定: 目標が指定されたグループだけ一致すればよい
  const fixedIdx = [];
  GROUP_IDS.forEach((id, i) => {
    if (target[id]) fixedIdx.push([i, PATTERN_INDEX[target[id]]]);
  });
  const isGoal = (s) => fixedIdx.every(([i, p]) => Math.floor(s / POW3[i]) % 3 === p);

  const start = encodeConfig(current);
  const day = new Int8Array(N_STATES).fill(-1);
  const cost = new Float64Array(N_STATES);
  const parent = new Int32Array(N_STATES).fill(-1);
  const via = new Int32Array(N_STATES).fill(-1);
  day[start] = 0;

  let goal = isGoal(start) ? start : -1;
  let frontier = [start];
  let d = 0;
  while (goal < 0 && frontier.length > 0) {
    const next = [];
    for (const s of frontier) {
      const two = twoMask[s];
      const base = cost[s];
      for (let k = 0; k < M; k++) {
        const t = s + moveAdd[k] - 3 * P[moveMask[k] & two];
        const c = base + moveEffort[k];
        if (day[t] === -1) {
          day[t] = d + 1;
          cost[t] = c;
          parent[t] = s;
          via[t] = k;
          next.push(t);
        } else if (day[t] === d + 1 && c < cost[t]) {
          cost[t] = c;
          parent[t] = s;
          via[t] = k;
        }
      }
    }
    d++;
    frontier = next;
    let bestCost = Infinity;
    for (const t of next) {
      if (cost[t] < bestCost && isGoal(t)) {
        bestCost = cost[t];
        goal = t;
      }
    }
  }
  if (goal < 0) return null;

  const days = [];
  for (let s = goal; s !== start; s = parent[s]) days.push(moves[via[s]]);
  days.reverse();
  return { days: orderDays(days), effort: cost[goal], final: decodeState(goal) };
}

/**
 * 日の順番は自由なので、実行しやすい順に並べる:
 * ソロの日 → 周期ホールドの日、同じ種類の中では手間の少ない順。
 */
function orderDays(days) {
  return [...days].sort((a, b) => (a.hold ? 1 : 0) - (b.hold ? 1 : 0) || a.effort - b.effort);
}

/** プランを順に適用したときの各日の配置（0番目が開始時） */
export function simulate(current, days) {
  const snaps = [current];
  for (const dday of days) snaps.push(advanceConfig(snaps[snaps.length - 1], dday.mask));
  return snaps;
}
