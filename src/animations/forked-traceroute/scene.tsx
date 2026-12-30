"use client";

// 없는 길이 보이는 traceroute (NET-021): 파랑은 A 쪽, 보라는 B 쪽으로 간 탐침과 그쪽에서 온 답이다. 빨간 점선은 화면만 보고 이은 없는 선이다.
import {
  Block,
  Board,
  Device,
  Pill,
  Wire,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  answerOf,
  describe,
  falseLink,
  lines,
  roadOf,
  scenarios,
  trail,
  valueOf,
  type Road,
  type Stop,
  type TraceState,
} from "./frames";

const COLOR: Record<Road, Exclude<Tone, "ghost" | "dark">> = { A: "active", B: "violet" };
const colorOf = (stop: Stop): Tone => (stop === "R" ? "idle" : COLOR[stop[0] as Road]);

function draw(s: TraceState, v: StageView, ko: boolean) {
  const at: Record<Stop | "pc" | "server", Point> = v.pick(
    {
      pc: { x: 88, y: 168 },
      R: { x: 262, y: 168 },
      A1: { x: 430, y: 72 },
      A2: { x: 652, y: 72 },
      B1: { x: 430, y: 268 },
      B2: { x: 652, y: 268 },
      server: { x: 866, y: 168 },
    },
    {
      pc: { x: 36, y: 116 },
      R: { x: 128, y: 116 },
      A1: { x: 200, y: 56 },
      A2: { x: 290, y: 56 },
      B1: { x: 200, y: 188 },
      B2: { x: 290, y: 188 },
      server: { x: 364, y: 116 },
    },
  );
  const size = v.pick(80, 42);
  const text = v.pick(17, 12.5);
  const foot = (p: Point): Point => ({ x: p.x, y: p.y + v.pick(70, 42) });
  const live = s.now === null ? [] : s.probes.slice(s.now);
  const wrong = falseLink(s);
  const shown = s.read && !wrong ? s.probes : live;
  const used = (road: Road, legs: number) => shown.some((p) => p.ttl >= legs && roadOf(p) === road);
  const roads = (["A", "B"] as const).map((road) => {
    const one = at[`${road}1`];
    const two = at[`${road}2`];
    const start = road === "A" ? at.R : foot(at.R);
    const end = road === "A" ? at.server : foot(at.server);
    return {
      road,
      wires: [
        { id: "in", from: start, bend: [{ x: at.R.x, y: one.y }], to: one, on: used(road, 2) },
        { id: "mid", from: one, bend: [], to: two, on: used(road, 3) },
        { id: "out", from: two, bend: [{ x: at.server.x, y: two.y }], to: end, on: false },
      ],
    };
  });
  const chip = { w: v.pick(70, 38), h: v.pick(36, 24), size: v.pick(17, 12) };
  /** 탐침이 쉬는 자리: 답할 라우터의 바로 앞 */
  const rest = (stop: Stop): Point => {
    if (stop === "R") return { x: (at.pc.x + at.R.x) / 2, y: at.R.y };
    const p = at[stop];
    const before = stop[1] === "1" ? at.R.x : at[`${stop[0]}1` as Stop].x + size / 2;
    return { x: (before + p.x - size / 2) / 2, y: p.y };
  };
  // 한 자리에 하나만 그린다. 셋씩 보낼 때는 몇 개가 그리로 갔는지를 적는다
  const parcels = [...new Set(live.map(answerOf))].map((stop) => ({
    stop,
    probe: live.find((p) => answerOf(p) === stop)!,
    n: live.filter((p) => answerOf(p) === stop).length,
  }));
  const printed = lines(s);
  const three = s.way === "three";
  const cols = three
    ? [
        { label: ko ? "홉" : "hop", w: v.pick(80, 60) },
        { label: ko ? "답한 곳" : "answered by", w: v.pick(300, 220) },
      ]
    : [
        { label: ko ? "홉" : "hop", w: v.pick(70, 44) },
        { label: ko ? "보낸 포트, 받는 포트" : "ports, from and to", w: v.pick(260, 148) },
        { label: ko ? "셈한 값" : "value", w: v.pick(110, 66) },
        { label: ko ? "답한 곳" : "answered by", w: v.pick(150, 90) },
      ];
  return (
    <>
      <Wire key="pc-R" from={at.pc} to={at.R} tone="focus" active={shown.length > 0} />
      {roads.flatMap(({ road, wires }) =>
        wires.map((w) => (
          <Wire
            key={`${road}-${w.id}`}
            from={w.from}
            bend={w.bend}
            to={w.to}
            tone={COLOR[road]}
            active={w.on}
          />
        )),
      )}
      {wrong ? (
        <Wire
          key="wrong"
          from={at[wrong[0]]}
          to={at[wrong[1]]}
          tone="danger"
          active
          broken
          straight
        />
      ) : null}
      <Device key="pc" kind="pc" {...at.pc} size={size} label="PC" labelSize={text} tone="idle" />
      {(["R", "A1", "A2", "B1", "B2"] as const).map((stop) => {
        const said = (s.now === null ? s.probes : live).some((p) => answerOf(p) === stop);
        const passed = shown.some((p) => trail(p).includes(stop));
        return (
          <Device
            key={stop}
            kind="router"
            {...at[stop]}
            size={size}
            label={stop}
            labelSize={text}
            tone={said || passed ? colorOf(stop) : "idle"}
            lift={said && s.probes.length > 0}
          />
        );
      })}
      <Device
        key="server"
        kind="server"
        {...at.server}
        size={size}
        label={ko ? "서버" : "server"}
        labelSize={text}
        tone="idle"
      />
      {parcels.map(({ stop, probe, n }) => (
        <Block
          key={`probe-${s.probes.length}-${stop}`}
          {...rest(stop)}
          {...chip}
          mono={false}
          label={three ? (ko ? `${n}개` : `${n}`) : `TTL ${probe.ttl}`}
          tone={stop === "R" ? "focus" : colorOf(stop)}
          from={at.pc}
          via={[
            at.R,
            ...trail(probe)
              .slice(1, -1)
              .map((p) => at[p]),
            rest(stop),
          ]}
        />
      ))}
      {wrong ? (
        <Pill
          key="none"
          x={(at[wrong[0]].x + at[wrong[1]].x) / 2}
          y={(at[wrong[0]].y + at[wrong[1]].y) / 2}
          size={v.pick(17, 12.5)}
          text={ko ? "없는 선" : "no such link"}
          tone="danger"
        />
      ) : null}
      <Board
        key={three ? "printed-three" : "printed"}
        x={v.cx}
        y={v.pick(424, 344)}
        size={v.pick(17, 12.5)}
        slots={three ? 2 : 3}
        title={ko ? "화면에 찍힌 줄" : "What the screen shows"}
        cols={cols}
        rows={printed.map((l) => {
          const p = s.probes.find((q) => q.ttl === l.hop)!;
          return {
            key: String(l.hop),
            cells: three
              ? [String(l.hop), l.stops.join("   ")]
              : [String(l.hop), `${p.from}, ${p.to}`, String(valueOf(p)), l.stops[0]],
            tone: three ? "idle" : colorOf(l.stops[0]),
            lift: live.some((q) => q.ttl === l.hop),
          };
        })}
      />
    </>
  );
}

export default scene(
  { ko: "없는 길이 보이는 traceroute", en: "When traceroute shows a path that is not there" },
  { scenarios, describe },
  draw,
);
