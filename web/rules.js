// A single digit per cell encodes the region. No hidden targets are stored.
export function puzzle(code) {
  const colors = Array.from(code, Number),
    n = Math.sqrt(colors.length);
  const row = (i) => Math.floor(i / n),
    col = (i) => i % n;
  const ids = colors.map((_, i) => i);
  const groups = [(i) => colors[i], row, col].flatMap((key) =>
    ids.slice(0, n).map((k) => ids.filter((i) => key(i) === k)),
  );
  const hits = ids.map(
    (i) =>
      new Set(
        ids.filter(
          (j) =>
            colors[i] === colors[j] ||
            row(i) === row(j) ||
            col(i) === col(j) ||
            (Math.abs(row(i) - row(j)) === 1 &&
              Math.abs(col(i) - col(j)) === 1),
        ),
      ),
  );
  return { colors, n, groups, hits, ids };
}

// Either a group has one possible spot, or every spot rules out a common neighbor.
export function step(p, found, excluded) {
  const live = (i) => !excluded.has(i) && found.every((j) => !p.hits[j].has(i));
  const cells = p.ids.filter(live);
  const groups = p.groups
    .map((g, k) => ({ k, spots: g.filter(live) }))
    .filter((g) => g.spots.length);
  for (const { k, spots } of groups)
    if (spots.length === 1) return { k, spots, take: spots[0] };
  for (const { k, spots } of groups.sort(
    (a, b) => a.spots.length - b.spots.length,
  )) {
    const drop = cells.filter(
      (i) => !spots.includes(i) && spots.every((j) => p.hits[j].has(i)),
    );
    if (drop.length) return { k, spots, drop };
  }
}

export function solve(p) {
  const found = [],
    excluded = new Set(),
    trace = [];
  while (found.length < p.n) {
    const s = step(p, found, excluded);
    if (!s) return null;
    trace.push(s);
    if (s.drop) s.drop.forEach((i) => excluded.add(i));
    else found.push(s.take);
  }
  return { found, trace };
}

// Labels and fills share the same palette so hints name the visible color.
const palette = [
  { name: "蜜桃色", fill: "#ffbcaa" },
  { name: "绿色", fill: "#a8dfca" },
  { name: "黄色", fill: "#ffe08a" },
  { name: "蓝色", fill: "#accdf8" },
  { name: "紫色", fill: "#d4baf3" },
  { name: "粉色", fill: "#fa9ac7" },
  { name: "浅绿色", fill: "#b5dd83" },
  { name: "橙色", fill: "#ffa361" },
];
const starterPink = { name: "粉色", fill: "#ffbcaa" };

export function cellColor(p, c) {
  if (c !== 0) return palette[c];
  if (p.n <= 5) return starterPink;
  // Use orange in place of peach until the eighth region needs its own color.
  return p.n < 8 ? palette[7] : palette[0];
}
export function colorName(p, c) {
  return cellColor(p, c).name;
}
function areaIds(p, i) {
  return [p.colors[i], p.n + Math.floor(i / p.n), 2 * p.n + (i % p.n)];
}
function areaName(p, k) {
  if (k < p.n) return colorName(p, k);
  return "第" + "一二三四五六七八"[k % p.n] + (k < 2 * p.n ? "行" : "列");
}

// Name the group and outline just the one unmarked cell when it is forced.
export function clue(p, found, marks, answer) {
  const row = (i) => Math.floor(i / p.n);
  const col = (i) => i % p.n;
  const wrong = marks.find((i) => answer.includes(i));
  if (wrong !== undefined) {
    return {
      focus: p.groups[p.n + row(wrong)],
      text: "虚线框里有个Z标错了。点一下标错的格子，擦掉Z。",
    };
  }
  const { k, spots, drop } = step(p, found, new Set(marks));
  if (!drop) {
    const cell = spots[0];
    // The solver may have found a color first, while a row or column
    // gives a simpler explanation using only Z marks the player can see.
    const areas = areaIds(p, cell);
    const visible = areas.find((key) =>
      p.groups[key].every((i) => i === cell || marks.includes(i)),
    );
    if (visible !== undefined) {
      const reason =
        p.groups[visible].length === 1 ? "只有这一格。" : "只剩这一格了。";
      return {
        focus: [cell],
        text: areaName(p, visible) + reason + "吨吨一定藏在这里！",
      };
    }

    // There is still a visible exclusion to make. Point to exactly the
    // animal that rules out the question mark, never the solver's group.
    const target = p.groups[k].find((i) => i !== cell && !marks.includes(i));
    const neighbor = found.find((i) => p.hits[i].has(target));
    const shared = areaIds(p, target).find((key) =>
      p.groups[key].includes(neighbor),
    );
    const reason =
      shared === undefined
        ? "问号格就在这只吨吨的斜对角。"
        : areaName(p, shared) + "已经有一只吨吨了。";
    return {
      focus: [neighbor],
      target,
      text: reason + "点一下问号格，标Z。",
    };
  }

  const pattern = linePattern(p, k, spots);
  if (pattern) {
    const { axis, color, fromLine, outside } = pattern;
    const target = drop.find((i) => outside.includes(i));
    if (target !== undefined)
      return {
        focus: spots,
        target,
        text: fromLine
          ? "这" +
            axis +
            "只剩" +
            color +
            "格子能藏吨吨。问号格也是" +
            color +
            "，可以标Z。"
          : color +
            "的吨吨一定在这" +
            axis +
            "。问号格也在这" +
            axis +
            "，可以标Z。",
      };
  }
  const near = drop.find((i) =>
    spots.every(
      (j) => Math.abs(row(i) - row(j)) <= 1 && Math.abs(col(i) - col(j)) <= 1,
    ),
  );
  if (near !== undefined)
    return {
      focus: spots,
      target: near,
      text: "虚线框里一定有一只吨吨。问号格挨着所有虚线框，可以标Z。",
    };
  return {
    focus: spots,
    target: drop[0],
    text: "虚线框里一定有一只吨吨。问号格里还能再藏一只吨吨吗？",
  };
}

// A line can force a color, and a color can force a line. Use the same
// reasoning for the free lessons and for hints on a partially solved board.
function linePattern(p, k, spots) {
  if (spots.length < 2) return;
  const { n, groups, colors } = p;
  const first = spots[0];
  const fromLine = k >= n;
  const other = fromLine
    ? colors[first]
    : spots.every((i) => i % n === first % n)
      ? 2 * n + (first % n)
      : n + Math.floor(first / n);
  if (!spots.every((i) => groups[other].includes(i))) return;
  const axis = (fromLine ? k : other) >= 2 * n ? "列" : "行";
  const color = colorName(p, colors[first]);
  return {
    fromLine,
    axis,
    color,
    outside: groups[other].filter((i) => !spots.includes(i)),
  };
}

// The first five exercises are visible at the start. In level 20 wait for
// a genuine pair to emerge, regardless of the player's solving order.
export function technique(p, level, found, marks) {
  const kind = {
    10: "row",
    13: "inColumn",
    15: "inRow",
    17: "column",
    19: "near",
    20: "near",
  }[level];
  if (!kind || (level === 20 ? !found.length : found.length)) return;
  const live = (i) => found.every((j) => !p.hits[j].has(i));
  const { n } = p;
  for (let k = 0; k < 3 * n; k++) {
    const group = p.groups[k];
    const focus = group.filter(live);
    if (focus.length < 2 || focus.some((i) => marks.includes(i))) continue;
    if (kind === "near") {
      if (k >= n || focus.length !== 2) continue;
      const targets = p.ids.filter(
        (i) =>
          live(i) &&
          !marks.includes(i) &&
          !focus.includes(i) &&
          focus.every(
            (j) =>
              Math.abs((i % n) - (j % n)) <= 1 &&
              Math.abs(Math.floor(i / n) - Math.floor(j / n)) <= 1,
          ),
      );
      if (targets.length)
        return {
          focus,
          targets,
          text: "两个虚线框里一定有一只吨吨。问号格挨着两个虚线框，都可以标Z。",
        };
      continue;
    }
    const shared = linePattern(p, k, focus);
    if (!shared) continue;
    const { axis, color, fromLine, outside } = shared;
    const actual = fromLine
      ? axis === "行"
        ? "row"
        : "column"
      : axis === "行"
        ? "inRow"
        : "inColumn";
    if (actual !== kind) continue;
    const targets = outside.filter((i) => !marks.includes(i));
    if (!targets.length) continue;
    const text = fromLine
      ? `这一${axis}都是${color}，${color}的吨吨一定在这一${axis}。其他${axis}的${color}格子都可以标Z。`
      : `${color}格子都在这${axis}，${color}的吨吨一定在这${axis}。这一${axis}里其他颜色的格子都可以标Z。`;
    return { focus, targets, text };
  }
}

// Teach with the visible board. Deriving each prompt again supports erasing marks,
// resuming a game, drawing a partial stroke and finding the pigs out of order.
export function firstLesson(p, found, marks) {
  const { n, groups, hits } = p;
  const yellow = groups[2][0];
  const empty = (i) => !marks.includes(i) && !found.includes(i);
  const single = (i, text) => ({ focus: [i], text, gesture: "once" });
  const double = (i, text) => ({
    focus: [i],
    gesture: marks.includes(i) ? null : "twice",
    text: marks.includes(i)
      ? "这格的Z标错了。连点两下这格，找到吨吨。"
      : text,
  });
  if (!found.includes(yellow))
    return double(yellow, "黄色只有一格，吨吨就藏在这里。连点两下黄色格子。");

  if (found.length === 1) {
    const row = groups[n].filter(empty);
    if (row.includes(0))
      return single(0, "这一行已经有一只吨吨了。点一下吨吨左边的格子，标Z。");
    if (row.length === 2)
      return {
        focus: row,
        text: "标Z表示你觉得这格没有吨吨。从左边的虚线框滑到右边，给两格标Z。",
      };
    if (row.length === 1)
      return single(row[0], "第一行还有一格没标Z。点一下虚线框里的格子，标Z。");

    const column = groups[n * 2 + yellow].filter(empty);
    if (column.length > 1 && column[1] - column[0] === n)
      return {
        focus: column,
        text: "这一列也只能有一只吨吨。沿虚线框向下滑，标Z。",
      };
    if (column.length)
      return single(
        column[0],
        "这一列已经有一只吨吨了。点一下虚线框里的格子，标Z。",
      );

    const second = groups[n + 1];
    const corners = second.filter((i) => empty(i) && hits[yellow].has(i));
    if (corners.length === 2)
      return {
        focus: corners,
        text: "吨吨不能斜着挨在一起。两个虚线框各点一下，标Z。",
      };
    if (corners.length)
      return single(corners[0], "这格也在吨吨的斜对角。点一下这格，标Z。");
    return double(
      second.find((i) => !hits[yellow].has(i)),
      "第二行只剩这一格，吨吨就在这里。连点两下，找到下一只吨吨。",
    );
  }

  // Pick the group that needs the fewest additional marks. Do not treat
  // the player's own Z marks as proof that a location is impossible.
  const choices = groups
    .flatMap((group, k) => {
      const free = group.filter((i) => found.every((j) => !hits[j].has(i)));
      if (free.length !== 1) return [];
      return [
        {
          k,
          take: free[0],
          blocked: group.filter((i) => empty(i) && i !== free[0]),
        },
      ];
    })
    .sort((a, b) => a.blocked.length - b.blocked.length);
  const best = choices[0];
  if (!best) return;
  const { k, take, blocked } = best;
  if (!blocked.length) {
    return double(
      take,
      areaName(p, k) +
        "只剩这一格，吨吨就在这里。连点两下，找到" +
        (found.length === n - 1 ? "最后" : "下") +
        "一只吨吨。",
    );
  }
  const i = blocked[0];
  const j = found.find((j) => hits[j].has(i));
  const rule =
    Math.floor(i / n) === Math.floor(j / n)
      ? "这一行已经有一只吨吨了。"
      : i % n === j % n
        ? "这一列已经有一只吨吨了。"
        : p.colors[i] === p.colors[j]
          ? "这种颜色已经有一只吨吨了。"
          : "这格就在吨吨的斜对角。";
  return single(i, rule + "点一下虚线框里的格子，标Z。");
}

export function limits(level, n, daily = false) {
  if (!daily && level <= 10) return { time: 0, lives: 0, hints: 3 };
  const time = daily
    ? 90
    : level % 10 === 0
      ? 90
      : 40 + (n - 6) * 10 + ((level - 1) % 10 >= 6 ? 5 : 0);
  return { time, lives: n <= 6 ? 3 : n <= 8 ? 4 : 5, hints: 1 };
}
