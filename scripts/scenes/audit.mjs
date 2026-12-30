// 장면의 그림 검사. 시험대의 쪽 안에서(page.mjs) 장면 하나의 모든 단계를 그려 보고 어긋난 것을 글로 돌려준다.
// 규칙은 DESIGN.md 17.4 의 "장면 도구". 사람 눈이 놓치는 것을 진짜 글자의 잉크와 진짜 자리로 잰다.
import { RING, SLOT_INSET } from "@/components/stage/geometry";
import { textUnits } from "@/components/stage/letters";
import { MIN_TEXT } from "@/components/stage/view";

const EDGE = { wide: 30, narrow: 6 };
/** 선의 끝이 물건이나 글자에서 이보다 떨어지면 허공을 가리킨다. 축과 눈금은 free 로 적는다 */
const FLOAT = 17;
/** 장비의 흰 테가 그림의 선 밖으로 나오는 폭 (stage.css 의 .st-halo) */
const HALO = 2.4;
/** 상자 안의 두 줄은 잉크가 이만큼은 떨어져야 따로 읽힌다 */
const LINES = 2.5;
/** 상자 안 글자의 잉크와 앞면의 끝 사이. 도구는 이보다 넉넉히 비우고(view.ts 의 CLEAR), 더 줄일 수 없는 글자만 여기 걸린다 */
const SIDE = { wide: 2.5, narrow: 1.5 };
const OVER = 1;
/** 화살촉 뒤로 이만큼은 몸통이 보여야 화살표로 읽힌다 */
const SHAFT = { wide: 9, narrow: 6 };
/** 글자와 선의 가운데 사이가 이보다 좁으면 닿아 보인다 */
const BESIDE = 2.2;
/** 화살촉에서 이만큼 안쪽에서 시작하거나 끝나는 선은 같은 자리를 나눠 쓰는 것이다 */
const SHARED = 10;
const FACES = "rect.st-face, rect.st-ghost, path.st-tag, rect.st-pill__body, .st-art .b";
const OWNERS = ".st-block, .st-pointer, .st-device, .st-pill";
/** 그림의 자리를 잴 때 보는 도형 */
const DRAWN =
  "rect.st-face, rect.st-ghost, text, .st-zone__body, .st-art, .st-tag, .st-pill__body, .st-cross__body";

/** 선의 끝이 닿을 수 있는 것 */
const TOUCH = "rect.st-face, rect.st-ghost, .st-tag, .st-pill__body, .st-art, .st-cross__body";

const grow = ({ l, r, t, b }, by) => ({ l: l - by, r: r + by, t: t - by, b: b + by });
/** 네모의 네 변. 굵기는 by 의 두 배 */
const sidesOf = (z, by) =>
  [
    { ...z, r: z.l },
    { ...z, l: z.r },
    { ...z, b: z.t },
    { ...z, t: z.b },
  ].map((side) => grow(side, by));
/** 두 네모가 겹친 폭과 높이 가운데 작은 쪽. 떨어져 있으면 음수 */
const overlap = (a, b) =>
  Math.min(Math.min(a.r, b.r) - Math.max(a.l, b.l), Math.min(a.b, b.b) - Math.max(a.t, b.t));
const holds = (box, p) => p.x > box.l && p.x < box.r && p.y > box.t && p.y < box.b;
const away = (box, p) =>
  Math.hypot(Math.max(box.l - p.x, 0, p.x - box.r), Math.max(box.t - p.y, 0, p.y - box.b));
/** 문서에서 a 가 b 보다 먼저 나오나. 먼저 나온 것이 아래에 그려진다 */
const isBefore = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

const pen = document.createElement("canvas").getContext("2d");
const inks = new Map();
/** 글자가 밑줄에서 위아래로 칠해지는 높이. 줄 높이가 아니라 진짜 잉크다 */
function inkOf(text, size, family) {
  const key = `${size} ${family} ${text}`;
  if (!inks.has(key)) {
    pen.font = `${size}px ${family}`;
    const m = pen.measureText(text);
    inks.set(key, { up: m.actualBoundingBoxAscent, down: m.actualBoundingBoxDescent });
  }
  return inks.get(key);
}

const trails = new Map();
/** 선을 4 마다 찍은 점 */
function trailOf(line) {
  const d = line.getAttribute("d");
  if (!trails.has(d)) {
    const length = line.getTotalLength();
    const n = Math.max(1, Math.round(length / 4));
    trails.set(d, {
      length,
      dots: Array.from({ length: n + 1 }, (_, i) => line.getPointAtLength((length * i) / n)),
    });
  }
  return trails.get(d);
}

export async function audit(bench, name, locale, wide) {
  const { scenarios } = await bench.load(name, locale);
  const problems = new Set();
  let steps = 0;
  for (const s of scenarios.keys()) {
    const count = await bench.open(name, locale, s, wide);
    await bench.settled();
    const ends = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
    let last = "";
    for (let i = 0; i < count; i++) {
      if (i > 0) bench.go(i);
      steps += 1;
      const say = (what, about = "") => problems.add(`시나리오 ${s} 단계 ${i} ${what}: ${about}`);
      for (const key of bench.twins(i)) say("같은 key", key);
      const svg = document.querySelector("svg.stage-canvas");
      if (svg.innerHTML === last) say("앞 단계와 같은 그림");
      last = svg.innerHTML;
      checkStep(svg, wide, ends, say);
    }
    const { width, height } = document.querySelector("svg.stage-canvas").viewBox.baseVal;
    const say = (what, about) => problems.add(`시나리오 ${s} ${what}: ${about}`);
    const edge = wide ? EDGE.wide : EDGE.narrow;
    const { l, r, t, b } = Object.fromEntries(
      Object.entries(ends).map(([side, at]) => [side, Math.round(at)]),
    );
    if (l < edge || r > width - edge || t < edge || b > height - edge)
      say("가장자리에 닿음", `${l},${t} ~ ${r},${b}`);
    if (Math.abs((l + r) / 2 - width / 2) > width * 0.05) say("가로 가운데가 아님", (l + r) / 2);
    if (Math.abs((t + b) / 2 - height / 2) > height * 0.08) say("세로 가운데가 아님", (t + b) / 2);
  }
  return { steps, problems: [...problems] };
}

function checkStep(svg, wide, ends, say) {
  const { left, top } = svg.getBoundingClientRect();
  const { width: W, height: H } = svg.viewBox.baseVal;
  /** 도형이 차지하는 네모. 선의 굵기는 들어 있지 않다. 점선 칸은 안쪽에 그리므로 칸의 크기로 되돌린다 */
  const at = (el) => {
    const r = el.getBoundingClientRect();
    const box = { l: r.left - left, r: r.right - left, t: r.top - top, b: r.bottom - top };
    return el.matches(".st-ghost") ? grow(box, SLOT_INSET) : box;
  };
  const all = (query) => [...svg.querySelectorAll(query)];

  const texts = all("text")
    .filter((el) => el.textContent.trim() !== "")
    .map((el) => {
      const text = el.textContent;
      const style = getComputedStyle(el);
      const size = parseFloat(style.fontSize);
      const { l, r } = at(el);
      const { up, down } = inkOf(text, size, style.fontFamily);
      const { d: scale, f: origin } = el.getScreenCTM();
      const line = origin + scale * el.y.baseVal[0].value - top; // 글자가 앉은 밑줄
      const box = { l, r, t: line - up, b: line + down };
      return { el, text, size, box, block: el.closest(OWNERS) };
    });
  const faces = all(FACES).map((el) => ({ owner: el.closest(OWNERS), box: at(el), el }));
  const plates = all(".st-zone__body");
  const zones = plates.map(at);
  // 상자의 테는 네 변의 선이고, 장비의 테는 겉모양 전체를 덮는다
  const rings = [
    ...all(".st-ring").map((el) => ({
      owner: el.closest(OWNERS),
      lines: sidesOf(at(el), RING.line / 2),
    })),
    ...all(".st-halo").map((el) => ({
      owner: el.closest(OWNERS),
      lines: [grow(at(el), (3.25 * el.getScreenCTM().a) / 2 + HALO)],
    })),
  ];
  const touch = all(TOUCH).map(at);

  for (const [n, { el, text, size, box, block }] of texts.entries()) {
    if (size < (wide ? MIN_TEXT.wide : MIN_TEXT.narrow) - 0.01) say("작은 글자", `${size} ${text}`);
    if (box.l < 4 || box.r > W - 4 || box.t < 4 || box.b > H - 4) say("그림 밖", text);
    // 도구는 글자 폭을 표로 셈해 크기를 맞춘다(letters.ts). 진짜 폭과 다르면 글꼴에 없는 글자를 쓴 것이다
    // (A 와 T 처럼 당겨 쓰는 짝이 있어 조금 좁은 것은 괜찮다)
    const width = textUnits(text, el.classList.contains("st-mono")) * size;
    const extra = el.getComputedTextLength() - width;
    if (extra > Math.max(1.5, width * 0.02) || extra < -Math.max(3, width * 0.1))
      say("글자 폭이 셈과 다름", `${text} ${extra.toFixed(1)}`);
    const face = block?.matches(".st-block") && block.querySelector("rect.st-face, rect.st-ghost");
    if (face) {
      const f = at(face);
      if (box.l < f.l - 0.5 || box.r > f.r + 0.5 || box.t < f.t || box.b > f.b)
        say("상자 넘침", text);
      else {
        // 숫자 하나가 든 좁은 칸은 칸에 견주어 본다
        const side = Math.min(wide ? SIDE.wide : SIDE.narrow, (f.r - f.l) * 0.07);
        const left = Math.min(box.l - f.l, f.r - box.r);
        if (left < side || Math.min(box.t - f.t, f.b - box.b) < OVER)
          say("글자가 상자 끝에 닿음", `${text} (${left.toFixed(1)})`);
      }
    }
    for (const other of texts.slice(n + 1)) {
      const lap = overlap(box, other.box);
      if (lap > 0.5) say("글자 겹침", `${text} / ${other.text}`);
      else if (face && other.block === block && lap > -LINES)
        say("두 줄이 붙음", `${text} / ${other.text}`);
    }
    for (const { owner, lines } of rings)
      if (!owner.contains(el) && lines.some((line) => overlap(box, line) > 0.5))
        say("글자가 테와 겹침", text);
    for (const { owner, box: other } of faces) {
      if (owner === block || owner.contains(el)) continue;
      if (block && isBefore(owner, el)) continue; // 글자가 든 상자가 위에 있다
      if (overlap(box, other) > 0.5) say("글자가 상자와 겹침", text);
    }
    if (!block && zones.some((z) => sidesOf(z, 0.8).some((line) => overlap(box, line) > 0.5)))
      say("글자가 구역의 선에 걸림", text);
  }

  // 가위표는 물건의 귀퉁이에 걸친다. 글자를 가리거나 나중에 그린 물건 밑에 들어가면 안 된다
  for (const el of all(".st-cross__body")) {
    const cross = at(el);
    for (const { owner, box, el: face } of faces)
      if (isBefore(el, face) && overlap(cross, box) > 1) say("가위표가 가려짐", owner.textContent);
    for (const { text, box, el: word } of texts)
      if (isBefore(word, el) && overlap(cross, box) > 1) say("가위표가 글자를 가림", text);
  }

  // 글자가 든 두 물건은 하나를 다른 하나 안에 통째로 담거나 떼어 놓는다
  const named = faces.filter(({ owner }) => owner.textContent);
  for (const [n, a] of named.entries())
    for (const b of named.slice(n + 1)) {
      if (a.owner === b.owner || overlap(a.box, b.box) <= 1) continue;
      const inside = (p, q) => holds(q, { x: p.l, y: p.t }) && holds(q, { x: p.r, y: p.b });
      if (!inside(a.box, grow(b.box, 1.5)) && !inside(b.box, grow(a.box, 1.5)))
        say("물건이 걸쳐 겹침", `${a.owner.textContent} / ${b.owner.textContent}`);
    }

  /** 그래프의 점: 글자가 없는 작은 상자 */
  const points = faces
    .filter(({ owner, box }) => !owner?.textContent && box.r - box.l <= 30 && box.b - box.t <= 30)
    .map(({ box }) => box);
  const wires = all(".st-wire").map((wire) => {
    const line = wire.querySelector(".st-wire__line");
    const head = wire.querySelector(".st-wire__head");
    const { length, dots } = trailOf(line);
    const tip = head && /^M(\S+) (\S+)/.exec(head.getAttribute("d"));
    const ends = [dots[0], tip ? { x: Number(tip[1]), y: Number(tip[2]) } : dots.at(-1)];
    const shape = head?.getAttribute("d");
    const bent = line.getAttribute("d").match(/[LCQ]/g).length > 1;
    return { wire, head: head && at(head), shape, bent, length, dots, ends };
  });
  for (const [n, { wire, head, shape, bent, length, dots, ends: tips }] of wires.entries()) {
    const where = dots.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`);
    if (length < (head ? 8 : 3)) say("짧은 선", `${Math.round(length)} ${where[0]}`);
    const path = `${where[0]} ~ ${where.at(-1)}`;
    // 나중에 그린 구역은 선을 덮는다. 두 끝 가운데 하나라도 그 밑에 있으면 선이 잘려 보인다
    if (
      plates.some((el, k) => isBefore(wire, el) && tips.some((p) => holds(grow(zones[k], -3), p)))
    )
      say("선이 구역에 가려짐", path);
    // 가로나 세로로 그은 선이 조금 기울면 잘못 그은 것으로 보인다. 그래프의 점을 잇는 선은 값대로 기운다
    const lean = [tips[1].x - tips[0].x, tips[1].y - tips[0].y].map(Math.abs).sort((p, q) => p - q);
    const plotted = tips.every((p) => points.some((box) => away(box, p) < 4));
    if (!bent && !plotted && lean[0] > 0.6 && lean[0] < 7 && lean[1] > 40)
      say("살짝 기운 선", path);
    for (const { text, box, block, el } of texts) {
      // 상자는 선을 덮고 그 위에 글자를 적는다. 장비의 이름 뒤에는 선을 덮는 것이 없다
      if (block && !block.matches(".st-device") && isBefore(wire, el)) continue;
      if (dots.some((p) => away(box, p) < BESIDE)) say("선이 글자에 닿음", text);
      if (head && overlap(box, head) > 0.5) say("화살촉이 글자와 겹침", text);
    }
    if (!wire.matches(".st-wire--free, .st-wire--broken"))
      for (const tip of tips) {
        const gap = Math.min(
          ...touch.map((box) => away(box, tip)),
          ...texts.map(({ box }) => away(box, tip)),
          ...zones.flatMap((z) => sidesOf(z, 0).map((line) => away(line, tip))),
          ...wires.flatMap((w, k) =>
            k === n ? [] : w.dots.map((p) => Math.hypot(p.x - tip.x, p.y - tip.y) + 6),
          ),
        );
        if (gap > FLOAT)
          say("끝이 떠 있음", `${Math.round(tip.x)},${Math.round(tip.y)} (${Math.round(gap)})`);
      }
    if (!head) continue;
    const over = faces.filter(({ owner }) => isBefore(wire, owner)).map(({ box }) => grow(box, 3));
    const seen = dots.length - 1 - dots.findLastIndex((p) => over.some((box) => holds(box, p)));
    if (((seen - 1) * length) / (dots.length - 1) < (wide ? SHAFT.wide : SHAFT.narrow))
      say("촉만 보이는 화살표", path);
    const middle = { x: (head.l + head.r) / 2, y: (head.t + head.b) / 2 };
    const hit = faces.find(({ box }) => holds(grow(box, -1), middle));
    if (hit)
      say(
        isBefore(wire, hit.owner) ? "화살촉이 가려짐" : "화살촉이 물건 위에 있음",
        `${Math.round(middle.x)},${Math.round(middle.y)}`,
      );
    for (const other of wires.slice(n + 1))
      if (other.head && other.shape !== shape && overlap(head, other.head) > 1)
        say("화살촉이 겹침", `${Math.round(middle.x)},${Math.round(middle.y)}`);
    for (const [k, other] of wires.entries()) {
      if (k === n || other.ends.some((p) => away(head, p) < SHARED)) continue;
      if (other.dots.some((p) => holds(grow(head, -1), p)))
        say("다른 선이 화살촉을 지나감", `${Math.round(middle.x)},${Math.round(middle.y)}`);
    }
  }

  // 나란히 선 상자의 틈은 한 줄에서 고르다. 두 배가 넘게 벌어진 틈은 묶음 사이를 뗀 것이다
  const boxes = faces.filter(({ owner }) => owner.matches(".st-block")).map(({ box }) => box);
  for (const [near, far, side, other] of [
    ["t", "b", "l", "r"],
    ["l", "r", "t", "b"],
  ]) {
    const rows = new Map();
    for (const box of boxes) {
      const key = `${Math.round(box[side])} ${Math.round(box[other])}`;
      rows.set(key, [...(rows.get(key) ?? []), box]);
    }
    for (const row of rows.values()) {
      row.sort((a, b) => a[near] - b[near]);
      const gaps = row.slice(1).map((box, i) => box[near] - row[i][far]);
      const about = `${Math.round(row[0].l)},${Math.round(row[0].t)}: ${gaps.map((g) => g.toFixed(1)).join(" ")}`;
      if (gaps.some((gap) => gap > -1 && gap < 1.9)) say("상자가 맞닿음", about);
      const close = gaps.filter((gap) => gap >= 1.9 && gap < 16).sort((a, b) => a - b);
      if (close.some((gap, i) => i && gap - close[i - 1] > 1.2 && gap < close[i - 1] * 2))
        say("틈이 고르지 않음", about);
    }
  }

  for (const el of all(DRAWN)) {
    const { l, r, t, b } = at(el);
    if (r === l) continue;
    ends.l = Math.min(ends.l, l);
    ends.r = Math.max(ends.r, r);
    ends.t = Math.min(ends.t, t);
    ends.b = Math.max(ends.b, b);
  }
}
