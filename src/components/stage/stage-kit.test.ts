import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h, Fragment, type ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { Block, Cross, Say, Wire, Zone } from "./actors";
import { ART, PEN } from "./art";
import { merge } from "./canvas";
import { Device, deviceBody, headOf, stackGap, standOn, type DeviceKind } from "./devices";
import {
  arrowhead,
  follow,
  inside,
  RING,
  ringInset,
  sway,
  trackOf,
  trim,
  type Solid,
} from "./geometry";
import { textUnits } from "./letters";
import { BEAT, CURVE, ease, MOVE, nearerEnds } from "./motion";
import { arrange, flatten } from "./stage";
import { TONES } from "./tone";
import { fitSize, NARROW_VIEW, spread, WIDE_VIEW } from "./view";

const css = readFileSync(join(process.cwd(), "src", "app", "stage.css"), "utf8");
const rgb = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** stage.css 의 규칙 하나에서 변수의 색을 읽는다 */
const color = (rule: string, name: string) => {
  const body = css.slice(css.indexOf(`${rule} {`));
  const hex = new RegExp(`--${name}: #([0-9a-f]{6});`).exec(body.slice(0, body.indexOf("}")))?.[1];
  if (!hex) throw new Error(`stage.css 의 ${rule} 에 --${name} 이 없다`);
  return rgb(hex);
};
const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const STAGE = color(".anim__scene", "stage");

describe("장면 색", () => {
  it("색마다 물건 위 글자와 무대 위 글자의 대비가 4.5 이상이다", () => {
    for (const tone of TONES) {
      if (tone !== "ghost")
        expect(
          contrast(color(`.t-${tone}`, "face"), color(`.t-${tone}`, "ink")),
          tone,
        ).toBeGreaterThanOrEqual(4.5);
      expect(contrast(color(`.t-${tone}`, "line"), STAGE), tone).toBeGreaterThanOrEqual(4.5);
    }
    for (const name of ["say", "say-dim"])
      expect(contrast(color(".anim__scene", name), STAGE), name).toBeGreaterThanOrEqual(4.5);
  });

  it("꺼진 선과 물건의 앞면은 무대에서 3 이상 도드라진다", () => {
    expect(contrast(color(".anim__scene", "quiet"), STAGE)).toBeGreaterThanOrEqual(3);
    for (const tone of TONES)
      if (tone !== "dark")
        expect(contrast(color(`.t-${tone}`, "face"), STAGE), tone).toBeGreaterThanOrEqual(3);
  });

  it("흐림과 그림자를 쓰지 않는다: 움직일 때마다 다시 그려 무겁다", () => {
    expect(css).not.toMatch(/filter:|box-shadow:|text-shadow:|mix-blend-mode:/);
  });
});

describe("장면 크기와 글자", () => {
  it("캔버스는 둘뿐이고 가운데 좌표가 맞는다", () => {
    expect([WIDE_VIEW.w, WIDE_VIEW.h, NARROW_VIEW.w, NARROW_VIEW.h]).toEqual([960, 540, 400, 460]);
    expect([WIDE_VIEW.cx, WIDE_VIEW.cy]).toEqual([480, 270]);
    expect(WIDE_VIEW.pick("넓은", "좁은")).toBe("넓은");
    expect(NARROW_VIEW.pick("넓은", "좁은")).toBe("좁은");
  });

  it("글자가 폭을 넘으면 줄이고, 하한 아래로는 줄이지 않는다", () => {
    expect(fitSize("ABC", 200, 20, 12, true)).toBe(20);
    expect(fitSize("192.168.0.10:50000", 180, 20, 12, true)).toBeLessThan(20);
    expect(fitSize("192.168.0.10:50000", 10, 20, 12, true)).toBe(12);
    expect(textUnits("가나다")).toBeCloseTo(2.592);
    expect(textUnits("abc", true)).toBeCloseTo(1.8);
  });

  it("같은 간격으로 놓으면 가운데가 맞는다", () => {
    expect([0, 1, 2, 3].map((i) => spread(480, 4, 100, i))).toEqual([330, 430, 530, 630]);
  });
});

let made = 0;
/** 물건 하나. 그리는 차례(order)는 무대에서처럼 저마다 다르다 */
const box = (x: number, y: number, w: number, h: number): Solid => ({
  ...{ x, y, w, h, order: ++made },
});

describe("장비 그림", () => {
  const kinds = Object.keys(ART) as DeviceKind[];

  it("굵기는 그림(art.ts)과 색칠(stage.css)이 같고, 겉모양 안에 선이 닿는 몸이 든다", () => {
    expect(css).toMatch(new RegExp(`\\.st-art,\\s*\\.st-hand \\{[^}]*stroke-width: ${PEN};`));
    for (const kind of kinds) {
      const {
        box: outer,
        core = outer,
        cy,
      } = ART[kind] as {
        box: readonly number[];
        core?: readonly number[];
        cy: number;
      };
      expect(Math.min(...outer), kind).toBeGreaterThanOrEqual(0);
      expect(Math.max(...outer), kind).toBeLessThanOrEqual(24);
      expect(core[0] >= outer[0] && core[1] >= outer[1], kind).toBe(true);
      expect(core[2] <= outer[2] && core[3] <= outer[3], kind).toBe(true);
      expect(cy > core[1] && cy < core[3], kind).toBe(true);
    }
  });

  it("쌓은 장비의 발은 아래 장비의 머리에 온다", () => {
    const low = standOn("server", 100, 400);
    const high = standOn("router", 100, headOf("server", 100, low) - stackGap(100));
    const [foot] = deviceBody({ kind: "router", x: 0, y: high, size: 100 });
    expect(foot.y + foot.h / 2).toBeCloseTo(headOf("server", 100, low) - stackGap(100));
    expect(stackGap(100)).toBeGreaterThan(3);
  });

  it("같은 줄에 선 장비는 이름의 높이가 같다", () => {
    const row = ["cloud", "phone", "pc"].map((kind, i) =>
      h(Device, { key: kind, kind: kind as DeviceKind, x: 100 + i * 200, y: 200, label: kind }),
    );
    const feet = arrange(flatten(row, WIDE_VIEW), WIDE_VIEW).map(
      ({ el }) => (el.props as { foot: number }).foot,
    );
    expect(new Set(feet).size).toBe(1);
  });

  it("이름의 자리는 글자보다 아래에서 끝나, 거기서 나가는 선이 글자에 닿지 않는다", () => {
    const low = (label: string, foot = 30) => {
      const [, name] = deviceBody({ kind: "pc", x: 0, y: 0, label, labelSize: 20, foot });
      return name.y + name.h / 2 - (foot + 20 * 1.15); // 글자의 세로 가운데에서 잰다
    };
    expect(low("서버")).toBeCloseTo(20 * (0.354 + 0.08 + 0.36));
    expect(low("ns1.example.com")).toBeGreaterThan(low("서버"));
  });
});

describe("흰 테", () => {
  it("테의 굵기는 그림과 셈이 같고, 작은 칸에서는 앞면을 덜 들인다", () => {
    expect(css).toContain(`stroke-width: ${RING.line};`);
    expect(ringInset(20, 18)).toBeLessThan(ringInset(120, 60));
    expect(ringInset(20, 18)).toBeGreaterThan(RING.line / 2);
  });

  it("테를 두른 상자에는 테 앞에서 선이 멈춘다", () => {
    const end = (ringed: boolean) =>
      trim(
        [
          { x: 100, y: 100 },
          { x: 300, y: 100 },
        ],
        0,
        { solids: [{ ...box(300, 100, 80, 60), ringed }] },
        false,
      )[1].x;
    expect(end(false) - end(true)).toBeCloseTo(RING.line / 2);
  });
});

describe("선", () => {
  const goal = box(300, 100, 80, 60);
  const ground = { solids: [goal] };
  const line = (x: number, more = {}) =>
    trim(
      [
        { x: 100, y: 100 },
        { x, y: 100 },
      ],
      0,
      { ...ground, ...more },
      false,
    )[1].x;

  it("물건의 가운데를 겨눠도 겉모양 앞에서 멈춘다", () => {
    const [from, to] = trim(
      [
        { x: 100, y: 100 },
        { x: 300, y: 100 },
      ],
      0,
      ground,
      true,
    );
    expect(from).toEqual({ x: 100, y: 100 });
    expect(to.y).toBe(100);
    expect(to.x).toBeLessThan(260);
    expect(to.x).toBeGreaterThan(248);
    expect(inside(to, goal)).toBe(false);
  });

  it("조금 못 미친 끝은 물건까지 잇고, 겨눈 것이 없으면 그대로 둔다", () => {
    expect(line(246)).toBeCloseTo(260, 0);
    expect(line(200)).toBe(200);
  });

  it("구역의 테두리에 꽂은 끝은 옮기지 않고, 글자를 넘어서는 잇지 않는다", () => {
    expect(line(250, { frames: [{ x: 300, y: 100, w: 100, h: 80 }] })).toBe(250);
    expect(line(215, { words: [{ x: 243, y: 100, w: 20, h: 20 }] })).toBe(215);
  });

  it("이름이 적힌 장비에서 아래로 나가는 선은 이름 밑에서 시작한다", () => {
    const [name] = deviceBody({ kind: "pc", x: 100, y: 100, label: "PC" }).slice(1);
    const { route, curve } = arrange(
      flatten(
        [
          h(Wire, { key: "w", from: { x: 100, y: 100 }, to: { x: 100, y: 400 } }),
          h(Device, { key: "pc", kind: "pc", x: 100, y: 100, label: "PC" }),
          h(Block, { key: "b", x: 100, y: 400, w: 80, h: 40 }),
        ],
        WIDE_VIEW,
      ),
      WIDE_VIEW,
    )[0].el.props as { route: { y: number }[]; curve: { a: { y: number } } };
    expect(route[0].y).toBeCloseTo(name.y + name.h / 2);
    expect(curve.a.y).toBeCloseTo(name.y + name.h / 2);
  });

  it("free 로 적은 선은 물건이 가까이 있어도 적은 자리에 긋는다", () => {
    const axis = arrange(
      flatten(
        [
          h(Wire, { key: "w", from: { x: 100, y: 100 }, to: { x: 250, y: 100 }, free: true }),
          h(Block, { key: "b", x: 300, y: 100, w: 80, h: 40 }),
        ],
        WIDE_VIEW,
      ),
      WIDE_VIEW,
    )[0].el.props as { curve: { b: { x: number } } };
    expect(axis.curve.b.x).toBe(250);
  });

  it("비스듬히 놓인 두 물건은 위아래로 곧게 나와 곧게 들어가는 선으로 잇는다", () => {
    const high = box(100, 100, 80, 40);
    const low = box(400, 300, 80, 40);
    const curve = sway({ x: 100, y: 100 }, { x: 400, y: 300 }, 0, { solids: [high, low] }, true)!;
    expect(curve.out).toEqual({ x: 0, y: 1 });
    expect(curve.into).toEqual({ x: 0, y: 1 });
    expect([curve.a.x, curve.b.x]).toEqual([100, 400]);
    expect(curve.a.y).toBeGreaterThanOrEqual(120);
    expect(curve.b.y).toBeLessThan(280);
  });

  it("조금 어긋난 두 물건은 곧은 선 하나로 잇고, 장면이 고른 칸을 지킨다", () => {
    const wide = box(200, 100, 300, 40);
    const small = box(110, 220, 60, 40);
    const at = (x: number) =>
      sway({ x, y: 120 }, { x: 110, y: 200 }, 0, { solids: [wide, small] }, false)!;
    expect([at(96).a.x, at(96).b.x]).toEqual([96, 96]);
    expect(at(200).a.x).not.toBe(at(200).b.x);
    const pair = [box(200, 100, 300, 40), box(212, 220, 60, 40)];
    const both = sway({ x: 200, y: 120 }, { x: 212, y: 200 }, 0, { solids: pair }, false)!;
    expect([both.a.x, both.b.x]).toEqual([212, 212]);
  });

  it("상자는 굽은 선을 따라 가고, 장면이 적은 두 끝에서 떠나고 닿는다", () => {
    const high = box(100, 100, 80, 40);
    const low = box(400, 300, 80, 40);
    const [from, to] = [high, low].map(({ x, y }) => ({ x, y }));
    const track = trackOf(from, to, sway(from, to, 0, { solids: [high, low] }, true)!);
    const way = follow([from, to], [track]);
    expect(way[0]).toEqual(from);
    expect(way.at(-1)!.x).toBeCloseTo(400);
    expect(way.at(-1)!.y).toBeCloseTo(300);
    expect(way.length).toBeGreaterThan(10);
    // 가까운 선이 없으면 적은 대로 간다
    expect(follow([from, { x: 100, y: 500 }], [track])).toHaveLength(2);
  });

  it("가위표는 굽은 선 위에 얹는다", () => {
    const [cross] = arrange(
      flatten(
        [
          h(Wire, { key: "w", from: { x: 100, y: 100 }, to: { x: 400, y: 300 } }),
          h(Block, { key: "a", x: 100, y: 100, w: 80, h: 40 }),
          h(Block, { key: "b", x: 400, y: 300, w: 80, h: 40 }),
          h(Cross, { key: "x", x: 190, y: 160 }),
        ],
        WIDE_VIEW,
      ),
      WIDE_VIEW,
    ).slice(-1);
    const { x, y } = cross.el.props as { x: number; y: number };
    expect([x, y]).not.toEqual([190, 160]);
    expect(Math.hypot(x - 190, y - 160)).toBeLessThan(40);
  });

  it("먼저 그린 것을 넘어가는 선만 띄우고, 갈라지는 선과 스치는 선과 구역 안의 선은 띄우지 않는다", () => {
    const wire = (key: string, x1: number, y1: number, x2: number, y2: number) =>
      h(Wire, { key, from: { x: x1, y: y1 }, to: { x: x2, y: y2 }, free: true });
    const over = (...things: ReactElement[]) =>
      arrange(flatten(things, WIDE_VIEW), WIDE_VIEW).map(
        ({ el }) => (el.props as { over?: boolean }).over,
      );
    const across = wire("a", 100, 200, 300, 200);
    const upright = wire("b", 200, 100, 200, 300);
    expect(over(across, upright)).toEqual([false, true]);
    expect(over(across, wire("b", 100, 200, 300, 300))).toEqual([false, false]);
    expect(over(across, wire("b", 200, 200, 200, 300))).toEqual([false, false]);
    const zone = h(Zone, { key: "z", x: 200, y: 200, w: 300, h: 300 });
    expect(over(zone, across, upright)).toEqual([undefined, false, false]);
    const bar = (x: number) => h(Block, { key: "bar", x, y: 200, w: 100, h: 40 });
    expect(over(bar(220), upright)).toEqual([undefined, true]);
    expect(over(bar(250), upright)).toEqual([undefined, false]);
    expect(over(upright, bar(220))).toEqual([false, undefined]);
  });

  it("촉은 끝에 닿고 선은 촉 밑에서 끝난다", () => {
    const { head, line } = arrowhead(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      15,
    );
    expect(head.startsWith("M100 0 ")).toBe(true);
    expect(line[1].x).toBeCloseTo(88);
  });
});

describe("무대의 목록", () => {
  const actor = (key: string) => ({ key, el: h(Say, { x: 0, y: 0, text: key }) });

  it("조각과 장면 안 부품을 풀고, 도구가 아닌 것은 받지 않는다", () => {
    const Pair = ({ name }: { name: string }) =>
      h(Fragment, null, [
        h(Say, { key: "a", x: 0, y: 0, text: name }),
        h(Wire, { key: "b", from: { x: 0, y: 0 }, to: { x: 9, y: 0 } }),
      ]);
    const list = flatten(
      [h(Pair, { key: "p", name: "x" }), h(Pair, { key: "q", name: "y" })],
      WIDE_VIEW,
    );
    expect(list).toHaveLength(4);
    expect(new Set(list.map(({ key }) => key)).size).toBe(4);
    expect(() => flatten(h("rect"), WIDE_VIEW)).toThrow("장면 도구의 물건만");
  });

  it("남은 물건의 차례를 지키고, 새 물건은 제자리에 끼우고, 빠진 물건은 표시만 한다", () => {
    const next = merge(["a", "b", "c"].map(actor), ["c", "x", "a"].map(actor));
    expect(next.map(({ key, phase }) => key + (phase ? `:${phase}` : ""))).toEqual([
      "a",
      "b:out",
      "c",
      "x:in",
    ]);
  });

  it("다른 목록으로 옮겨 적은 물건은 앞 모습을 달고 새 자리에 놓인다", () => {
    const card = (x: number) => h(Block, { key: "card", x, y: 0, w: 40, h: 40 });
    const slot = h(Block, { key: "slot", x: 90, y: 0, w: 44, h: 44, tone: "ghost" });
    const list = (from: ReactElement[], to: ReactElement[]) =>
      flatten(h(Fragment, null, from, slot, to), WIDE_VIEW);
    const next = merge(list([card(10)], []), list([], [card(90)]));
    expect(
      next.map(({ name, phase, was }) => [name, phase, (was?.props as { x: number })?.x]),
    ).toEqual([
      ["$slot", undefined, undefined],
      ["$card", undefined, 10],
    ]);
  });
});

describe("움직임", () => {
  it("motion.ts 와 stage.css 의 시간과 곡선이 같다", () => {
    expect(css).toContain(`--move: calc(${MOVE}ms * var(--pace));`);
    expect(css).toContain(`--beat: calc(${BEAT}ms * var(--pace));`);
    expect(css).toContain(`--ease: cubic-bezier(${CURVE.join(", ")});`);
  });

  it("곡선은 0 에서 1 까지 뒤로 가지 않는다", () => {
    const values = Array.from({ length: 21 }, (_, i) => ease(i / 20));
    expect(values[0]).toBe(0);
    expect(values[20]).toBe(1);
    expect(values.every((v, i) => i === 0 || v >= values[i - 1])).toBe(true);
  });

  it("두 끝이 서로 바뀐 선은 제자리에서 방향만 바뀌고, 따라가는 선은 그대로 이어 간다", () => {
    const line = [100, 20, 100, 80, 240, 80];
    // 화살촉 앞에서 자른 만큼은 다르다
    expect(nearerEnds(line, [234, 80, 100, 80, 100, 26])).toEqual([240, 80, 100, 80, 100, 20]);
    expect(nearerEnds(line, [130, 40, 130, 100, 270, 100])).toBe(line);
    // 한쪽 끝만 다른 물건으로 옮겨 간 선
    expect(nearerEnds([530, 300, 610, 220], [530, 300, 610, 390])).toEqual([530, 300, 610, 220]);
  });
});
