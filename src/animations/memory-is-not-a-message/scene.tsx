"use client";

// 메모리의 모습을 그대로 보내면 (NET-027): 주소가 든 칸을 베껴 보내고, 틈과 차례가 다른 두 메모리를 견주고, 약속한 차례로 적어 읽는다.
// 주황은 자료를 찾는 데 쓰는 수(주소, 길이), 파랑은 이름의 글자, 청록은 나이, 보라는 점수, 점선은 비운 칸이다.
import {
  Block,
  Card,
  Cells,
  Say,
  Wire,
  Zone,
  cellSpots,
  cover,
  lay,
  scene,
  type Cell,
  type StageView,
  type Tone,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  AGE,
  FIELDS,
  HERE,
  NAME,
  OTHER,
  PARTS,
  THERE,
  agreed,
  describe,
  memoryOf,
  partBytes,
  readField,
  scenarios,
  type AddressState,
  type AgreeState,
  type LayoutState,
  type Part,
  type Slot,
} from "./frames";

function drawAddress(s: AddressState, v: StageView, ko: boolean) {
  const zone = { w: v.pick(420, 376), h: v.pick(430, 212) };
  const sides = [
    { id: "here", x: v.pick(250, v.cx), y: v.pick(v.cy, 120) },
    { id: "there", x: v.pick(710, v.cx), y: v.pick(v.cy, 340) },
  ];
  const cell = { w: v.pick(108, 74), h: v.pick(74, 42), size: v.pick(28, 18) };
  const letter = { ...cell, w: v.pick(74, 50) };
  /** 구역의 가운데에서 잰 높이: 칸 이름, 자료, 메모리 */
  const at = v.pick(
    { name: -138, record: -84, memory: 100 },
    { name: -66, record: -34, memory: 54 },
  );
  const record = (x: number) => cellSpots({ x, w: cell.w, near: 4, cells: [{}, {}] });
  const memory = (x: number) => cellSpots({ x, w: letter.w, near: 4, cells: [{}, {}, {}] });
  const rebuilt = s.at === "rebuilt";
  const letters = [...NAME];
  return (
    <>
      {sides.map(({ id, x, y }, i) => {
        const mine = i === 0;
        const arrived = mine || s.at !== "here";
        const address = mine ? HERE : rebuilt ? THERE : HERE;
        const good = mine || rebuilt;
        const spots = memory(x);
        const follow = mine || s.at === "followed" || rebuilt;
        const road: Tone = mine ? "focus" : good ? "done" : "danger";
        return [
          <Zone
            key={`zone-${id}`}
            x={x}
            y={y}
            {...zone}
            label={mine ? (ko ? "보내는 쪽" : "sender") : ko ? "받는 쪽" : "receiver"}
          />,
          ...(follow
            ? [
                <Wire
                  key={`road-${id}-${address}`}
                  from={{ x: spots[0].x, y: y + at.record + cell.h / 2 + v.pick(8, 5) }}
                  to={{ x: spots[0].x, y: y + at.memory - cell.h / 2 - v.pick(8, 5) }}
                  arrow
                  free
                  tone={road}
                  active
                />,
              ]
            : []),
          ...(arrived
            ? [
                ...record(x).map((spot, k) => (
                  <Say
                    key={`name-${id}-${k}`}
                    x={spot.x}
                    y={y + at.name}
                    text={k ? (ko ? "나이" : "age") : ko ? "이름" : "name"}
                    size={v.pick(19, 13)}
                    dim
                  />
                )),
                <Cells
                  key={`record-${id}`}
                  id="cell"
                  x={x}
                  y={y + at.record}
                  {...cell}
                  cells={[
                    {
                      id: `name-${address}`,
                      label: String(address),
                      tone: "focus",
                      lift: !mine,
                      from:
                        mine || rebuilt
                          ? undefined
                          : { x: record(sides[0].x)[0].x, y: sides[0].y + at.record },
                    },
                    {
                      id: "age",
                      label: String(AGE),
                      tone: "teal",
                      from: mine
                        ? undefined
                        : { x: record(sides[0].x)[1].x, y: sides[0].y + at.record },
                    },
                  ]}
                />,
              ]
            : []),
          <Cells
            key={`memory-${id}-${address}`}
            id="byte"
            x={x}
            y={y + at.memory}
            {...letter}
            cells={letters.map((c, k): Cell =>
              good
                ? {
                    label: c,
                    tone: "active",
                    lift: rebuilt && !mine,
                    from: mine
                      ? undefined
                      : { x: memory(sides[0].x)[k].x, y: sides[0].y + at.memory },
                  }
                : { label: hex(OTHER[k]), tone: s.at === "followed" ? "danger" : "idle" },
            )}
          />,
          <Say
            key={`where-${id}-${address}`}
            x={spots[0].x - letter.w / 2}
            y={y + at.memory + letter.h / 2 + v.pick(22, 14)}
            text={ko ? `${address}번지` : `address ${address}`}
            size={v.pick(19, 13)}
            anchor="start"
            dim
          />,
        ];
      })}
    </>
  );
}

const FIELD_TONES = ["teal", "violet", "active"] as const;
const slotCells = (slots: readonly Slot[], lift?: number): Cell[] =>
  slots.map(({ field, byte }) =>
    field === null
      ? { label: "", tone: "ghost" }
      : { label: hex(byte), tone: FIELD_TONES[field], lift: field === lift },
  );

function drawLayout(s: LayoutState, v: StageView, ko: boolean) {
  const y = v.pick(
    { values: 92, one: 232, two: 376, said: 474 },
    { values: 60, one: 168, two: 282, said: 372 },
  );
  const cell = { w: v.pick(64, 28), near: v.pick(5, 3), h: v.pick(66, 44), size: v.pick(26, 14.5) };
  const small = v.pick(19, 13);
  const names = ko ? ["나이", "점수", "모둠"] : ["age", "score", "team"];
  const heads = lay(v.cx, [v.pick(150, 96), v.pick(230, 130), v.pick(150, 96)], v.pick(18, 10));
  const last = s.at === "agreed";
  const rows = [
    {
      id: "one",
      slots: memoryOf("little"),
      y: y.one,
      name: ko ? "한 컴퓨터의 메모리" : "memory of one computer",
      on: s.at !== "values",
    },
    s.at === "mixed"
      ? {
          id: "took",
          slots: memoryOf("little"),
          y: y.two,
          name: ko ? "다른 컴퓨터가 받은 그대로" : "taken in as it is by the other",
          on: true,
        }
      : {
          id: "two",
          slots: memoryOf("big"),
          y: y.two,
          name: ko ? "다른 컴퓨터의 메모리" : "memory of another computer",
          on: s.at === "two",
        },
  ];
  const shape = { x: v.cx, w: cell.w, near: cell.near };
  const spots = cellSpots({ ...shape, cells: rows[0].slots.map(() => ({})) });
  const score = cover(spots, 4, 7);
  const six = { ...cell, w: v.pick(84, 50), near: v.pick(6, 4), size: v.pick(32, 20) };
  const sixSpots = cellSpots({
    x: v.cx,
    w: six.w,
    near: six.near,
    cells: agreed().map(() => ({})),
  });
  const outs = lay(v.cx, [v.pick(300, 178), v.pick(300, 178)], v.pick(60, 16));
  const wrong = readField(memoryOf("little"), 1, "big");
  return (
    <>
      {FIELDS.map((f, i) => (
        <Block
          key={`value-${f.id}`}
          {...heads[i]}
          y={y.values}
          h={v.pick(74, 52)}
          size={v.pick(28, 18)}
          label={String(f.value)}
          sub={names[i]}
          tone={FIELD_TONES[i]}
        />
      ))}
      {last ? (
        <>
          {outs.map(({ x }, i) => (
            <Wire
              key={`out-wire-${i}`}
              from={{ x: cover(sixSpots, 1, 4).x, y: y.one + cell.h / 2 + 6 }}
              to={{ x, y: y.two - v.pick(50, 36) }}
              arrow
              free
              tone="done"
              active
            />
          ))}
          <Say
            key="agreed-name"
            x={sixSpots[0].x - six.w / 2}
            y={y.one - v.pick(54, 36)}
            text={ko ? "약속한 모습" : "the agreed form"}
            size={small}
            anchor="start"
          />
          <Cells
            key="agreed"
            id="agreed"
            x={v.cx}
            y={y.one}
            {...six}
            cells={slotCells(agreed(), 1)}
          />
          {outs.map(({ x, w }, i) => (
            <Block
              key={`out-${i}`}
              x={x}
              y={y.two}
              w={w}
              h={v.pick(84, 60)}
              size={v.pick(32, 20)}
              label={String(readField(agreed(), 1, "big"))}
              sub={
                i
                  ? ko
                    ? "다른 컴퓨터가 읽은 점수"
                    : "score, other computer"
                  : ko
                    ? "한 컴퓨터가 읽은 점수"
                    : "score, one computer"
              }
              tone="done"
            />
          ))}
        </>
      ) : (
        rows
          .filter(({ on }) => on)
          .map(({ id, slots, y: top, name }) => [
            <Say
              key={`name-${id}`}
              x={spots[0].x - cell.w / 2}
              y={top - v.pick(54, 36)}
              text={name}
              size={small}
              anchor="start"
            />,
            <Cells
              key={id}
              id={id}
              x={v.cx}
              y={top}
              {...cell}
              cells={slotCells(slots, id === "one" ? undefined : 1)}
            />,
          ])
      )}
      {s.at === "mixed" ? (
        <Block
          key="wrong"
          x={score.x}
          y={y.said}
          w={v.pick(330, 206)}
          h={v.pick(62, 48)}
          size={v.pick(26, 17)}
          label={String(wrong)}
          sub={ko ? "읽은 점수" : "score as read"}
          tone="danger"
        />
      ) : null}
    </>
  );
}

const PART_TONES: Record<Part, Tone> = { length: "focus", name: "active", age: "teal" };

function drawAgree(s: AgreeState, v: StageView, ko: boolean) {
  const y = v.pick(
    { part: 196, bytes: 256, send: v.cy, take: v.cy },
    { part: 178, bytes: 222, send: 76, take: 376 },
  );
  const card = { w: v.pick(214, 220), size: v.pick(21, 15) };
  const ends = v.pick([152, 808], [v.cx, v.cx]);
  const cell = { w: v.pick(58, 46), near: v.pick(5, 4), apart: v.pick(18, 16), h: v.pick(68, 48) };
  const groups = PARTS.flatMap((part, group) =>
    partBytes(part).map((byte) => ({ part, group, byte })),
  );
  const spots = cellSpots({ x: v.cx, ...cell, cells: groups });
  const names: Record<Part, string> = ko
    ? { length: "길이", name: "이름", age: "나이" }
    : { length: "length", name: "name", age: "age" };
  const has = (part: Part, n: number) => PARTS.indexOf(part) < n;
  const done = s.read === PARTS.length;
  const row = (n: number, tone?: "active" | "teal") => [
    {
      name: names.name,
      value: has("name", n) ? NAME : "?",
      tone: tone && has("name", n) ? ("active" as const) : undefined,
    },
    {
      name: names.age,
      value: has("age", n) ? String(AGE) : "?",
      tone: tone && has("age", n) ? ("teal" as const) : undefined,
    },
  ];
  const [left, right] = [spots[0].x - cell.w / 2, spots[spots.length - 1].x + cell.w / 2];
  const flow = (from: boolean) =>
    v.narrow
      ? from
        ? { from: { x: v.cx, y: y.send + 46 }, to: { x: v.cx, y: y.part - 16 } }
        : { from: { x: v.cx, y: y.bytes + 54 }, to: { x: v.cx, y: y.take - 48 } }
      : from
        ? { from: { x: ends[0] + card.w / 2 + 6, y: y.bytes }, to: { x: left - 8, y: y.bytes } }
        : { from: { x: right + 8, y: y.bytes }, to: { x: ends[1] - card.w / 2 - 6, y: y.bytes } };
  return (
    <>
      {s.written ? (
        <Wire key="write" {...flow(true)} arrow free tone="focus" active={!s.read} />
      ) : null}
      {s.read ? <Wire key="take" {...flow(false)} arrow free tone="done" active /> : null}
      <Card
        key="sender"
        x={ends[0]}
        y={y.send}
        {...card}
        title={ko ? "보내는 쪽" : "sender"}
        rows={row(PARTS.length, "active")}
      />
      {PARTS.map((part, group) => {
        const mine = groups.flatMap((g, i) => (g.group === group ? [i] : []));
        return (
          <Say
            key={`part-${part}`}
            x={cover(spots, mine[0], mine[mine.length - 1]).x}
            y={y.part}
            text={names[part]}
            size={v.pick(20, 14)}
          />
        );
      })}
      <Cells
        key="wire"
        id="wire"
        x={v.cx}
        y={y.bytes}
        {...cell}
        size={v.pick(26, 19)}
        cells={groups.map(({ part, group, byte }) =>
          has(part, s.written)
            ? {
                group,
                label: hex(byte),
                tone: PART_TONES[part],
                lift: s.read ? has(part, s.read) && !done : false,
                foot: part === "name" ? String.fromCharCode(byte) : String(byte),
              }
            : { group, label: "", tone: "ghost" as const },
        )}
      />
      <Card
        key="receiver"
        x={ends[1]}
        y={y.take}
        {...card}
        title={ko ? "받는 쪽" : "receiver"}
        rows={row(s.read, "active")}
        tone={done ? "done" : "dark"}
      />
    </>
  );
}

export default scene(
  { ko: "메모리의 모습과 약속한 모습", en: "Memory and the agreed form" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "address"
      ? drawAddress(s, v, ko)
      : s.kind === "layout"
        ? drawLayout(s, v, ko)
        : drawAgree(s, v, ko),
);
