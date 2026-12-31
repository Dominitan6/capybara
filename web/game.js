import { levels, daily } from "./levels.js";
import {
  puzzle,
  solve,
  clue,
  limits,
  cellColor,
  firstLesson,
  technique,
} from "./rules.js";
import { icon, pig, startledDundun } from "./draw.js";

const $ = (s) => document.querySelector(s),
  page = $("#page"),
  modal = $("#modal");
const rule = "每行、每列、每种颜色各有一只吨吨。<br>吨吨不能挨着，斜着也不行。";
const scenes = ["room.webp", "picnic.webp", "beach.webp"];
const chapters = ["不想起床", "春日野餐", "海风吹吹"];
const day = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
function pad(n) {
  return String(n).padStart(2, "0");
}
const stamp = (t) => pad(Math.floor(t / 60)) + ":" + pad(t % 60);
const chapter = (l) => Math.floor((l - 1) / 10);
const key = "dundun.nap.v1";
let data = {
  wins: {},
  days: {},
  seen: {},
  sound: true,
  auto: false,
  homeStyle: "Beach",
};
try {
  Object.assign(data, JSON.parse(localStorage.getItem(key)));
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    toast("无法保存进度。关闭页面后，进度会丢失。");
  }
}
function next() {
  return levels.findIndex((c, i) => !data.wins[i + 1]) + 1 || 30;
}
let game,
  p,
  solution,
  noticeTimer,
  drag,
  lastTap,
  focus = [],
  hintTargets = [],
  pendingCoach,
  screen,
  preview,
  month,
  report;
let audio;
function sound(kind) {
  if (!data.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const chirp = (a, b, d, t = 0, v = 0.08) => {
    let osc = audio.createOscillator(),
      gain = audio.createGain(),
      at = audio.currentTime + t;
    osc.frequency.setValueAtTime(a, at);
    osc.frequency.exponentialRampToValueAtTime(b, at + d);
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(v, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, at + d);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + d);
  };
  if (kind === "found") {
    chirp(490, 1140, 0.15);
    chirp(870, 550, 0.18, 0.1);
  } else if (kind === "wrong") chirp(280, 100, 0.23);
  else if (kind === "win")
    for (let i = 0; i < 6; i++) chirp(490 + i * 61, 1200, 0.18, i * 0.062);
  else chirp(650, 350, 0.07, 0, 0.05);
}
function toast(msg) {
  clearTimeout(noticeTimer);
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  noticeTimer = setTimeout(() => (el.hidden = true), 1900);
}
function go(name, c = 0) {
  modal.close();
  screen = name;
  page.className = name + " scene" + c;
  $("#toast").hidden = true;
  page.scrollTop = 0;
}
const act = (id, label, cls = "") =>
  `<button data-do="${id}" class="${cls}">${label}</button>`;
const round = (id, label, key = id) =>
  `<button class="round" data-do="${id}" aria-label="${label}">${icon(key)}</button>`;
const header = (title, back = "home", right = "") =>
  `<header>${round(back, "返回", "back")}<h2>${title}</h2>${right || "<i></i>"}</header>`;
function show(title, html, close = "close") {
  modal.innerHTML = `${close ? round(close, "关闭", "close") : ""}<h2>${title}</h2>${html}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
// Both posters use a 1086 × 1448 artboard. Only the strip behind the logo
// needs a clean sky. The letters, rays and three stars come from the bedroom.
function coverArt(scene, id) {
  const base = `<img draggable="false" src="${scenes[scene]}" alt="水豚去哪了 · ${chapters[scene]}">`;
  if (scene !== 2) return base;
  return (
    base +
    `<svg class="home-title" aria-hidden="true" viewBox="0 0 1086 1448" preserveAspectRatio="none">
    <defs>
      <linearGradient id="${id}-fade" x2="0" y2="1">
        <stop offset=".14" stop-color="white" stop-opacity="0"/>
        <stop offset=".23" stop-color="white"/>
        <stop offset=".87" stop-color="white"/>
        <stop offset=".99" stop-color="white" stop-opacity="0"/>
      </linearGradient>
      <mask id="${id}-patch"><rect width="1086" height="540" fill="url(#${id}-fade)"/></mask>
      <clipPath id="${id}-logo">
        <path clip-rule="evenodd" d="M83 344 Q74 324 79 298 Q85 277 106 272 Q131 260 159 270 C150 206 229 203 227 270 Q257 233 285 268 Q294 206 370 235 Q385 220 444 220 Q480 219 488 257 Q502 242 528 241 C533 201 589 200 603 241 Q643 240 648 270 Q670 246 701 256 Q715 235 758 235 Q779 235 789 245 Q820 219 865 243 Q887 218 947 215 C1042 210 1083 294 996 358 C1008 404 984 452 932 454 Q875 455 866 416 Q855 421 846 421 Q833 477 784 440 Q754 462 733 438 Q691 454 679 413 L668 413 Q644 466 599 433 C550 453 501 455 483 424 L466 423 C452 469 399 465 378 433 Q355 463 322 442 Q294 455 268 432 Q244 434 232 423 C212 466 154 470 133 433 C73 450 47 393 83 344Z
          M880 324 Q889 330 904 330 Q908 340 911 355 Q890 352 878 366 Q882 348 880 324Z"/>
        <path d="M596 186 Q596 175 614 168 Q626 136 651 163 Q682 165 665 193 Q668 222 639 215 Q611 232 609 203 Q595 197 596 186Z
          M38 270 Q41 265 49 261 Q49 237 70 249 Q92 245 87 268 Q98 288 73 292 Q56 306 48 287 Q33 283 38 270Z
          M981 416 Q983 400 1002 403 Q1024 376 1037 405 Q1068 418 1046 439 Q1045 467 1012 453 Q981 463 986 431 Q979 423 981 416Z"/>
        <path d="M63 220 Q70 207 104 229 Q117 245 99 247 Q60 241 63 220Z
          M90 198 Q89 179 104 180 Q116 182 125 215 Q128 238 111 229 Q100 222 90 198Z
          M712 213 Q718 178 733 189 Q746 195 720 224 Q708 224 712 213Z
          M723 225 Q733 209 748 206 Q761 214 746 224 Q725 237 723 225Z
          M1023 377 Q1034 353 1045 355 Q1057 360 1034 384 Q1019 388 1023 377Z
          M1035 385 Q1059 359 1068 374 Q1071 385 1047 392 Q1033 396 1035 385Z"/>
      </clipPath>
    </defs>
    <image href="title-sky.webp" width="1086" height="540" mask="url(#${id}-patch)"/>
    <image href="${scenes[0]}" width="1086" height="1448" clip-path="url(#${id}-logo)"/>
  </svg>`
  );
}

function home(test = null) {
  game = null;
  preview = test;
  const l = data.run?.l || next(),
    c =
      preview ??
      (data.homeStyle === "C" ? chapter(l) : data.homeStyle === "A" ? 0 : 2);
  go("home", c);
  page.innerHTML = `<div class="cover">${coverArt(c, "main")}<span class="glint">✦</span><span class="glint">✦</span></div>
  <header>${round("settings", "设置")}</header>
  <div class="actions">
  ${act("start", icon("play") + (data.run ? "继续游戏" : data.wins[30] ? "重玩本关" : l === 1 ? "开始游戏" : "继续游戏") + `<small>第 ${l} 关</small>`, "main")}
  <div class="pair">${act("daily", icon("calendar") + "每日挑战" + (!data.days[day()] ? "<b></b>" : ""), "soft")}${act("map", icon("map") + "旅行地图", "soft")}</div>
  <div class="location"><i></i>${icon("star")}${preview === null ? "第 " + pad(chapter(l) + 1) + " 站 · " + chapters[chapter(l)] : "预览 · " + chapters[c]}${icon("star")}<i></i></div>
  </div>
  ${test === null ? "" : `<div class="preview">${round("prevScene", "上一站", "back")}${act("chooseC", "随关卡变化", "soft")}${round("nextScene", "下一站", "next")}</div>`}`;
}
const backgrounds = {
  Beach: { name: "固定海边", scene: 2 },
  A: { name: "固定卧室", scene: 0 },
  C: { name: "随关卡变化", scene: 1 },
};
function themes() {
  show(
    "首页背景",
    `<p>选一张喜欢的插画，或每过 10 关换一次背景。</p>
    <div class="choices">${Object.entries(backgrounds)
      .map(([key, { name, scene }]) => {
        const current = key === data.homeStyle;
        return act(
          "choose" + key,
          `<span class="cover-choice">${coverArt(scene, "choice")}</span><strong>${name}</strong><small>${current ? "正在使用" : "选择"}</small>`,
          current ? "chosen" : "",
        );
      })
      .join("")}</div>
    ${act("preview", "预览三个背景", "soft")}<p>预览时，点左右箭头切换背景。</p>`,
  );
}
function settings() {
  show(
    "设置",
    `<div class="options">${["sound", "auto"].map((id, i) => act(id, (i ? "第 4 关起自动标Z" : "游戏音效") + `<span class="switch ${data[id] ? "on" : ""}" role="switch" aria-checked="${data[id]}"></span>`)).join("")}</div>
  <p>第 1 关自己标Z，第 2、3 关自动标Z。第 4 关起，你可以在这里开启或关闭自动标Z。</p>
  ${act("themes", "首页背景 · " + backgrounds[data.homeStyle].name, "soft")}${act("guide", "玩法说明", "soft")}
  `,
  );
}
function guide() {
  const inGame = screen === "playfield";
  const back = inGame ? "resume" : "settings";
  show(
    "怎么玩？",
    `<div class="how">
    <h3>找到所有吨吨</h3>
    <p>${rule}</p>
    <div class="example">
      <div class="mini" aria-label="中间有一只吨吨，周围八格都可以标Z">${Array.from({ length: 9 }, (_, i) => (i === 4 ? pig("peek") : "<b>Z</b>")).join("")}</div>
      <p>中间有一只吨吨，所以周围 8 格都可以标Z，包括斜对角的 4 格。</p>
    </div>
    <h3>怎么操作？</h3>
    <p>觉得吨吨藏在这里？在这一格<b>连点两下</b>。即使已经标Z，也能连点两下找到吨吨。</p>
    <p>觉得这格没有吨吨？<b>点一下</b>标Z，再点一下擦掉Z。标错Z不算失误。</p>
    <p>从<b>空格</b>开始滑动，连续标Z。<br>从<b>有Z的格子</b>开始滑动，连续擦掉Z。</p>
    <h3>先看哪里？</h3>
    <p>如果某种颜色只有一格，吨吨就藏在那一格。</p>
    <p>找到吨吨后，同一行、同一列、同种颜色的其他格子，以及斜对角相邻的格子，都可以标Z。</p>
    <p>比如，一行有 4 格。如果确定其中 3 格都没有吨吨，吨吨就藏在剩下的那一格。</p>
    <h3>第 10～20 关的小技巧</h3>
    <p><b>这一列都是黄色。</b>每列都要有一只吨吨，所以黄色的吨吨一定在这一列。其他列的黄色格子都可以标Z。</p>
    <p><b>黄色格子都在这一列。</b>黄色的吨吨一定在这一列。每列只能有一只吨吨，所以这一列里其他颜色的格子都可以标Z。横着看一行也一样。</p>
    <p><b>只有两格能藏吨吨。</b>如果另一个格子同时挨着这两格，无论吨吨藏在哪一格，这个格子都可以标Z。</p>
    <h3>怎样才算完美通关？</h3>
    <p>连点两下却没找到吨吨，算一次失误。零失误就能完美通关。使用提示不影响完美通关。</p>
    <p><b>前 10 关</b>不限时，不限失误次数，每关有 3 次提示。</p>
    <p><b>第 11 关起</b>每关都限时，有 1 次提示。每次失误扣一颗爱心。时间到或爱心用完，就要重玩本关。</p>
    </div>${act(back, inGame ? "继续游戏" : "返回设置", "soft")}`,
    back,
  );
}
function travel(c = chapter(data.run?.l || next())) {
  go("travel", c);
  const title = "第 " + pad(c + 1) + " 站 · " + chapters[c];
  const nodes = Array.from({ length: 10 }, (_, k) => ({
    x: 50 - 31 * Math.cos((k * Math.PI) / 3),
    y: 14 + k * 17,
    l: c * 10 + k + 1,
  }));
  page.innerHTML =
    header("旅行地图") +
    `<div class="landscape" style="background-image:url(${scenes[c]})"></div>
  <div class="routehead">${round("prevMap", "上一站", "back")}<strong>${title}</strong>${round("nextMap", "下一站", "next")}</div>
  <div id="route"><svg viewBox="0 0 100 182" preserveAspectRatio="none"><polyline points="${nodes.map((pt) => pt.x + "," + pt.y).join(" ")}" stroke="#fffbdf" fill="none" stroke-width="5" stroke-linejoin="round"/><polyline points="${nodes.map((pt) => pt.x + "," + pt.y).join(" ")}" stroke="#d6a469" fill="none" stroke-width="1.1" stroke-dasharray="1.3 2"/></svg>
  ${nodes.map(({ x, y, l }) => `<button class="node ${data.wins[l] ? "done" : l === next() ? "here" : "locked"}" style="left:${x}%;top:${y / 1.82}%" data-do="level-${l}" aria-label="第 ${l} 关">${l > next() ? icon("lock") : l === next() || data.wins[l] ? pig("sleep") : ""}${l}${data.wins[l]?.perfect ? icon("star") : ""}</button>`).join("")}
  <span class="flower">✿</span><span class="flower">✿</span><span class="flower">✿</span>
  </div><footer>已通过 ${Object.keys(data.wins).length} / 30 关　·　完美通关 ${Object.values(data.wins).filter((r) => r.perfect).length} 关</footer>`;
  $("[data-do=prevMap]").disabled = !c;
  $("[data-do=nextMap]").disabled = c === 2;
  page.dataset.c = c;
}
function calendar(date = new Date()) {
  game = null;
  const current = data.days[day()]?.run;
  if (current && Date.now() - current.start >= current.time * 1000) {
    data.days[day()] = { failed: true };
    save();
  }
  month = new Date(date.getFullYear(), date.getMonth(), 1);
  go("daily");
  const m = month.getMonth(),
    y = month.getFullYear(),
    today = day(),
    record = data.days[today];
  let days =
    Array.from("日一二三四五六", (d) => "<b>" + d + "</b>").join("") +
    "<i></i>".repeat(month.getDay());
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const k = day(new Date(y, m, d)),
      r = data.days[k];
    days += `<button class="date ${today === k ? "today" : ""}" data-do="date-${k}" ${r?.won ? "" : "disabled"}>${r?.won ? pig(r.perfect ? "nightcap" : "peek") + "<small>" + d + "</small>" : d}${r && !r.won ? "<i></i>" : ""}</button>`;
  }
  page.dataset.day = today;
  page.innerHTML =
    header("每日挑战") +
    `<div class="paper"><div class="routehead">${round("prevMonth", "上个月", "back")}<strong>${y} 年 ${m + 1} 月</strong>${round("nextMonth", "下个月", "next")}</div><div class="dates">${days}</div>
  <aside>${pig("peek")}通关 ${pig("nightcap")}完美通关</aside></div>
  <h3>每日挑战 · 找到 8 只吨吨</h3><p>限时 90 秒，有 4 颗爱心和 1 次提示。<br>每天只能玩一次，离开游戏也会倒计时。</p>
  ${act(record?.won ? "report" : "challenge", record ? (record.won ? "查看成绩卡" : record.failed ? "明天再来挑战" : "继续挑战") : "开始挑战", "main")}`;
  $("[data-do=nextMonth]").disabled =
    month >= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  if (record?.failed) $("[data-do=challenge]").disabled = true;
}

function dailyCode(k) {
  const id = Math.floor(Date.parse(k + "T00:00:00Z") / 86400000);
  const src = daily[id % daily.length],
    turn = Math.floor(id / daily.length);
  return Array.from(src, (_, i) => {
    const j = turn % 2 ? 63 - i : i;
    return (
      (+src[turn % 4 >= 2 ? (j % 8) * 8 + Math.floor(j / 8) : j] + turn) % 8
    );
  }).join("");
}
let since;
function elapsed() {
  return game.date
    ? Date.now() - game.start
    : game.ms + (since ? performance.now() - since : 0);
}
function persist() {
  if (!game || game.end) return;
  if (game.date) data.days[game.date] = { run: game };
  else {
    if (since) {
      game.ms = elapsed();
      since = performance.now();
    }
    data.run = game;
  }
  save();
}
function start(l, date = null, reset = false) {
  const run = date ? data.days[date]?.run : data.run;
  if (date && data.days[date] && !run) return calendar();
  if (!date && run && run.l !== l && !reset) {
    return show(
      "要换关吗？",
      `<p>第 ${run.l} 关还没完成。换关后，第 ${run.l} 关就要从头开始。</p>${act("switch-" + l, "开始第 " + l + " 关", "main")}${act("close", "继续选关", "soft")}`,
    );
  }
  p = puzzle(date ? dailyCode(date) : levels[l - 1]);
  solution = solve(p).found;
  game =
    !reset && run
      ? run
      : {
          l,
          date,
          start: Date.now(),
          ms: 0,
          errors: 0,
          found: [],
          marks: [],
          markSteps: 0,
          ...limits(l, p.n, !!date),
        };
  // Older saves stored each board snapshot. Tutorials only need a count.
  game.markSteps ??= game.history?.length ?? 0;
  delete game.history;
  since = performance.now();
  focus = [];
  hintTargets = [];
  lastTap = drag = null;
  go("playfield", date ? 2 : chapter(l));
  const guided = !date && l <= 20;
  const cells = p.colors
    .map((c, i) => {
      const color = cellColor(p, c);
      let style = "--color:" + color.fill + ";";
      if (i >= p.n && p.colors[i - p.n] !== c)
        style += "border-top:2.5px solid var(--line);";
      if (i % p.n && p.colors[i - 1] !== c)
        style += "border-left:2.5px solid var(--line);";
      return `<button class="cell" data-i="${i}" style="${style}" aria-label="第 ${Math.floor(i / p.n) + 1} 行第 ${(i % p.n) + 1} 列，${color.name}"></button>`;
    })
    .join("");
  page.innerHTML =
    header(
      date ? "每日挑战" : (l % 10 === 0 ? "挑战关 · " : "") + "第 " + l + " 关",
      "pause",
    ) +
    `
    <div class="guidance">
      <div class="stats">
        <div id="life"></div>
        <div class="counter"><div id="mascot">${pig()}</div><b id="count"></b></div>
        <div id="time">${icon("clock")}<b>不限时</b></div>
      </div>
      <div class="coach-slot"><div id="coach" class="speech" role="status" aria-atomic="true"></div><strong class="speech rule">${rule}</strong></div>
    </div>
    <div id="board" style="--n:${p.n}">${cells}</div>
    <div class="tools">
      <button data-do="pause" class="soft" aria-label="${date ? "挑战菜单，倒计时继续" : "暂停"}">${icon("pause")}${date ? "菜单" : "暂停"}</button>
      ${act("hint", icon("hint") + "提示 <b></b>", "soft")}
    </div>`;
  const board = $("#board");
  board.onpointerdown = begin;
  board.onlostpointercapture = (event) => {
    if (event.target === board && !board.hasPointerCapture(event.pointerId))
      settleStroke(event);
  };
  board.onkeydown = (e) => {
    const i = Number(e.target.dataset.i);
    if (!e.repeat && [" ", "Enter"].includes(e.key)) {
      e.preventDefault();
      settleStroke();
      flush();
      if (e.key === "Enter") check(i);
      else mark([i], !game.marks.includes(i));
    }
  };
  if (
    l === 1 &&
    !date &&
    !game.rulesRead &&
    !game.found.length &&
    !game.marks.length &&
    !game.hintOpen
  ) {
    since = null;
    modal.innerHTML = `<button type="button" data-do="readRules" class="intro-card">
      <strong id="intro-title">${icon("star")}找到 ${p.n} 只吨吨${icon("star")}</strong>
      <span class="intro-rule">${rule}</span>
      <span class="intro-tap">点一下弹窗，开始游戏</span>
    </button>`;
    modal.setAttribute("aria-labelledby", "intro-title");
    modal.showModal();
  } else if (game.hintOpen) showHint();
  else if (guided) tutorial();
  paint();
  persist();
  tick();
}
// A move can clear a hint and select a new lesson in the same turn.
// Commit only its final text, including for the live region.
function coach(msg = "") {
  pendingCoach = msg;
}
function paintCoach() {
  if (pendingCoach === undefined) return;
  let msg = pendingCoach;
  pendingCoach = undefined;
  const bubble = $("#coach");
  if (!msg) {
    if (bubble.hasChildNodes()) bubble.replaceChildren();
    return;
  }

  // Keep each instruction on its own line instead of breaking words in half.
  const parts = msg.match(/[^。？！]+[。？！]?/gu) || [msg];
  // Size the bubble by line length, independent of the wording.
  const wide = parts.some((part) => part.length > 19);
  if (parts.length === 2) msg = parts.join("\n");
  if (bubble.textContent === msg) return;
  const line = document.createElement("div");
  const action =
    msg.match(
      /连点两下|各点一下|点一下|向下滑|从左边的虚线框滑到右边|从有Z的格子开始滑动|点「提示」|标Z|擦掉Z|倒计时/,
    ) ||
    msg.match(
      /只剩这一格|只有这一格|虚线框|斜着|问号格|标错了|只有一格|提示|扣一颗爱心/,
    );
  if (action) {
    const word = document.createElement("strong");
    word.textContent = action[0];
    line.append(
      msg.slice(0, action.index),
      word,
      msg.slice(action.index + action[0].length),
    );
  } else line.textContent = msg;
  if (msg.length > 18) line.className = "long-tip";
  if (wide) line.classList.add("wide-tip");
  bubble.replaceChildren(line);
}
function learn(id) {
  if (!game.time) data.seen[id] = "done";
}
function paint() {
  paintCoach();
  const { found, marks, lives, errors, hints } = game;
  $("#count").textContent = found.length + " / " + p.n;
  $("#life").innerHTML = lives
    ? Array.from(
        { length: lives },
        (_, i) =>
          `<span class="${i < lives - errors ? "" : "gone"}">${icon("heart")}</span>`,
      ).join("")
    : icon("heart") + " ∞";
  $("[data-do=hint]").disabled = hints === 0;
  $("[data-do=hint] b").textContent = hints;
  for (const [i, el] of Array.from($("#board").children).entries()) {
    const on = found.includes(i);
    const marked =
      drag?.moved && drag.cells.includes(i) ? drag.add : marks.includes(i);
    const state = on ? "found" : marked ? "marked" : "empty";
    if (state !== el.dataset.state) {
      el.dataset.state = state;
      const pillow = on && (i + game.l) % 6 === 0;
      el.classList.toggle("pillow", pillow);
      el.classList.toggle("tumble", on && !pillow && (i + game.l) % 13 === 0);
      el.innerHTML = on
        ? pig("peek", pillow)
        : marked
          ? "<span>Z<sup>z</sup></span>"
          : "";
      el.setAttribute(
        "aria-description",
        on ? "已找到吨吨" : marked ? "已标Z" : "空格",
      );
    }
    el.classList.toggle("focus", focus.includes(i));
    el.classList.toggle("hint-target", !marked && hintTargets.includes(i));
    if (hintTargets.includes(i))
      el.setAttribute("aria-description", "提示中的问号格");
    else if (state === "empty")
      el.setAttribute(
        "aria-description",
        focus.includes(i) ? "虚线框里的格子" : "空格",
      );
    if (on || !focus.includes(i)) el.classList.remove("first-tap", "tap-once");
  }
}
function clearTip() {
  delete game.hintOpen;
  focus = [];
  hintTargets = [];
  coach();
}
function showHint() {
  game.hintOpen = true;
  $(".first-tap")?.classList.remove("first-tap", "tap-once");
  suggestNext();
}
function suggestNext() {
  const info = clue(p, game.found, game.marks, solution);
  focus = info.focus;
  hintTargets = info.target === undefined ? [] : [info.target];
  coach(info.text);
}
function tutorial(id = "") {
  const { l, found, marks, markSteps, hints } = game;
  if (game.date || found.length === p.n) return;
  if (l >= 10 && l <= 20) {
    const tip = technique(p, l, found, marks);
    if (tip) {
      focus = tip.focus;
      hintTargets = tip.targets;
      return coach(tip.text);
    }
  }
  // Finishing the level 10 exercise should not trigger a beginner reminder.
  if (game.time || (l === 10 && id && id !== "find")) return;
  const last = found.at(-1);
  const row = (i) => Math.floor(i / p.n);
  const col = (i) => i % p.n;
  const marked = (i) => marks.includes(i);
  const known = data.seen[id] === "done";
  if (id) learn(id);
  if (l === 1) {
    $(".first-tap")?.classList.remove("first-tap", "tap-once");
    const next = firstLesson(p, found, marks);
    if (!next) return;
    focus = next.focus;
    if (next.gesture) {
      const cell = $("#board").children[focus[0]];
      cell.classList.add("first-tap");
      cell.classList.toggle("tap-once", next.gesture === "once");
    }
    return coach(next.text);
  }
  if (l <= 3 && found.length === 1 && (!id || id === "find")) {
    const line = l === 2;
    focus = p.ids.filter((i) =>
      line
        ? row(i) === row(last) || col(i) === col(last)
        : Math.abs(row(i) - row(last)) === 1 &&
          Math.abs(col(i) - col(last)) === 1,
    );
    if (focus.every((i) => i === last || marked(i))) {
      learn(line ? "line" : "near");
      return coach(
        line
          ? "每行、每列只能有一只吨吨。这一关会自动标Z。"
          : "吨吨不能挨着，斜着也不行。虚线框里的格子都已自动标Z。",
      );
    }
    focus = [];
  }
  if (id === "erase" && !known) return coach("已擦掉Z。");
  if (l === 8 && marks.length && markSteps <= 1 && data.seen.marked !== "done")
    return coach("觉得有Z的格子里藏着吨吨？连点两下那一格，就能找到吨吨。");
  if (
    ((l === 6 && markSteps <= 2) || (id === "swipe" && !known)) &&
    data.seen.erase !== "done" &&
    marks.some((i) => marked(i + p.n) || (col(i) < p.n - 1 && marked(i + 1)))
  )
    return coach("想连续擦掉Z？从有Z的格子开始滑动。");
  if (
    id === "mark" &&
    (!known || (l === 4 && data.seen.cancel !== "done" && marks.length === 1))
  )
    return coach("标Z表示你觉得这格没有吨吨。再点一下就能擦掉Z。");
  if (id === "cancel" && !known) return coach("已擦掉Z。标错Z不算失误。");
  if (!found.length) {
    if (l === 9 && hints && data.seen.hint !== "done")
      return coach("找不到第一只吨吨？点「提示」，看看先找哪里。");
    if (l === 4 && !data.auto && !marks.length)
      return coach("这一关要自己标Z。先找找哪种颜色只有一格。");
    if (l === 2)
      return coach("每种颜色都藏着一只吨吨。连点两下唯一的黄色格子。");
    if (l === 3) return coach("哪种颜色只有一格？连点两下那一格，找到吨吨。");
    if (!id && !marks.length && (l === 5 || l === 10))
      return coach("先找只有一格的颜色。找到吨吨后，再横着看、竖着看。");
    return;
  }
  if (l <= 3) return suggestNext();
  if (l === 10 && found.length === 1 && id === "find")
    return coach("下一关起限时，每关有 1 次提示。每次失误扣一颗爱心。");
  if (
    l >= 4 &&
    l <= 8 &&
    !data.auto &&
    (!id || id === "find") &&
    found.length === 1
  ) {
    const cells = p.groups[p.n + row(last)].filter(
      (i) => i !== last && !marked(i),
    );
    if (!cells.length) return;
    const pair = cells.find((i) => cells.includes(i + 1));
    if (
      l >= 5 &&
      pair !== undefined &&
      (l === 5 ||
        (l === 6 && data.seen.erase !== "done") ||
        data.seen.swipe !== "done")
    ) {
      focus = [pair, pair + 1];
      return coach(
        "这一行已经有一只吨吨了。从左边的虚线框滑到右边，给两格标Z。",
      );
    }
    if (l > 5 && data.seen.mark === "done") return;
    focus = [cells[0]];
    return coach("这一行已经有一只吨吨了。点一下虚线框里的格子，标Z。");
  }
}
function mark(cells, add) {
  if (!game || game.end || !cells.length) return;
  const set = new Set(game.marks);
  for (const i of cells)
    if (!game.found.includes(i)) add ? set.add(i) : set.delete(i);
  if (set.size === game.marks.length) return;
  game.markSteps++;
  game.marks = [...set];
  clearTip();
  tutorial(
    cells.length > 1 ? (add ? "swipe" : "erase") : add ? "mark" : "cancel",
  );
  sound();
  paint();
  persist();
}
function check(i) {
  if (!game || game.end || game.found.includes(i) || tick()) return;
  clearTip();
  const el = $("#board").children[i];
  if (solution.includes(i)) {
    if (game.marks.includes(i)) learn("marked");
    game.found.push(i);
    const auto = game.date || game.l >= 4 ? data.auto : game.l > 1;
    if (auto)
      game.marks = [...new Set([...game.marks, ...p.hits[i]])].filter(
        (j) => !game.found.includes(j),
      );
    else game.marks = game.marks.filter((j) => j !== i);
    game.markSteps = 0;
    tutorial("find");
    sound("found");
    paint();
    if (game.found.length === p.n) return finish(true);
  } else {
    game.errors++;
    sound("wrong");
    const other = game.found.find((j) => p.hits[i].has(j));
    const reason =
      other === undefined
        ? game.marks.includes(i)
          ? "这格没有吨吨。这里标Z是对的。"
          : "这格没有吨吨。点一下这格，标Z。"
        : p.colors[i] === p.colors[other]
          ? "这种颜色已经有一只吨吨了。每种颜色只能有一只吨吨。"
          : i % p.n === other % p.n
            ? "这一列已经有一只吨吨了。每列只能有一只吨吨。"
            : Math.floor(i / p.n) === Math.floor(other / p.n)
              ? "这一行已经有一只吨吨了。每行只能有一只吨吨。"
              : "这格就在吨吨的斜对角。两只吨吨不能挨着。";
    // Explain what went wrong before inviting a retry.
    if (other !== undefined) focus = [other];
    if (!game.date && game.l === 1) {
      tutorial();
      if (!game.found.length) coach("这格没有吨吨。试试连点两下黄色格子。");
      else if (focus.includes(i) && !game.marks.includes(i)) {
        focus = [i];
        el.classList.add("first-tap", "tap-once");
        coach("这格没有吨吨。点一下这格，标Z。");
      } else toast("这格没有吨吨，再看看提示吧。");
    } else
      coach(game.lives ? reason.split("。")[0] + "。扣了一颗爱心。" : reason);
    el.classList.add("wrong");
    setTimeout(() => el.classList.remove("wrong"), 520);
    paint();
    if (game.lives && game.errors >= game.lives)
      return finish(false, "爱心用完啦");
  }
  persist();
}
// A pointer ID is shared by all mouse movements, even after a missed release.
// Only a live primary-button press may extend a stroke.
function flush() {
  const tap = lastTap;
  if (!tap) return;
  lastTap = null;
  clearTimeout(tap.timer);
  if (!tap.committed) mark([tap.i], !game.marks.includes(tap.i));
}

function queueTap(i, e) {
  const mouse = e.pointerType === "mouse";
  const tap = {
    i,
    type: e.pointerType,
    until: e.timeStamp + (mouse ? 460 : 300),
  };
  lastTap = tap;
  if (!mouse) {
    tap.timer = setTimeout(flush, 300);
    return;
  }
  // Give a single click quick feedback. If a slower second click follows,
  // merge the two clicks without adding a stray Z or an extra tutorial step.
  tap.timer = setTimeout(() => {
    if (lastTap !== tap) return;
    tap.committed = {
      marks: game.marks,
      markSteps: game.markSteps,
      seen: { ...data.seen },
    };
    mark([i], !game.marks.includes(i));
  }, 110);
}

// A release, a cancelled pointer and capture loss can arrive in any order.
// Commit only the cells visited while the button was down, exactly once.
// A press interrupted before it crosses a cell must never turn into a tap.
function settleStroke(e) {
  if (!drag || (e?.pointerId !== undefined && drag.id !== e.pointerId)) return;
  const { board, id, cells, moved, add } = drag;
  drag = null;
  if (board.hasPointerCapture?.(id)) board.releasePointerCapture(id);
  flush();
  if (moved && cells.length) mark(cells, add);
}
function interruptInput() {
  settleStroke();
  flush();
}
// Listen above the board too, so releasing outside a cell still ends the stroke.
window.addEventListener("pointermove", move, true);
window.addEventListener("pointerup", end, true);
window.addEventListener("pointercancel", settleStroke, true);
window.addEventListener("blur", interruptInput);
window.addEventListener("pointerout", (e) => {
  if (e.pointerType === "mouse" && !e.relatedTarget && !(e.buttons & 1))
    settleStroke(e);
});

function begin(e) {
  if (modal.open || game.end || e.button !== 0 || !e.isPrimary) return;
  if (e.pointerType === "mouse" && !(e.buttons & 1)) return;
  if (drag?.id === e.pointerId) settleStroke();
  const cell = e.target.closest(".cell");
  if (!cell || drag) return;
  const i = +cell.dataset.i;
  if (
    lastTap &&
    (lastTap.i !== i ||
      lastTap.type !== e.pointerType ||
      e.timeStamp > lastTap.until)
  )
    flush();
  const el = e.currentTarget;
  if (!el.isConnected) return;
  e.preventDefault();
  try {
    el.setPointerCapture?.(e.pointerId);
  } catch {
    // Some embedded browsers only deliver window-level events.
  }
  if (lastTap) clearTimeout(lastTap.timer);
  const idle = $("#mascot .bubble");
  if (idle) idle.getAnimations().forEach((anim) => (anim.currentTime = 0));
  drag = {
    id: e.pointerId,
    type: e.pointerType,
    start: i,
    board: el,
    cells: game.found.includes(i) ? [] : [i],
    add: game.found.includes(i)
      ? undefined
      : !(lastTap?.committed?.marks ?? game.marks).includes(i),
    x: e.clientX,
    y: e.clientY,
  };
}
function move(e) {
  if (!drag || drag.id !== e.pointerId) return;
  if (drag.type === "mouse" && !(e.buttons & 1)) {
    settleStroke(e);
    return;
  }
  extendStroke(e);
}
function extendStroke(e) {
  const el = drag.board,
    first = el.firstElementChild.getBoundingClientRect(),
    last = el.lastElementChild.getBoundingClientRect(),
    w = (last.right - first.left) / p.n,
    h = (last.bottom - first.top) / p.n;
  if (!w || !h) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  const distance = Math.hypot(dx, dy);
  if (!drag.moved && distance < (drag.type === "mouse" ? 5 : 8)) return;
  const total = Math.max(1, Math.ceil(distance / (Math.min(w, h) * 0.32)));
  const previous = drag.cells.length;
  for (let j = 1; j <= total; j++) {
    const x = Math.floor((drag.x + (dx * j) / total - first.left) / w);
    const y = Math.floor((drag.y + (dy * j) / total - first.top) / h);
    if (x < 0 || x >= p.n || y < 0 || y >= p.n) continue;
    const i = x + y * p.n;
    if (i !== drag.start) drag.moved = true;
    if (!drag.cells.includes(i) && !game.found.includes(i)) {
      drag.add ??= !game.marks.includes(i);
      drag.cells.push(i);
    }
  }
  if (!drag.moved) return;
  drag.x = e.clientX;
  drag.y = e.clientY;
  // A tap followed immediately by a drag continues the tap's original mode.
  if (lastTap) flush();
  if (drag.cells.length !== previous) paint();
}
function end(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const { board, start: i } = drag;
  if (drag.type === "mouse" && e.button !== 0) return settleStroke(e);
  const r = board.getBoundingClientRect();
  // Fast strokes may have no intermediate move events. Sample the actual
  // release inside the grid, but never extrapolate to an outside coordinate.
  if (
    e.clientX >= r.left &&
    e.clientX < r.right &&
    e.clientY >= r.top &&
    e.clientY < r.bottom
  )
    extendStroke(e);
  else return settleStroke(e);
  if (drag.moved || game.found.includes(i)) return settleStroke(e);
  drag = null;
  if (lastTap) {
    const prev = lastTap.committed;
    lastTap = null;
    if (prev) {
      game.marks = prev.marks;
      game.markSteps = prev.markSteps;
      data.seen = prev.seen;
    }
    check(i);
  } else queueTap(i, e);
}
function tick() {
  if (!game || game.end || (!since && !game.date)) return;
  if (game.time) {
    const left = Math.max(0, Math.ceil(game.time - elapsed() / 1000));
    if (!left) {
      finish(false, "时间到啦");
      return true;
    }
    $("#time b").textContent = stamp(left);
    if (left <= 15 && !$("#time").classList.contains("urgent")) {
      $("#time").classList.add("urgent");
      $("#mascot").innerHTML = pig("panic");
    }
  }
}
setInterval(() => {
  tick();
  if (screen === "daily") {
    const run = data.days[day()]?.run;
    if (page.dataset.day !== day()) calendar();
    else if (run && Date.now() - run.start >= run.time * 1000) calendar(month);
  }
}, 150);
function pause() {
  if (!game || game.end || modal.open || tick()) return;
  settleStroke();
  flush();
  paint();
  persist();
  since = null;
  page.classList.add("paused");
  show(
    game.date ? "倒计时还在继续" : "游戏已暂停",
    `${pig()}<p>${game.date ? "今天只有一次机会。回到首页也不会暂停，时间到就结束。" : "当前进度已保留，回来可以接着玩。"}</p>
  ${act("resume", "继续游戏", "main")}${game.date ? "" : act("retry", "重玩本关", "soft") + act("guide", "玩法说明", "plain")}
  ${act("home", "返回首页", "plain")}`,
    null,
  );
}
const postcards = {
  10: {
    image: "card10.webp",
    caption: "下一站 · " + chapters[1],
    alt: "吨吨在樱花树下的野餐垫上睡着了",
  },
  20: {
    image: "card20.webp",
    caption: "下一站 · " + chapters[2],
    alt: "吨吨趴在海边的游泳圈上打盹",
  },
  30: {
    image: "card30.webp",
    caption: "30 关全部完成！",
    alt: "烟花照亮海岸，吨吨抱着星星，身边放着奖杯和礼物",
  },
};

function finish(won, reason) {
  const g = game;
  if (g.end) return;
  const perfect = won && !g.errors;
  const result = {
    won,
    failed: !won,
    perfect,
    errors: g.errors,
    seconds: Math.ceil(elapsed() / 1000),
    date: g.date,
    n: p.n,
  };
  g.end = true;
  if (lastTap) clearTimeout(lastTap.timer);
  lastTap = drag = null;
  since = null;
  if (g.date) data.days[g.date] = result;
  else {
    delete data.run;
    if (won && (!data.wins[g.l]?.perfect || perfect)) data.wins[g.l] = result;
  }
  save();
  modal.close();
  page.classList.remove("paused");
  if (won) sound("win");
  const final = g.l === 30;
  const card = won && !g.date && postcards[g.l];
  const endTitle = !won ? reason : perfect ? "完美通关！" : "吨吨都找到了！";
  const button = g.date
    ? won
      ? act("report", "查看成绩卡", "main")
      : act("daily", "查看挑战日历", "main")
    : won
      ? act(final ? "map" : "next", final ? "旅行地图" : "下一关", "main")
      : act("retry", "重玩本关", "main");
  show(
    endTitle,
    `<div class="result ${perfect ? "party" : ""}">${perfect ? startledDundun() : pig(won ? "sleep" : "sad")}</div>
    <p>${!won ? (g.date ? "每日挑战结束了，明天再来吧。" : "再试一次，还是这道题。") : perfect ? "啊？！我还没开始藏呢！" : "嘘，吨吨又睡着了。"}</p>
    <strong>用时 ${stamp(result.seconds)}　·　失误 ${g.errors} 次</strong>
    ${card ? `<figure class="postcard"><img src="${card.image}" width="1254" height="414" alt="${card.alt}"><figcaption>${card.caption}</figcaption></figure>` : ""}
    ${button}${won && !g.date && !perfect ? act("retry", "重玩本关", "plain") : ""}${act("home", "返回首页", "plain")}`,
    null,
  );
}

async function makeReport(date) {
  const result = data.days[date];
  if (!result?.won) return;
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1320;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff0cd";
  ctx.fillRect(0, 0, 900, 1320);
  const img = new Image();
  img.src = scenes[1];
  await img.decode();
  ctx.drawImage(img, 0, 120, 1086, 1180, 0, 0, 900, 978);
  const fill = (text, y, size, color) => {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold " + size + "px sans-serif";
    ctx.fillText(text, 450, y);
  };
  fill(date + "    每日挑战", 1040, 37, "#99613b");
  fill(
    result.perfect ? "找到 8 只吨吨 · 完美通关" : "找到 8 只吨吨",
    1124,
    56,
    "#763c22",
  );
  fill(
    "用时 " + stamp(result.seconds) + "    失误 " + result.errors + " 次",
    1200,
    42,
    "#b35b23",
  );
  fill("再睡五分钟，就五分钟……", 1277, 32, "#85573a");
  report = canvas.toDataURL();
  show(
    "每日挑战成绩",
    `<img class="report" src="${report}" alt="${date} 每日挑战成绩"><a class="main" download="吨吨-${date}.png" href="${report}">保存图片</a>${navigator.share ? act("share", "分享给朋友", "plain") : ""}`,
    "daily",
  );
}
async function share() {
  const blob = await (await fetch(report)).blob();
  const files = [new File([blob], "吨吨.png", { type: "image/png" })];
  try {
    if (navigator.canShare?.({ files }))
      await navigator.share({ files, title: "水豚去哪了" });
    else toast("请先保存成绩图片，再分享给朋友");
  } catch (err) {
    if (err.name !== "AbortError") toast("请先保存图片");
  }
}
const actions = {
  home,
  settings,
  themes,
  guide,
  close: () => modal.close(),
  map: () => travel(),
  daily: () => calendar(),
  sound() {
    data.sound = !data.sound;
    save();
    settings();
  },
  auto() {
    data.auto = !data.auto;
    save();
    settings();
  },
  ...Object.fromEntries(
    Object.keys(backgrounds).map((key) => [
      "choose" + key,
      () => {
        data.homeStyle = key;
        save();
        home();
      },
    ]),
  ),
  preview() {
    home(1);
  },
  prevScene() {
    home((preview + 2) % 3);
  },
  nextScene() {
    home((preview + 1) % 3);
  },
  prevMap() {
    travel(+page.dataset.c - 1);
  },
  nextMap() {
    travel(+page.dataset.c + 1);
  },
  prevMonth() {
    calendar(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  },
  nextMonth() {
    calendar(new Date(month.getFullYear(), month.getMonth() + 1, 1));
  },
  start() {
    start(data.run?.l || next());
  },
  readRules() {
    modal.close();
    modal.removeAttribute("aria-labelledby");
    modal.replaceChildren();
    game.rulesRead = true;
    since = performance.now();
    tutorial();
    paint();
    persist();
  },
  retry() {
    start(game.l, null, true);
  },
  next() {
    start(game.l + 1);
  },
  pause,
  resume() {
    modal.close();
    page.classList.remove("paused");
    since = performance.now();
    tick();
  },
  hint() {
    if (!game.hints) return;
    game.hints--;
    learn("hint");
    showHint();
    paint();
    persist();
  },
  challenge() {
    const r = data.days[day()];
    if (r?.run) start(0, day());
    else if (!r)
      show(
        "准备好了吗？",
        `${pig()}<p>90 秒内找到 8 只吨吨。失误 4 次或时间到，今天的挑战就结束了。中途不能暂停。</p>${act("begin", "开始挑战", "main")}`,
      );
  },
  begin() {
    start(0, day());
  },
  report() {
    makeReport(game?.date || day());
  },
  share,
};
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-do]");
  if (!target) return;
  const id = target.dataset.do;
  settleStroke();
  flush();
  sound();
  if (id.startsWith("level-")) {
    const l = +id.slice(6);
    if (l > next()) return toast("通过第 " + (l - 1) + " 关后解锁");
    start(l);
  } else if (id.startsWith("switch-")) start(+id.slice(7), null, true);
  else if (id.startsWith("date-")) makeReport(id.slice(5));
  else actions[id]?.();
});
modal.oncancel = (e) => {
  e.preventDefault();
  if (modal.querySelector(".intro-card")) actions.readRules();
  else if (game?.end) home();
  else if (game) actions.resume();
  else modal.close();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  else if (game) tick();
  else if (screen === "daily") calendar();
});
window.addEventListener("pagehide", () => {
  if (game && !game.end) {
    pause();
    persist();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.open && screen === "playfield") pause();
});
home();
