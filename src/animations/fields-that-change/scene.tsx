"use client";

// 약속이 바뀌어도 읽히게 (NET-027): 자리로만 적은 바이트, 번호표를 붙인 칸, 번호를 다시 쓴 약속을 읽는 쪽에서 본다.
// 파랑은 이름, 청록은 나이, 보라는 도시, 회색은 키, 주황은 번호표다. 초록은 제대로 읽은 것, 빨강은 잘못 읽은 것이다.
import {
  Block,
  Card,
  Cells,
  Say,
  Wire,
  Zone,
  cardHeight,
  cellSpots,
  cover,
  lay,
  scene,
  type Cell,
  type CardRow,
  type StageView,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  NEW,
  OLD,
  ONE,
  TWO,
  VALUES,
  describe,
  readOld,
  scenarios,
  write,
  type Field,
  type FieldState,
  type PlaceState,
  type ReuseState,
  type TagState,
  type Tagged,
} from "./frames";

const TONES = { name: "active", age: "teal", city: "violet", height: "idle" } as const;
const namesOf = (ko: boolean): Record<Field, string> =>
  ko
    ? { name: "이름", age: "나이", city: "도시", height: "키" }
    : { name: "name", age: "age", city: "city", height: "height" };

function drawPlace(s: PlaceState, v: StageView, ko: boolean) {
  const y = v.pick({ part: 136, bytes: 198, card: 400 }, { part: 112, bytes: 156, card: 330 });
  const cell = {
    x: v.cx,
    w: v.pick(52, 23),
    near: v.pick(4, 3),
    apart: v.pick(16, 8),
    h: v.pick(64, 44),
    size: v.pick(24, 13.5),
  };
  const names = namesOf(ko);
  const pieces = write(s.newer ? NEW : OLD);
  const cells: Cell[] = pieces.flatMap(({ field, bytes }, group) =>
    bytes.map((b, i) => ({
      id: `${field}-${i}`,
      group,
      label: hex(b),
      tone: TONES[field],
      foot: field === "age" || i === 0 ? undefined : String.fromCharCode(b),
    })),
  );
  const spots = cellSpots({ ...cell, cells });
  const got = readOld(cells.map((c) => parseInt(c.label!, 16)));
  const four = cover(spots, got.from, got.from + 3);
  const good = !s.newer;
  const card = { x: v.cx, w: v.pick(340, 230), size: v.pick(23, 16) };
  const top = y.card - cardHeight(2, card.size, true) / 2;
  return (
    <>
      {pieces.map(({ field }, group) => {
        const own = cells.flatMap((c, i) => (c.group === group ? [i] : []));
        const run = cover(spots, own[0], own[own.length - 1]);
        return (
          <Say
            key={`part-${field}`}
            x={run.x}
            y={y.part}
            text={names[field]}
            size={v.pick(20, 14)}
          />
        );
      })}
      {s.read ? (
        <>
          <Zone
            key={`four-${s.newer}`}
            x={four.x}
            y={y.bytes}
            w={four.w + v.pick(10, 5)}
            h={cell.h + v.pick(18, 8)}
            tone={good ? "done" : "danger"}
            on
          />
          <Wire
            key={`way-${s.newer}`}
            from={{ x: four.x, y: y.bytes + cell.h / 2 + v.pick(44, 32) }}
            to={{ x: four.x, y: top - v.pick(10, 7) }}
            arrow
            free
            tone={good ? "done" : "danger"}
            active
          />
        </>
      ) : null}
      <Cells key="line" id="line" y={y.bytes} {...cell} footSize={v.pick(19, 13)} cells={cells} />
      {s.read ? (
        <Card
          key={`card-${s.newer}`}
          {...card}
          y={y.card}
          title={ko ? "옛 약속으로 읽은 것" : "read by the old rules"}
          rows={[
            { name: names.name, value: got.name },
            { name: names.age, value: String(got.age), tone: good ? "done" : "danger" },
          ]}
        />
      ) : null}
    </>
  );
}

/** 번호표가 붙은 칸 하나: 번호, 종류, 값 */
function tagCells(
  list: readonly Tagged[],
  v: StageView,
  lift: (no: number) => boolean,
  dim: (no: number) => boolean,
): Cell[] {
  return list.flatMap(({ no, type, field }, group) => {
    const value = String(VALUES[field]);
    return [
      {
        id: `no-${no}`,
        group,
        label: String(no),
        tone: "focus" as const,
        w: v.pick(58, 34),
        lift: lift(no),
        dim: dim(no),
      },
      {
        id: `value-${field}`,
        group,
        label: value,
        w: v.pick(type === "text" ? 150 : 104, type === "text" ? 74 : 52),
        tone: TONES[field],
        lift: lift(no),
        dim: dim(no),
      },
    ];
  });
}

function drawTag(s: TagState, v: StageView, ko: boolean) {
  const y = v.pick({ part: 126, line: 190, card: 398 }, { part: 104, line: 150, card: 330 });
  const names = namesOf(ko);
  const old = s.at === "old" || s.at === "missing";
  const list = old ? ONE : TWO;
  const reading = s.at === "known" || s.at === "skipped" || s.at === "missing";
  const shape = {
    x: v.cx,
    w: 0,
    near: v.pick(4, 3),
    apart: v.pick(26, 11),
    h: v.pick(74, 50),
    size: v.pick(28, 18),
  };
  const lift = (no: number) =>
    s.at === "new" ? no === 3 : s.at === "known" ? no < 3 : s.at === "skipped" ? no === 3 : false;
  const cells = tagCells(list, v, lift, (no) => s.at === "skipped" && no < 3);
  const spots = cellSpots({ ...shape, cells });
  const card = { x: v.cx, w: v.pick(400, 250), size: v.pick(22, 15) };
  const kinds = ko ? { text: "글", number: "수" } : { text: "text", number: "number" };
  const rows: CardRow[] = [
    { name: `1 ${names.name}`, value: VALUES.name, tone: "done" },
    { name: `2 ${names.age}`, value: String(VALUES.age), tone: "done" },
    ...(s.at === "skipped"
      ? [{ name: "3 ?", value: ko ? "길이 5 를 읽고 건너뜀" : "length 5, skipped", mono: false }]
      : []),
    ...(s.at === "missing"
      ? [{ name: `3 ${names.city}`, value: ko ? "없음, 빈 값" : "absent, empty", mono: false }]
      : []),
  ];
  const top = y.card - cardHeight(3, card.size, true) / 2;
  return (
    <>
      {list.map(({ no, type, field }, i) => (
        <Say
          key={`part-${no}`}
          x={cover(spots, i * 2, i * 2 + 1).x}
          y={y.part}
          text={`${names[field]}, ${kinds[type]}`}
          size={v.pick(20, 14)}
        />
      ))}
      <Cells key="line" id="line" y={y.line} {...shape} cells={cells} />
      {reading ? (
        <>
          <Wire
            key={`way-${s.at}`}
            from={{ x: v.cx, y: y.line + v.pick(48, 34) }}
            to={{ x: v.cx, y: top - v.pick(10, 7) }}
            arrow
            free
            tone="done"
            active
          />
          <Card
            key={`card-${s.at === "missing"}`}
            {...card}
            y={top + cardHeight(rows.length, card.size, true) / 2}
            title={
              s.at === "missing"
                ? ko
                  ? "새 프로그램이 읽은 것"
                  : "read by the new program"
                : ko
                  ? "옛 프로그램이 읽은 것"
                  : "read by the old program"
            }
            rows={rows}
          />
        </>
      ) : null}
    </>
  );
}

function drawReuse(s: ReuseState, v: StageView, ko: boolean) {
  const y = v.pick(
    { name: 92, line: 156, rules: 296, out: 446 },
    { name: 66, line: 110, rules: 224, out: 360 },
  );
  const names = namesOf(ko);
  const small = v.pick(19, 13);
  const shape = {
    x: v.cx,
    w: 0,
    near: v.pick(4, 3),
    apart: v.pick(26, 11),
    h: v.pick(70, 48),
    size: v.pick(28, 18),
  };
  const cells = tagCells(
    ONE,
    v,
    (no) => s.at !== "stored" && s.at !== "reused" && no === 2,
    () => false,
  );
  const spots = cellSpots({ ...shape, cells });
  const retired = s.at === "retired";
  const rules: Cell[] = [
    { id: "rule-1", label: `1 ${names.name}`, tone: "active" },
    s.at === "stored"
      ? { id: "rule-2", label: `2 ${names.age}`, tone: "teal" }
      : retired
        ? { id: "rule-gone", label: ko ? "2 안 씀" : "2 unused", tone: "ghost" }
        : { id: "rule-reused", label: `2 ${names.height}`, tone: "idle", lift: s.at === "reused" },
    ...(retired
      ? [{ id: "rule-3", label: `3 ${names.height}`, tone: "idle" as const, lift: true }]
      : []),
  ];
  const rule = {
    x: v.cx,
    w: v.pick(180, 112),
    near: v.pick(16, 10),
    h: v.pick(64, 44),
    size: v.pick(24, 16),
  };
  const ruleSpots = cellSpots({ ...rule, cells: rules });
  const outs = lay(v.cx, [v.pick(360, 270)], 0)[0];
  const wrong = s.at === "wrong";
  return (
    <>
      <Say
        key="line-name"
        x={spots[0].x - spots[0].w / 2}
        y={y.name}
        text={ko ? "저장된 옛 자료" : "old data in storage"}
        size={small}
        anchor="start"
      />
      <Cells key="line" id="line" y={y.line} {...shape} cells={cells} />
      <Say
        key="rule-name"
        x={ruleSpots[0].x - rule.w / 2}
        y={y.rules - v.pick(50, 34)}
        text={s.at === "stored" ? (ko ? "약속" : "the rules") : ko ? "새 약속" : "the new rules"}
        size={small}
        anchor="start"
      />
      <Cells
        key="rules"
        id="rules"
        y={y.rules}
        {...rule}
        cells={rules.map((c) => ({ ...c, mono: false }))}
      />
      {wrong || retired ? (
        <>
          <Wire
            key={`way-${s.at}`}
            from={{ x: v.cx, y: y.rules + v.pick(42, 30) }}
            to={{ x: v.cx, y: y.out - v.pick(50, 36) }}
            arrow
            free
            tone={wrong ? "danger" : "done"}
            active
          />
          <Block
            key={`out-${s.at}`}
            x={outs.x}
            y={y.out}
            w={outs.w}
            h={v.pick(82, 58)}
            size={v.pick(28, 18)}
            mono={false}
            label={wrong ? `${names.height} ${VALUES.age}` : ko ? "키 없음" : "no height"}
            sub={
              wrong
                ? ko
                  ? "나이를 키로 읽음"
                  : "the age read as a height"
                : ko
                  ? "모르는 2번은 건너뜀"
                  : "unknown number 2 skipped"
            }
            tone={wrong ? "danger" : "done"}
          />
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "약속이 바뀌어도 읽히게", en: "When the format has to change" },
  { scenarios, describe },
  (s: FieldState, v, ko) =>
    s.kind === "place"
      ? drawPlace(s, v, ko)
      : s.kind === "tag"
        ? drawTag(s, v, ko)
        : drawReuse(s, v, ko),
);
