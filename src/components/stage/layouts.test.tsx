import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import {
  Bars,
  Block,
  Card,
  Cards,
  Cells,
  Chips,
  Cross,
  Device,
  Ladder,
  Lineup,
  Pill,
  Places,
  Pointer,
  Rooms,
  Say,
  Seats,
  Timeline,
  Waterfall,
  Wire,
  Zone,
  barSpan,
  barsHeight,
  cellSpots,
  cover,
  lay,
  timelineHeight,
  waterfallHeight,
  type Bar,
  type Road,
  type Run,
  type StageView,
  type Trip,
} from "./index";
import { flatten } from "./stage";
import { NARROW_VIEW, SAFE, VIEWS, WIDE_VIEW } from "./view";

interface Placed {
  key: string;
  type: unknown;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  label?: string;
  tone?: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

/** 배치가 무대에 놓는 물건들 */
const placed = (scene: ReactElement, view: StageView) =>
  flatten(scene, view).map(
    ({ key, el }) => ({ key, type: el.type, ...(el.props as object) }) as Placed,
  );
const only = (list: readonly Placed[], type: unknown) => list.filter((one) => one.type === type);
const near = (list: readonly number[]) => list.map((n) => Math.round(n * 10) / 10);

/** 놓인 상자와 구역이 모두 무대의 안쪽에 있다 */
function insideOf(list: readonly Placed[], view: StageView) {
  const edge = view.narrow ? SAFE.narrow : SAFE.wide;
  for (const { x, w, key } of list.filter((one) => one.w)) {
    expect(x - w / 2, key).toBeGreaterThanOrEqual(edge - 0.1);
    expect(x + w / 2, key).toBeLessThanOrEqual(view.w - edge + 0.1);
  }
}

describe("Chips: 알약 줄", () => {
  const texts = ["시각 3", "m 의 주인 T1", "줄 선 스레드 둘", "기다림 합 0 + 1 + 1 + 2 = 4"];
  const row = (items: string[], view: StageView) =>
    placed(<Chips y={60} items={items.map((text) => ({ id: text, text }))} />, view);

  it("줄의 가운데가 무대의 가운데이고, 빠진 알약의 자리는 남기지 않는다", () => {
    const one = placed(
      <Chips y={60} items={[{ id: "a", text: "하나" }, false, null]} />,
      WIDE_VIEW,
    );
    expect(one.map(({ x, y }) => [x, y])).toEqual([[480, 60]]);
    expect(row(texts, WIDE_VIEW)).toHaveLength(4);
  });

  it("좁은 화면에서 넘치면 모두 같은 크기로 줄인다", () => {
    const sizes = (view: StageView) =>
      new Set(row(texts, view).map((one) => (one as unknown as { size: number }).size));
    expect([...sizes(WIDE_VIEW)]).toEqual([19]);
    const [small, ...rest] = sizes(NARROW_VIEW);
    expect(rest).toHaveLength(0);
    expect(small).toBeLessThan(13);
    expect(small).toBeGreaterThanOrEqual(12);
  });
});

describe("Lineup: 한 줄로 선 장비와 상자", () => {
  const items = [
    { id: "a", kind: "pc" as const, label: "A" },
    { id: "r", kind: "router" as const, label: "R" },
    { id: "b", kind: "server" as const, label: "B" },
  ];
  const line = (roads: Road[], parcel?: Parameters<typeof Lineup>[0]["parcel"], view = WIDE_VIEW) =>
    placed(<Lineup items={items} roads={roads} parcel={parcel} />, view);

  it("길은 물건보다 먼저 놓고, 적은 쪽으로 흐른다", () => {
    const list = line([{ from: "b", to: "r", active: true }]);
    const [wire] = only(list, Wire);
    const at = Object.fromEntries(only(list, Device).map(({ key, x }) => [key, x]));
    const xs = Object.values(at);
    expect(list.indexOf(wire)).toBeLessThan(list.indexOf(only(list, Device)[0]));
    expect(wire.from.x).toBe(xs[2]);
    expect(wire.to.x).toBe(xs[1]);
  });

  it("조각이 없는 단계에도 자리를 비워 두어 장비가 움직이지 않는다", () => {
    const y = (parcel: Parameters<typeof line>[1]) => only(line([], parcel), Device)[0].y;
    expect(y(null)).toBe(y({ at: "r", label: "SYN" }));
    expect(y(undefined)).not.toBe(y(null));
  });

  it("조각은 두 장비의 사이에 놓이고 무대를 넘지 않는다", () => {
    for (const view of VIEWS) {
      const list = line([], { at: ["r", "b"], label: "SYN", sub: "seq 1" }, view);
      const [slip] = only(list, Block);
      const [, r, b] = only(list, Device).map(({ x }) => x);
      expect(slip.x).toBeGreaterThan(r - 1);
      expect(slip.x).toBeLessThan(b);
      insideOf([slip], view);
    }
  });

  it("사이의 상자 뒤로 지나가는 길은 좁은 화면에서도 몸통이 보일 만큼 벌린다", () => {
    const list = placed(
      <Lineup
        items={[items[0], { id: "box", label: "PUT", lift: true }, items[2]]}
        roads={[{ from: "a", to: "b", active: true }]}
      />,
      NARROW_VIEW,
    );
    const [box] = only(list, Block);
    const [, server] = only(list, Device) as unknown as { x: number; size: number }[];
    expect(server.x - server.size / 2 - (box.x + box.w / 2)).toBeGreaterThanOrEqual(26);
  });

  it("막힌 길에는 가위표를 찍고, 없는 이름을 가리키면 멈춘다", () => {
    expect(only(line([{ from: "a", to: "r", blocked: true }]), Cross)).toHaveLength(1);
    expect(() => line([{ from: "a", to: "없음" }])).toThrow("없음");
  });
});

describe("Cards: 견주는 카드", () => {
  const cards = ["LRU", "FIFO"].map((title) => ({
    id: title,
    title,
    rows: [{ name: "쫓음", value: title === "LRU" ? "3" : "4" }],
  }));

  it("넓은 화면에서는 나란히, 좁은 화면에서는 위아래로 놓는다", () => {
    const at = (view: StageView) => only(placed(<Cards cards={cards} />, view), Card);
    const [a, b] = at(WIDE_VIEW);
    expect([a.y, a.x < b.x]).toEqual([b.y, true]);
    const [c, d] = at(NARROW_VIEW);
    expect([c.x, c.y < d.y]).toEqual([d.x, true]);
  });

  it("결론은 맨 아래 알약이다", () => {
    const list = placed(<Cards cards={cards} verdict="LRU 가 하나 적다" tone="done" />, WIDE_VIEW);
    const [pill] = only(list, Pill);
    expect([pill.text, pill.tone]).toEqual(["LRU 가 하나 적다", "done"]);
    expect(pill.y).toBeGreaterThan(Math.max(...only(list, Card).map(({ y }) => y)));
  });
});

describe("Rooms: 이름 붙은 방과 상자", () => {
  const rooms = [
    { label: "프로그램", boxes: [{ id: "p", label: "P1" }] },
    {
      label: "커널",
      boxes: [
        { id: "f", label: "inode 9" },
        { id: "g", label: "inode 14", gone: true },
      ],
    },
  ];

  it("상자는 제 방 안에 들고, 선은 상자의 이름으로 잇는다", () => {
    for (const view of VIEWS) {
      const list = placed(<Rooms rooms={rooms} links={[{ from: "p", to: "f" }, false]} />, view);
      const zones = only(list, Zone);
      const boxes = only(list, Block);
      expect([zones.length, boxes.length, only(list, Wire).length]).toEqual([2, 3, 1]);
      insideOf(zones, view);
      for (const { x, y, w, h } of boxes)
        expect(
          zones.some(
            (z) => Math.abs(x - z.x) + w / 2 <= z.w / 2 && Math.abs(y - z.y) + h / 2 <= z.h / 2,
          ),
        ).toBe(true);
    }
  });

  it("없어진 것에는 가위표를 찍는다", () => {
    expect(only(placed(<Rooms rooms={rooms} />, WIDE_VIEW), Cross)).toHaveLength(1);
  });
});

describe("Places: 자리에서 자리로", () => {
  const room = (things: string[]) => (
    <Places
      chips={[{ id: "owner", text: "주인" }]}
      rows={[
        [
          { label: "밖", things: [{ id: "T9", label: "T9" }] },
          { label: "방", seats: 1, things: things.map((id) => ({ id, label: id })) },
        ],
      ]}
    />
  );

  it("주인이 없어도 자리는 점선으로 남고, 상자가 앉으면 그 위를 덮는다", () => {
    const ghosts = (things: string[]) =>
      only(placed(room(things), WIDE_VIEW), Block).filter(({ tone }) => tone === "ghost");
    const [empty] = ghosts([]);
    const list = only(placed(room(["T1"]), WIDE_VIEW), Block);
    const owner = list.find(({ label }) => label === "T1");
    expect(ghosts(["T1"])).toHaveLength(1);
    expect([owner?.x, owner?.y, owner?.w, owner?.h]).toEqual([empty.x, empty.y, empty.w, empty.h]);
  });

  it("상자의 key 는 어느 자리에 있든 같다: 그래야 이어서 옮겨 간다", () => {
    const keyOf = (things: string[], id: string) =>
      placed(room(things), WIDE_VIEW).find(({ label }) => label === id)?.key;
    expect(keyOf(["T1"], "T9")).toBe(keyOf([], "T9"));
  });
});

describe("Timeline 과 Seats: 스케줄러의 시간 줄과 방", () => {
  const cells = Array.from({ length: 20 }, (_, i) =>
    i < 3 ? { label: "A", tone: "active" as const } : null,
  );

  it("칸이 많으면 무대에 맞게 줄이고, 눈금은 한 칸의 시간을 곱해 적는다", () => {
    for (const view of VIEWS) {
      const list = placed(
        <Timeline
          top={40}
          cell={[60, 30]}
          unit={50}
          lanes={[{ id: "cpu", name: "CPU", cells }]}
          marks={[0, 20]}
          now={20}
        />,
        view,
      );
      insideOf(only(list, Zone), view);
      expect(only(list, Block)).toHaveLength(3);
      expect(only(list, Say).map(({ text }) => text)).toEqual(["CPU", "0", "1000"]);
    }
    expect(timelineHeight(WIDE_VIEW, 3)).toBeGreaterThan(timelineHeight(WIDE_VIEW, 1));
  });

  it("앉을 상자가 많으면 방이 넓어지고, 알약은 상자를 따라 옮겨 간다", () => {
    const seats = (n: number, on: string | null) =>
      placed(
        <Seats
          y={200}
          h={150}
          tag={{ on, text: "잠금", tone: "violet" }}
          rooms={[
            { id: "cpu", label: "CPU", w: [100, 60], boxes: [{ id: "H", label: "H" }] },
            {
              id: "ready",
              label: "준비",
              w: [100, 60],
              seats: n,
              boxes: [
                { id: "L", label: "L" },
                { id: "M", label: "M" },
              ],
            },
          ]}
        />,
        WIDE_VIEW,
      );
    expect(only(seats(4, null), Zone)[1].w).toBeGreaterThan(only(seats(2, null), Zone)[1].w);
    expect(only(seats(2, null), Pill)).toHaveLength(0);
    for (const id of ["H", "M"]) {
      const list = seats(2, id);
      const box = only(list, Block).find(({ label }) => label === id);
      expect(near([only(list, Pill)[0].x])).toEqual(near([box?.x ?? NaN]));
    }
  });
});

describe("lay: 폭이 다른 것들을 한 줄에", () => {
  it("줄의 가운데가 center 이고, 이웃 사이의 틈은 적은 대로다", () => {
    const row = lay(100, [20, 40, 10], [5, 15]);
    expect(row.map(({ w }) => w)).toEqual([20, 40, 10]);
    expect(row[0].x - 10 + (row[2].x + 5)).toBe(200);
    expect(row[1].x - 20 - (row[0].x + 10)).toBe(5);
    expect(row[2].x - 5 - (row[1].x + 20)).toBe(15);
    expect(lay(0, [10], 8)).toEqual([{ x: 0, w: 10 }]);
  });
});

describe("Cells: 바이트와 비트의 칸 줄", () => {
  const row = {
    x: 200,
    w: 20,
    near: 4,
    apart: 10,
    cells: [
      { id: "length", label: "03" },
      { id: "K", label: "4B", group: 1, foot: "K" },
      { id: "i", label: "69", group: 1, w: 30 },
    ],
  };
  const spots = cellSpots(row);
  const left = (i: number) => spots[i].x - spots[i].w / 2;
  const right = (i: number) => spots[i].x + spots[i].w / 2;

  it("같은 묶음은 near, 묶음이 바뀌는 곳은 apart 만큼 떨어지고, x 는 줄의 가운데나 왼쪽 끝이다", () => {
    expect([left(1) - right(0), left(2) - right(1)]).toEqual([10, 4]);
    expect(left(0) + right(2)).toBe(400);
    const [first] = cellSpots({ ...row, start: true });
    expect(first.x - first.w / 2).toBe(200);
    expect(cover(spots, 1, 2)).toEqual({ x: (left(1) + right(2)) / 2, w: 54 });
  });

  it("칸은 제 이름을 key 로 갖고, 밑 글자는 제 칸의 가운데 아래에 놓인다", () => {
    const list = placed(<Cells id="row" {...row} y={100} h={40} size={18} />, WIDE_VIEW);
    expect(only(list, Block).map(({ key, x }) => [key.split("$").pop(), x])).toEqual(
      row.cells.map(({ id }, i) => [`row-${id}`, spots[i].x]),
    );
    const [foot, ...rest] = only(list, Say);
    expect(rest).toHaveLength(0);
    expect(foot).toMatchObject({ x: spots[1].x, text: "K" });
    expect(foot.y).toBeGreaterThan(120);
  });
});

describe("Ladder: 주고받는 말을 시간 순서로", () => {
  const ask: Trip = {
    id: "ask",
    to: "web",
    from: 100,
    until: 260,
    work: { ms: 60, label: "앱 60 ms" },
    label: "요청",
    tone: "active",
    now: true,
  };
  const draw = (trips: readonly Trip[], start = 0) =>
    placed(
      <Ladder
        me="me"
        posts={[
          { id: "me", kind: "pc", label: "나", x: 200 },
          { id: "web", kind: "server", label: "서버", x: 600 },
          { id: "dns", kind: "server", label: "DNS", x: 60, until: 80 },
        ]}
        trips={trips}
        top={100}
        scale={0.5}
        start={start}
        end={300}
      />,
      WIDE_VIEW,
    );
  const wires = (list: readonly Placed[], id: string) =>
    only(list, Wire).filter(({ key }) => key.includes(`$${id}-`));

  it("가는 말은 떠난 때에, 오는 답은 상대가 일을 마친 때에 시작한다", () => {
    const list = draw([ask]);
    const [go, back] = wires(list, "ask");
    expect([go.from, go.to]).toEqual([
      { x: 200, y: 150 },
      { x: 600, y: 175 },
    ]);
    expect([back.from, back.to]).toEqual([
      { x: 600, y: 205 },
      { x: 200, y: 230 },
    ]);
    const [work] = only(list, Block);
    expect([work.x, work.y, work.h]).toEqual([600, 190, 30]);
  });

  it("줄의 처음 시각을 주면 그 시각이 맨 위에 온다", () => {
    const list = draw([ask], 100);
    expect(wires(list, "ask")[0].from).toEqual({ x: 200, y: 100 });
    expect(only(list, Say).map(({ text }) => text)).toContain("100 ms");
  });

  it("상대의 줄은 적은 시각에서 끝나고, 왼쪽 상대의 시각은 한 줄 내려 적는다", () => {
    const list = draw([{ id: "name", to: "dns", from: 0, until: 80, label: "이름", tone: "teal" }]);
    const post = only(list, Wire).find(({ key }) => key.includes("post-dns"))!;
    expect(post.to).toEqual({ x: 60, y: 140 });
    const time = only(list, Say).find(({ text }) => text === "80 ms")!;
    expect(time.y).toBeGreaterThan(140);
  });
});

describe("Waterfall: 언제 시작해 언제 끝났는지를 막대로", () => {
  const css: Run = {
    id: "css",
    name: "site.css",
    bars: [{ id: "get", from: 100, until: 200, tone: "active", label: "받기" }],
  };
  const draw = (
    rows: readonly Run[],
    more: { now?: number; clock?: (at: number) => string } = {},
  ) =>
    placed(
      <Waterfall top={100} rows={rows} end={400} ticks={[0, 200, 400]} {...more} />,
      WIDE_VIEW,
    );
  const at = (list: readonly Placed[], text: string) =>
    only(list, Say).find((one) => one.text === text)!.x;

  it("막대는 제 시각의 눈금 사이에 놓이고, 이름은 그 왼쪽에 적힌다", () => {
    const list = draw([css]);
    const [bar] = only(list, Block);
    const px = (at(list, "400") - at(list, "0")) / 400;
    expect(bar.x - bar.w / 2).toBeCloseTo(at(list, "0") + 100 * px, -1);
    expect(bar.x + bar.w / 2).toBeCloseTo(at(list, "200"), -1);
    expect(at(list, "site.css")).toBeLessThan(at(list, "0"));
    expect(bar.label).toBe("받기");
  });

  it("아주 짧은 막대도 보일 만큼 넓히고, 이어지는 막대는 겹치지 않는다. 글이 안 들어가면 비운다", () => {
    const list = draw([
      {
        ...css,
        bars: [
          { id: "ask", from: 0, until: 2, tone: "teal", label: "묻기" },
          { id: "get", from: 2, until: 200, tone: "active", label: "받기" },
        ],
      },
    ]);
    const [ask, get] = only(list, Block);
    expect(ask.w).toBe(9);
    expect(ask.label).toBeUndefined();
    expect(get.x - get.w / 2).toBeGreaterThanOrEqual(ask.x + ask.w / 2 + 3);
    expect(get.label).toBe("받기");
  });

  it("지금 시각은 줄들을 가로지르는 선과 이름표로 보여 준다", () => {
    const list = draw([css], { now: 200, clock: (ms) => `${ms / 100}초` });
    const [line] = only(list, Wire);
    expect(line.from.x).toBeCloseTo(at(list, "200"), 5);
    expect(line.to.x).toBe(line.from.x);
    expect(only(list, Pointer).map(({ label }) => label)).toEqual(["2초"]);
    expect(only(draw([css]), Pointer)).toHaveLength(0);
  });

  it("이름이 없으면 줄이 무대의 가운데에 온다. 줄이 많거나 좁은 화면이면 낮아진다", () => {
    const bare = draw([{ ...css, name: "" }]);
    expect(at(bare, "0") + at(bare, "400")).toBeCloseTo(960, 5);
    insideOf(bare, WIDE_VIEW);
    expect(waterfallHeight(WIDE_VIEW, 6) / 6).toBeLessThan(waterfallHeight(WIDE_VIEW, 2) / 2);
    expect(waterfallHeight(NARROW_VIEW, 4)).toBeLessThan(waterfallHeight(WIDE_VIEW, 4));
    expect(waterfallHeight(WIDE_VIEW, 4, { now: false })).toBe(waterfallHeight(WIDE_VIEW, 4) - 48);
  });
});

describe("Bars: 길이로 견주는 막대 줄", () => {
  const shape = { size: 20, full: 40, widest: { name: "느린 컴퓨터", note: "40 ns" } };
  const row = (id: string, parts: Bar["parts"], note = ""): Bar => ({ id, name: id, parts, note });
  const draw = (rows: readonly Bar[], view = WIDE_VIEW, mark?: { at: number; label: string }) =>
    placed(<Bars id="t" top={100} h={30} {...shape} rows={rows} mark={mark} />, view);
  const ends = (one: Placed) => [one.x - one.w / 2, one.x + one.w / 2];

  it("줄을 가득 채우는 크기에 견준 길이로 그리고, 이름과 값은 막대를 밀지 않는다", () => {
    for (const view of VIEWS) {
      const rows = [
        row("a", [{ size: 40, tone: "active" }]),
        row("b", [{ size: 10, tone: "done" }]),
      ];
      const { left, right, px } = barSpan({ ...shape, rows }, view);
      const [a, b] = only(draw(rows, view), Block);
      expect(near(ends(a))).toEqual(near([left, right - view.pick(3, 2.2)]));
      expect(near(ends(b))).toEqual(near([left, left + 10 * px - view.pick(3, 2.2)]));
      // 값이 아직 없는 단계에도 같은 자리에서 시작한다
      const later = draw([row("a", [{ size: 40, tone: "active" }], "40 ns"), rows[1]], view);
      expect(only(later, Block)[0].x).toBeCloseTo(a.x, 5);
      insideOf(later, view);
    }
  });

  it("이어 붙인 조각은 고른 틈으로 떨어지고, 아주 짧은 조각도 보이며 줄을 넘지 않는다", () => {
    const rows = [
      row("a", [
        { id: "x", size: 39.8, tone: "violet" },
        { id: "y", size: 0.1, tone: "teal" },
        { id: "z", size: 0.1, tone: "idle" },
      ]),
    ];
    for (const view of VIEWS) {
      const { right } = barSpan({ ...shape, rows }, view);
      const [x, y, z] = only(draw(rows, view), Block);
      const apart = view.pick(3, 2.2);
      expect(ends(y)[0] - ends(x)[1]).toBeCloseTo(apart, 5);
      expect(ends(z)[0] - ends(y)[1]).toBeCloseTo(apart, 5);
      expect([y.w, z.w]).toEqual([view.pick(4, 2.2), view.pick(4, 2.2)]);
      expect(ends(z)[1]).toBeLessThanOrEqual(right);
    }
  });

  it("세로선에서 조각을 나누면 선이 틈의 가운데에 온다", () => {
    const rows = [
      row("a", [
        { id: "under", size: 25, tone: "active" },
        { id: "over", size: 10, tone: "focus" },
      ]),
      row("b", [{ size: 20, tone: "active" }]),
    ];
    const list = draw(rows, WIDE_VIEW, { at: 25, label: "1초" });
    const [line] = only(list, Wire);
    const [under, over] = only(list, Block);
    expect(line.from.x).toBe(line.to.x);
    expect(line.from.x).toBeCloseTo((ends(under)[1] + ends(over)[0]) / 2, 5);
    expect(line.from.y).toBeLessThan(100);
    expect(line.to.y).toBeGreaterThan(100 + barsHeight(2, 30));
    expect(only(list, Say).map((one) => one.text)).toContain("1초");
  });

  it("줄을 옮겨 다니는 조각은 어느 줄에 있든 key 가 같고, 글은 들어갈 때만 적는다", () => {
    const piece = { roams: "p", size: 5, tone: "focus", label: "8" } as const;
    const before = only(draw([row("a", [piece]), row("b", [])]), Block);
    const after = only(draw([row("a", []), row("b", [piece])]), Block);
    expect(after[0].key).toBe(before[0].key);
    expect(after[0].y).toBeGreaterThan(before[0].y);
    expect(before[0].label).toBe("8");
    expect(only(draw([row("a", [{ ...piece, size: 0.5 }])]), Block)[0].label).toBeUndefined();
  });
});
