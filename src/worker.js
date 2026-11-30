// 探索を UI スレッドから切り離して実行する。
import { solve } from './core/solver.js';

self.onmessage = (e) => {
  const { id, current, target, allowBoat } = e.data;
  const solo = solve(current, target, { allowBoat, allowHold: false });
  const hold = solve(current, target, { allowBoat, allowHold: true });
  self.postMessage({ id, solo, hold });
};
