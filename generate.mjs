// Offline builder. Seeded connected growth, sampled by logical deduction count.
import { puzzle, solve } from "./rules.js";
import { writeFileSync } from "node:fs";
let seed = 37089;
const rand = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
function pick(a) {
  return a[Math.floor(rand() * a.length)];
}
function generate(n) {
  let cols = [];
  while (cols.length < n) {
    const options = Array.from({ length: n }, (_, i) => i).filter(
      (c) => !cols.includes(c) && !(Math.abs(c - cols.at(-1)) < 2),
    );
    if (!options.length) cols = [];
    else cols.push(pick(options));
  }
  const cells = Array(n * n).fill(-1),
    palette = cols.slice();
  const region = cols.map(
    () => palette.splice(Math.floor(rand() * palette.length), 1)[0],
  );
  const pool = [];
  const small = n >= 6 ? pick(region) : -1;
  const tiny = n >= 7 ? pick(region) : -1;
  function fill(i, k) {
    cells[i] = k;
    if (k === small || k === tiny) return;
    for (const j of [
      i - n,
      i + n,
      ...(i % n ? [i - 1] : []),
      ...(i % n === n - 1 ? [] : [i + 1]),
    ])
      if (cells[j] === -1) pool.push([j, k]);
  }
  cols.forEach((c, r) => fill(n * r + c, region[r]));
  while (pool.length) {
    const [j, k] = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    if (cells[j] === -1) fill(j, k);
  }
  return cells.join("");
}
const sizes = [
  4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 7, 7, 7, 7, 7,
  7, 7, 7, 7,
];
const levels = [],
  daily = [],
  used = new Set();
for (const [idx, n] of [...sizes, ...Array(31).fill(8)].entries()) {
  const target =
    [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 2, 4, 0, 1, 0, 2, 1,
      2, 2, 3, 2, 6,
    ][idx] ?? 4 + (idx % 4);
  let best,
    score = Infinity;
  for (let a = 0; a < 12000; a++) {
    const code = generate(n);
    if (code.includes("-")) continue;
    const key = code.replace(/./g, (x) => code.indexOf(x) + ",");
    if (used.has(key)) continue;
    const p = puzzle(code),
      s = solve(p);
    if (!s) continue;
    if (idx >= 30 && s.trace.length - n < 3) continue;
    const counts = p.groups.slice(0, n).map((g) => g.length);
    let loss = Math.abs(s.trace.length - n - target) * 8;
    if (idx < 4 && !counts.includes(1)) continue;
    if (
      idx === 0 &&
      (s.found[0] !== 1 || counts.filter((c) => c === 1).length !== 1)
    )
      continue;
    loss += Math.max(0, Math.max(...counts) - n * 1.6);
    if (loss < score) {
      score = loss;
      best = { key, code };
    }
    if (
      (idx >= 30 && score < 24 && a > 120) ||
      score < 4 ||
      (a > 500 && score < 8)
    )
      break;
  }
  if (idx === 0) best.code = "0211011100313333"; // Hand-picked color balance for the first lesson
  used.add(best.key);
  (idx < 30 ? levels : daily).push(best.code);
  console.log(idx + 1, n, solve(puzzle(best.code)).trace.length - n);
}
writeFileSync(
  new URL("./levels.js", import.meta.url),
  "export const levels = " +
    JSON.stringify(levels, null, 2) +
    "\nexport const daily = " +
    JSON.stringify(daily, null, 2) +
    "\n",
);
