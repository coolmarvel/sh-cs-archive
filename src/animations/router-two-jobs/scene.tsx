"use client";

// 길을 정하는 일과 넘기는 일 (NET-020): 라우터의 위 칸은 소식을 듣고 길을 정하는 프로그램, 아래 칸은 고른 줄만 보고 패킷을 넘기는 곳이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Gauge,
  Pill,
  Say,
  Wire,
  Zone,
  scene,
  type StageView,
} from "@/components/stage";
import {
  DEAD,
  describe,
  scenarios,
  type Hop,
  type LiftState,
  type PlanState,
  type StopState,
} from "./frames";

/** 라우터 한 대의 두 칸. 세 장면이 같은 높이를 쓴다. pill 이면 아래에 알약의 자리를 남긴다 */
function rooms(v: StageView, pill: boolean) {
  const [head, up, gap, down, foot] = v.pick([42, 172, 34, 126, 18], [30, 122, 24, 92, 12]);
  const h = head + up + gap + down + foot;
  const top = v.cy - (h + (pill ? v.pick(60, 46) : 0)) / 2;
  const [first, second] = [top + head, top + head + up + gap];
  return {
    outer: { y: top + h / 2, h },
    up: { y: first + up / 2, h: up, body: first + up / 2 + v.pick(12, 9) },
    down: { y: second + down / 2, h: down, body: second + down / 2 + v.pick(12, 9) },
    pill: top + h + v.pick(42, 33),
  };
}

function Router(p: {
  id: string;
  x: number;
  w: number;
  v: StageView;
  ko: boolean;
  pill: boolean;
  stopped?: boolean;
}) {
  const { id, x, w, v, ko, pill, stopped = false } = p;
  const r = rooms(v, pill);
  const inner = w - v.pick(36, 18);
  const size = v.pick(17, 12.5);
  return (
    <>
      <Zone
        key={`${id}-box`}
        x={x}
        {...r.outer}
        w={w}
        size={v.pick(19, 13)}
        label={ko ? `라우터 ${id}` : `router ${id}`}
      />
      <Zone
        key={`${id}-up`}
        x={x}
        y={r.up.y}
        w={inner}
        h={r.up.h}
        size={size}
        tone={stopped ? "danger" : "idle"}
        on={stopped}
        label={ko ? "위: 길을 정한다" : "above: decide"}
      />
      <Zone
        key={`${id}-down`}
        x={x}
        y={r.down.y}
        w={inner}
        h={r.down.h}
        size={size}
        label={ko ? "아래: 패킷을 넘긴다" : "below: forward"}
      />
    </>
  );
}

const DEST = "10.3.0.0/24";

/** 라우터 B 와 그 양쪽 */
const middle = (v: StageView) => v.pick({ x: 480, w: 372 }, { x: 200, w: 184 });
const ends = (v: StageView) => v.pick({ a: 104, c: 856, side: 54 }, { a: 34, c: 366, side: 25 });

function Plan({ s, v, ko }: { s: PlanState; v: StageView; ko: boolean }) {
  const r = rooms(v, false);
  const size = v.pick(19, 13);
  const b = middle(v);
  const { a: ax, c: cx, side } = ends(v);
  const [left, right] = [b.x - b.w / 2, b.x + b.w / 2];
  const a = { x: ax, y: r.down.y };
  const exit: Record<Hop, { x: number; y: number }> = {
    C: { x: cx, y: r.up.y },
    D: { x: cx, y: r.down.y },
  };
  const cols = (first: string, second: string) => [
    { label: first, w: v.pick(182, 98) },
    { label: second, w: v.pick(128, 58) },
  ];
  const heard = (["C", "D"] as const).filter((hop) => hop in s.heard);
  const packet = s.move === "packet" && s.below !== null;
  // 패킷은 나가는 선의 위에 놓아 화살촉을 가리지 않는다
  const goal = {
    x: (right + cx - side) / 2,
    y: s.below === "C" ? (r.down.y + r.up.y) / 2 + v.pick(10, 7) : r.down.y - v.pick(0, 24),
  };
  return (
    <>
      <Router id="B" {...b} v={v} ko={ko} pill={false} />
      <Wire
        key="from-a"
        from={{ x: a.x + side, y: a.y }}
        to={{ x: left - 2, y: a.y }}
        free
        arrow
        tone="focus"
        active={packet}
      />
      {packet
        ? null
        : (["C", "D"] as const).map((hop, i) => (
            <Wire
              key={`news-${hop}`}
              from={{ x: cx - side, y: exit[hop].y }}
              to={{ x: right + 2, y: r.up.body + (i ? v.pick(40, 26) : 0) }}
              free
              arrow
              tone={s.heard[hop] === null ? "danger" : "active"}
              active={s.tells.includes(hop)}
              dim={s.move === "news" && !s.tells.includes(hop)}
            />
          ))}
      <Wire
        key="write"
        from={{ x: b.x, y: r.up.y + r.up.h / 2 + 2 }}
        to={{ x: b.x, y: r.down.y - r.down.h / 2 - 2 }}
        free
        arrow
        tone="done"
        active={s.move === "write"}
        dim={packet}
      />
      {packet && s.below ? (
        <Wire
          key={`out-${s.below}`}
          from={{ x: right + 2, y: r.down.y }}
          to={{ x: cx - side, y: exit[s.below].y + (s.below === "C" ? v.pick(20, 14) : 0) }}
          free
          arrow
          tone="focus"
          active
        />
      ) : null}
      <Board
        key="heard"
        x={b.x}
        y={r.up.body}
        size={size}
        slots={2}
        cols={cols(ko ? "알려 준 이웃" : "Told by", ko ? "비용" : "Cost")}
        rows={heard.map((hop) => ({
          key: hop,
          cells: [hop, s.heard[hop] === null ? (ko ? "끊김" : "broken") : String(s.heard[hop])],
          tone: s.heard[hop] === null ? ("danger" as const) : ("active" as const),
          lift: s.move === "news" ? s.tells.includes(hop) : s.below === hop,
          dim: s.move !== "news" && s.below !== hop,
        }))}
      />
      <Board
        key="below"
        x={b.x}
        y={r.down.body}
        size={size}
        slots={1}
        cols={cols(ko ? "목적지" : "Destination", ko ? "다음 홉" : "Next hop")}
        rows={
          s.below
            ? [
                {
                  key: s.below,
                  cells: [DEST, s.below],
                  tone: "done" as const,
                  lift: s.move === "write" || packet,
                },
              ]
            : []
        }
      />
      {(["A", "C", "D"] as const).map((name) => (
        <Device
          key={name}
          kind="router"
          {...(name === "A" ? a : exit[name])}
          size={v.pick(80, 42)}
          label={name}
          labelSize={v.pick(20, 14)}
          tone="idle"
          lift={packet ? name === s.below : name !== "A" && s.tells.includes(name)}
        />
      ))}
      {packet && s.below ? (
        <Block
          key={`packet-${s.below}`}
          {...goal}
          w={v.pick(76, 40)}
          h={v.pick(40, 25)}
          size={v.pick(18, 12)}
          mono={false}
          label={ko ? "패킷" : "packet"}
          tone="focus"
          via={[a, { x: b.x, y: r.down.body }, { x: right, y: r.down.y }, goal]}
        />
      ) : null}
    </>
  );
}

function Stop({ s, v, ko }: { s: StopState; v: StageView; ko: boolean }) {
  const r = rooms(v, true);
  const a = v.pick({ x: 176, w: 256 }, { x: 72, w: 120 });
  const b = v.pick({ x: 520, w: 256 }, { x: 246, w: 120 });
  const c = { x: v.pick(850, 367), y: r.down.y };
  const [out, into] = [a.x + a.w / 2 + 2, b.x - b.w / 2 - 2];
  const w = a.w - v.pick(64, 24);
  const h = v.pick(60, 40);
  const size = v.pick(19, 13);
  const mid = (out + into) / 2;
  const dead = s.quiet >= DEAD;
  const heard = s.quiet === 0;
  return (
    <>
      <Router id="A" {...a} v={v} ko={ko} pill />
      <Router id="B" {...b} v={v} ko={ko} pill stopped={!s.running} />
      <Wire
        key="hello"
        from={{ x: into, y: r.up.body }}
        to={{ x: out, y: r.up.body }}
        free
        arrow={s.hello}
        broken={!s.hello}
        active={s.hello}
      />
      <Wire
        key="ab"
        from={{ x: out, y: r.down.body }}
        to={{ x: into, y: r.down.body }}
        free
        arrow={s.through}
        broken={!s.through}
        tone={s.through ? "focus" : "danger"}
        active
      />
      <Wire
        key="bc"
        from={{ x: b.x + b.w / 2 + 2, y: r.down.body }}
        to={{ x: c.x - v.pick(52, 24), y: r.down.body }}
        free
        arrow
        tone="focus"
        active={s.through}
      />
      <Say
        key="hello-name"
        x={mid}
        y={r.up.body - v.pick(24, 15)}
        size={v.pick(18, 12)}
        text={ko ? "인사" : "hello"}
        tone={s.hello ? "active" : undefined}
        dim={!s.hello}
      />
      <Say
        key="packet-name"
        x={mid}
        y={r.down.body - v.pick(24, 15)}
        size={v.pick(18, 12)}
        text={ko ? "패킷" : "packet"}
        tone={s.through ? "focus" : undefined}
        dim={!s.through}
      />
      <Block
        key="ear"
        x={a.x}
        y={r.up.body}
        w={w}
        h={h}
        size={size}
        mono={false}
        label={ko ? "B 의 인사" : "hello from B"}
        sub={
          heard ? (ko ? "방금 들음" : "just heard") : ko ? `${s.quiet}초 전` : `${s.quiet} s ago`
        }
        tone={dead ? "danger" : heard ? "active" : "idle"}
        lift={s.quiet > 0}
      />
      <Block
        key="program"
        x={b.x}
        y={r.up.body}
        w={w}
        h={h}
        size={size}
        mono={false}
        label={ko ? "프로그램" : "program"}
        sub={s.running ? (ko ? "돈다" : "running") : ko ? "멈췄다" : "stopped"}
        tone={s.running ? "active" : "danger"}
        lift={!s.running && s.quiet === 0}
      />
      <Block
        key="row-a"
        x={a.x}
        y={r.down.body}
        w={w}
        h={h}
        size={size}
        label={DEST}
        sub={s.route ? (ko ? "B 로" : "to B") : ko ? "지워짐" : "removed"}
        tone={s.route ? "done" : "ghost"}
        lift={dead}
      />
      <Block
        key="row-b"
        x={b.x}
        y={r.down.body}
        w={w}
        h={h}
        size={size}
        label={DEST}
        sub={ko ? "C 로" : "to C"}
        tone="done"
        lift={!s.running && s.quiet === 0}
      />
      <Device
        key="C"
        kind="router"
        {...c}
        size={v.pick(76, 40)}
        label="C"
        labelSize={v.pick(20, 13)}
        tone="idle"
      />
      {!s.through ? <Cross key="stop" x={mid} y={r.down.body} r={v.pick(13, 8)} /> : null}
      {!s.running || s.quiet > 0 ? (
        <Pill
          key={s.through ? "flows" : "lost"}
          x={s.through ? mid : a.x + v.pick(0, 8)}
          y={r.pill}
          size={v.pick(20, 13.5)}
          text={
            s.through
              ? ko
                ? "패킷은 계속 넘어간다"
                : "packets keep flowing"
              : ko
                ? "A 가 길을 지웠다"
                : "A removed the route"
          }
          tone={s.through ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function Lift({ s, v, ko }: { s: LiftState; v: StageView; ko: boolean }) {
  const r = rooms(v, true);
  const b = middle(v);
  const { a: ax, c: cx, side } = ends(v);
  const [left, right] = [b.x - b.w / 2, b.x + b.w / 2];
  const a = { x: ax, y: r.down.y };
  const c = { x: cx, y: r.down.y };
  const flood = s.kind === "flood";
  const swamped = flood && !s.limit;
  const busy = flood ? (s.limit ? 0.4 : 1) : s.up ? 0.2 : 0.06;
  const small = { w: v.pick(88, 50), h: v.pick(34, 24), size: v.pick(17, 12) };
  // 위 칸은 왼쪽에 프로그램, 오른쪽에 올라온 것. 아래 칸은 지나가는 것과 올려 보내지 않고 버린 것
  const work = { x: b.x - v.pick(66, 32), w: v.pick(176, 88) };
  const above = (i: number) => ({
    x: b.x + v.pick(98, 50),
    y: r.up.body + (i - 1) * (small.h + v.pick(7, 5)),
  });
  const below = (i: number) => ({ x: b.x + (i - 1) * v.pick(104, 56), y: r.down.body });
  const mine = ko ? "B 에게" : "for B";
  const pass = ko ? "C 에게" : "for C";
  const up = s.kind === "mine" || s.limit ? [1] : flood ? [0, 1, 2] : [];
  return (
    <>
      <Router id="B" {...b} v={v} ko={ko} pill />
      <Wire
        key="in"
        from={{ x: a.x + side, y: a.y }}
        to={{ x: left - 2, y: a.y }}
        free
        arrow
        tone="focus"
        active
      />
      <Wire
        key="out"
        from={{ x: right + 2, y: c.y }}
        to={{ x: c.x - side, y: c.y }}
        free
        arrow
        tone="focus"
        active={s.kind !== "mine"}
        dim={s.kind === "mine"}
      />
      <Wire
        key="lift"
        from={{ x: above(0).x, y: r.down.y - r.down.h / 2 - 2 }}
        to={{ x: above(0).x, y: r.up.y + r.up.h / 2 + 2 }}
        free
        arrow
        tone={swamped ? "danger" : "violet"}
        active={s.up}
        dim={!s.up}
      />
      <Block
        key="program"
        x={work.x}
        y={r.up.body - v.pick(24, 17)}
        w={work.w}
        h={v.pick(52, 36)}
        size={v.pick(19, 13)}
        mono={false}
        label={ko ? "프로그램" : "program"}
        tone={swamped ? "danger" : "active"}
        lift={s.kind === "mine"}
      />
      <Gauge
        key="busy"
        x={work.x}
        y={r.up.body + v.pick(42, 29)}
        w={work.w}
        h={v.pick(18, 12)}
        value={busy}
        size={v.pick(16, 12)}
        label={ko ? "바쁜 정도" : "how busy"}
        tone={swamped ? "danger" : "active"}
      />
      {(["A", "C"] as const).map((name) => (
        <Device
          key={name}
          kind="router"
          {...(name === "A" ? a : c)}
          size={v.pick(80, 42)}
          label={name}
          labelSize={v.pick(20, 14)}
          tone="idle"
        />
      ))}
      {up.map((i) => (
        <Block
          key={`up-${i}`}
          {...above(i)}
          {...small}
          mono={false}
          label={mine}
          tone="violet"
          via={s.limit ? undefined : [a, { x: above(i).x, y: r.down.body }, above(i)]}
        />
      ))}
      {s.kind !== "mine" ? (
        <Block
          key={`pass-${s.kind}`}
          {...below(1)}
          {...small}
          mono={false}
          label={pass}
          tone="focus"
          via={[a, below(1)]}
        />
      ) : null}
      {s.limit
        ? [0, 2].map((i) => (
            <Block
              key={`drop-${i}`}
              {...below(i)}
              {...small}
              mono={false}
              label={mine}
              tone="ghost"
              from={above(i)}
            />
          ))
        : null}
      {s.limit
        ? [0, 2].map((i) => (
            <Cross
              key={`gone-${i}`}
              x={below(i).x + small.w / 2 - 2}
              y={below(i).y - small.h / 2}
              r={v.pick(11, 7)}
            />
          ))
        : null}
      <Pill
        key={`say-${s.kind}-${s.limit}`}
        x={v.cx}
        y={r.pill}
        size={v.pick(20, 13.5)}
        text={
          s.kind === "pass"
            ? ko
              ? "위로 올라가지 않는다"
              : "nothing goes up"
            : s.kind === "mine"
              ? ko
                ? "프로그램이 답장을 만든다"
                : "the program makes the reply"
              : s.limit
                ? ko
                  ? "지나는 패킷은 멀쩡하다"
                  : "passing packets are fine"
                : ko
                  ? "인사를 놓칠 수 있다"
                  : "hellos may get lost"
        }
        tone={swamped ? "danger" : "done"}
      />
    </>
  );
}

export default scene(
  { ko: "라우터가 하는 두 가지 일", en: "The two jobs of a router" },
  { scenarios, describe },
  (s, v, ko) =>
    s.view === "plan" ? (
      <Plan s={s} v={v} ko={ko} />
    ) : s.view === "stop" ? (
      <Stop s={s} v={v} ko={ko} />
    ) : (
      <Lift s={s} v={v} ko={ko} />
    ),
);
