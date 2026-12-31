import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  puzzle,
  solve,
  limits,
  clue,
  colorName,
  cellColor,
  firstLesson,
  technique,
} from "./rules.js";
import { levels, daily } from "./levels.js";

// Independent row-by-row enumeration, without using the game's conflict table.
function enumerate(code, n, row = 0, cols = [], seen = []) {
  if (row === n) return [cols.map((c, r) => c + r * n)];
  const answers = [];
  for (let c = 0; c < n; c++) {
    const color = code[row * n + c];
    if (
      cols.includes(c) ||
      seen.includes(color) ||
      Math.abs(c - cols.at(-1)) <= 1
    )
      continue;
    answers.push(
      ...enumerate(code, n, row + 1, [...cols, c], [...seen, color]),
    );
  }
  return answers;
}
test("each nap puzzle has connected regions and one deducible solution", () => {
  assert.equal(levels.length, 30);
  assert.equal(daily.length, 31);
  const all = [...levels, ...daily];
  assert.equal(new Set(all).size, all.length);
  for (const code of all) {
    const p = puzzle(code),
      { n } = p;
    for (const group of p.groups.slice(0, n)) {
      assert.ok(group.length);
      const visited = new Set([group[0]]);
      for (const i of visited)
        for (const j of group) {
          if (
            Math.abs(i - j) === n ||
            (Math.abs(i - j) === 1 && Math.floor(i / n) === Math.floor(j / n))
          )
            visited.add(j);
        }
      assert.equal(visited.size, group.length);
    }
    const solved = solve(p);
    assert.deepEqual(enumerate(code, n), [
      [...solved.found].sort((a, b) => a - b),
    ]);
    for (let i = 0; i < n; i++) {
      const hint = clue(p, solved.found.slice(0, i), [], solved.found);
      assert.ok(hint.focus.length && hint.text);
    }
    assert.match(clue(p, [], [solved.found[0]], solved.found).text, /Z标错了/);
  }
});
test("ten guided puzzles use only singles, followed by timed chapters and checkpoints", () => {
  for (const code of levels.slice(0, 10)) {
    const p = puzzle(code);
    assert.ok(p.n <= 6);
    assert.equal(solve(p).trace.length, p.n);
  }
  for (const i of [20, 30]) {
    const p = puzzle(levels[i - 1]);
    assert.ok(solve(p).trace.length >= p.n + 4);
    assert.equal(limits(i, p.n).time, 90);
  }
  assert.deepEqual(limits(10, 6), { time: 0, lives: 0, hints: 3 });
  assert.deepEqual(limits(11, 6), { time: 40, lives: 3, hints: 1 });
  assert.deepEqual(limits(0, 8, true), { time: 90, lives: 4, hints: 1 });
});

test("clues lead to legal deductions and explain mistaken Z marks", () => {
  let deductions = 0;
  for (const code of [...levels, ...daily]) {
    const p = puzzle(code),
      result = solve(p),
      found = [],
      marks = [];
    const misplaced = clue(p, [], [result.found[0]], result.found);
    assert.ok(misplaced.focus.includes(result.found[0]));
    assert.match(misplaced.text, /Z标错了/);
    for (const s of result.trace) {
      const hint = clue(p, found, marks, result.found);
      assert.doesNotMatch(hint.text, /候选|冲突|睡眠标记|试放/);
      // Every question mark must indicate a legal exclusion, even when
      // only part of a more complicated deduction is explained.
      assert.equal(hint.target !== undefined, hint.text.includes("问号"));
      if (hint.target !== undefined) {
        assert.ok(!result.found.includes(hint.target));
        assert.ok(!marks.includes(hint.target));
        if (!s.drop) assert.ok(found.some((j) => p.hits[j].has(hint.target)));
      }
      const lines = hint.text.match(/[^。？！]+[。？！]?/gu);
      assert.equal(lines.length, 2);
      assert.ok(lines.every((line) => line.length <= 19));
      if (s.drop) {
        deductions++;
        assert.ok(s.drop.includes(hint.target));
        assert.ok(!result.found.includes(hint.target));
        assert.ok(hint.focus.every((i) => p.hits[hint.target].has(i)));
        assert.match(hint.text, /问号/);
        marks.push(...s.drop);
      } else {
        if (hint.target !== undefined) {
          assert.equal(hint.focus.length, 1);
          const [witness] = hint.focus;
          assert.ok(found.includes(witness));
          assert.ok(p.hits[witness].has(hint.target));
          assert.ok(p.groups[s.k].includes(hint.target));
        } else assert.deepEqual(hint.focus, [s.take]);
        found.push(s.take);
      }
    }
  }
  assert.ok(deductions > 0);
});

test("first lesson follows the player's own marks, including partial strokes and corrections", () => {
  const p = puzzle(levels[0]);
  const found = [1];
  const marks = [];
  const next = () => firstLesson(p, found, marks);
  assert.equal(next().gesture, "once");
  assert.deepEqual(next().focus, [0]);
  marks.push(0);
  assert.deepEqual(next().focus, [2, 3]);
  marks.push(2);
  assert.deepEqual(next().focus, [3]);
  marks.push(3);
  assert.deepEqual(next().focus, [5, 9, 13]);
  marks.push(9);
  assert.deepEqual(next().focus, [5]);
  marks.push(5, 13);
  assert.deepEqual(next().focus, [4, 6]);
  marks.push(4, 6);
  assert.deepEqual(next().focus, [7]);
  assert.equal(next().gesture, "twice");
  marks.push(7);
  assert.match(next().text, /标错/);
  marks.pop();
  found.push(7);
  assert.deepEqual(next().focus, [8]);
});

test("first lesson remains actionable after finding capybaras out of order", () => {
  const p = puzzle(levels[0]);
  const answers = solve(p).found;
  for (let mask = 0; mask < 15; mask++) {
    const found = answers.filter((i, j) => mask & (1 << j));
    const marks = [];
    for (let t = 0; t < 16 && found.length < 4; t++) {
      const hint = firstLesson(p, found, marks);
      assert.ok(hint && hint.focus.length);
      for (const i of hint.focus) {
        assert.ok(!found.includes(i) && !marks.includes(i));
        if (hint.gesture === "twice") {
          assert.ok(answers.includes(i));
          found.push(i);
        } else {
          assert.ok(found.some((j) => p.hits[j].has(i)));
          marks.push(i);
        }
      }
    }
    assert.equal(found.length, 4);
  }
});

test("line and adjacency lessons only mark proven exclusions in chapter two", () => {
  const lessons = new Set();
  for (let level = 1; level <= 30; level++) {
    const p = puzzle(levels[level - 1]),
      answers = solve(p).found;
    for (let mask = 0; mask < 2 ** p.n; mask++) {
      const found = answers.filter((i, j) => mask & (1 << j));
      const tip = technique(p, level, found, []);
      if (!tip) continue;
      lessons.add(level);
      assert.equal(tip.focus.filter((i) => answers.includes(i)).length, 1);
      assert.ok(tip.targets.length);
      for (const i of tip.targets) {
        assert.ok(!answers.includes(i));
        assert.ok(tip.focus.every((j) => p.hits[j].has(i)));
      }
      const remaining = technique(p, level, found, [tip.targets[0]]);
      if (remaining) assert.ok(!remaining.targets.includes(tip.targets[0]));
    }
  }
  assert.deepEqual([...lessons], [10, 13, 15, 17, 19, 20]);
  const p = puzzle(levels[16]);
  const column = technique(p, 17, [], []);
  assert.ok(column.focus.every((i) => i % p.n === 0));
  assert.deepEqual(
    column.targets,
    p.groups[p.colors[0]].filter((i) => i % p.n !== 0),
  );
});

test("level 2 explains why only the left pink cell can hide Dundun", () => {
  const p = puzzle(levels[1]),
    answer = solve(p).found;
  const marks = [...p.hits[11]].filter((i) => i !== 11);
  assert.deepEqual(clue(p, [11], marks, answer), {
    focus: [2],
    text: "粉色只剩这一格了。吨吨一定藏在这里！",
  });
  assert.match(clue(p, [11], [...marks, 2], answer).text, /标错/);
  assert.doesNotMatch(clue(p, [11], [], answer).text, /只剩这一格/);
});

test("every last-cell hint names its color or line and outlines only the remaining cell", () => {
  const types = new Set();
  for (const code of [...levels, ...daily]) {
    const p = puzzle(code),
      answer = solve(p).found;
    const found = [],
      marked = new Set();
    for (const step of solve(p).trace) {
      if (step.drop) {
        step.drop.forEach((i) => marked.add(i));
        continue;
      }
      const hint = clue(p, found, [...marked], answer);
      assert.deepEqual(hint.focus, [step.take]);
      const kind = step.k < p.n ? "色" : step.k < 2 * p.n ? "行" : "列";
      types.add(kind);
      assert.ok(hint.text.includes(kind));
      assert.match(hint.text, /只(有这一格|剩这一格了)。吨吨一定藏在这里！/);
      found.push(step.take);
      p.hits[step.take].forEach((i) => {
        if (i !== step.take) marked.add(i);
      });
    }
  }
  assert.equal(types.size, 3);
});

test("level 6 uses the only empty cell in row 2 instead of outlining all pink cells", () => {
  const p = puzzle(levels[5]),
    found = [3, 14, 17, 20];
  const marks = [
    0, 2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 15, 16, 18, 19, 21, 22, 23, 24,
  ];
  const answer = solve(p).found;
  assert.deepEqual(clue(p, found, marks, answer), {
    focus: [6],
    text: "第二行只剩这一格了。吨吨一定藏在这里！",
  });
  // Remove one of the row's marks: the only visible next step is to rule out
  // an empty cell using the animal already in its row.
  assert.deepEqual(
    clue(
      p,
      found,
      marks.filter((i) => i !== 5),
      answer,
    ),
    {
      focus: [3],
      target: 1,
      text: "第一行已经有一只吨吨了。点一下问号格，标Z。",
    },
  );
});

test("each basic hint names the precise area proved by its outline and question mark", () => {
  const kinds = new Set();
  for (const code of [...levels, ...daily]) {
    const p = puzzle(code),
      n = p.n,
      answer = solve(p).found;
    for (let mask = 1; mask < 2 ** n - 1; mask++) {
      const found = answer.filter((i, j) => mask & (1 << j));
      const ruled = p.ids.filter(
        (i) => !found.includes(i) && found.some((j) => p.hits[j].has(i)),
      );
      for (const marks of [[], ruled.filter((i) => i % 3 !== 0), ruled]) {
        const { focus, target, text } = clue(p, found, marks, answer);
        if (target !== undefined && !found.includes(focus[0])) continue;
        assert.equal(focus.length, 1);
        const [i] = focus;
        const j = target ?? i;
        const num = "一二三四五六七八";
        const keys = [p.colors[j], n + Math.floor(j / n), 2 * n + (j % n)];
        const labels = [
          colorName(p, p.colors[j]),
          "第" + num[Math.floor(j / n)] + "行",
          "第" + num[j % n] + "列",
        ];
        const kind = labels.findIndex((label) => text.startsWith(label));
        if (target === undefined) {
          assert.ok(
            answer.includes(i) && !marks.includes(i) && !found.includes(i),
          );
          assert.ok(kind >= 0, text);
          assert.deepEqual(
            p.groups[keys[kind]].filter((x) => !marks.includes(x)),
            [i],
          );
        } else {
          assert.ok(
            found.includes(i) && !marks.includes(j) && !answer.includes(j),
          );
          if (kind === -1) {
            assert.match(text, /斜对角/);
            assert.equal(Math.abs((i % n) - (j % n)), 1);
            assert.equal(Math.abs(Math.floor(i / n) - Math.floor(j / n)), 1);
          } else assert.ok(p.groups[keys[kind]].includes(i), text);
          kinds.add(kind);
        }
      }
    }
  }
  assert.equal(kinds.size, 4);
});

test("level 8 singleton colors match the hint and stay distinct on every board", () => {
  const board = puzzle(levels[7]);
  assert.equal(colorName(board, board.colors[22]), "橙色");
  assert.equal(colorName(board, board.colors[30]), "粉色");
  const tip = clue(board, [], [], solve(board).found);
  assert.deepEqual(tip.focus, [22]);
  assert.match(tip.text, /^橙色/);
  for (const code of [...levels, ...daily]) {
    const p = puzzle(code);
    const colors = Array.from({ length: p.n }, (_, c) => cellColor(p, c));
    assert.equal(new Set(colors.map((c) => c.fill)).size, p.n);
    assert.equal(new Set(colors.map((c) => c.name)).size, p.n);
  }
});

test("single-color lines explain where that color's Dundun must be", () => {
  for (const [level, axis, color] of [[10, "行", "绿色"], [17, "列", "黄色"]]) {
    const p = puzzle(levels[level - 1]);
    const tip = technique(p, level, [], []);
    assert.equal(tip.text, `这一${axis}都是${color}，${color}的吨吨一定在这一${axis}。其他${axis}的${color}格子都可以标Z。`);
    const onLine = (i) => axis === "行" ? i < p.n : i % p.n === 0;
    assert.deepEqual(tip.focus, p.ids.filter(onLine));
    assert.ok(tip.focus.every((i) => colorName(p, p.colors[i]) === color));
    assert.deepEqual(tip.targets, p.ids.filter((i) => !onLine(i) && colorName(p, p.colors[i]) === color));
  }
});

test("player copy uses 吨吨, 标Z and 擦掉Z consistently", () => {
  for (const file of ["game.js", "rules.js", "draw.js", "index.html"]) {
    const source = readFileSync(new URL("./" + file, import.meta.url), "utf8");
    const lines = source.split("\n").filter((line) => /[\p{Script=Han}]/u.test(line));
    for (const line of lines) {
      assert.doesNotMatch(line, /水豚(?!去哪了)|排除|标记|标上|标 Z|擦掉 Z|取消Z|去掉Z|一颗心|单击|双击/, file + ": " + line);
    }
  }
  for (const level of [10, 13, 15, 17, 19]) {
    const tip = technique(puzzle(levels[level - 1]), level, [], []);
    assert.match(tip.text, /吨吨.*标Z。$/);
  }
});
