"use client";

// 답이 다른 문으로 돌아오면 (NET-021): 주황은 PC 가 보낸 것과 새로 적은 줄, 청록은 서버의 답, 보라는 F2 로 바뀐 길, 초록은 표에 있어 들여보낸 것, 빨강은 표에 없어 버린 것이다.
import {
  Block,
  Board,
  Cross,
  Device,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { FLOW, describe, scenarios, type Door, type DoorState } from "./frames";

const DOORS: readonly Door[] = ["F1", "F2"];

function draw(s: DoorState, v: StageView, ko: boolean) {
  const top = v.pick(96, 58);
  const low = v.pick(300, 206);
  const mid = (top + low) / 2;
  const at = {
    pc: { x: v.pick(84, 30), y: mid },
    inside: { x: v.pick(272, 98), y: mid },
    F1: { x: v.cx, y: top },
    F2: { x: v.cx, y: low },
    outside: { x: v.pick(688, 302), y: mid },
    server: { x: v.pick(876, 370), y: mid },
  };
  const size = v.pick(80, 42);
  const text = v.pick(17, 12.5);
  const body = size * 0.5;
  const foot = (p: Point): Point => ({ x: p.x, y: p.y + v.pick(74, 42) });
  /** 안쪽 라우터에서 방화벽을 지나 바깥 라우터까지. 아래 문으로 가는 선은 이름 밑에서 떠난다 */
  const left = (d: Door): Point[] => [
    d === "F1" ? at.inside : foot(at.inside),
    { x: at.inside.x, y: at[d].y },
    at[d],
  ];
  const right = (d: Door): Point[] => [
    at[d],
    { x: at.outside.x, y: at[d].y },
    d === "F1" ? at.outside : foot(at.outside),
  ];
  const back = s.packet?.kind === "answer";
  const flip = (line: Point[]) => (back ? [...line].reverse() : line);
  const tone: Tone = back ? "teal" : "focus";
  /** 조각이 지나간 선인가. 버려지면 방화벽 앞까지만 */
  const used = (d: Door, side: "left" | "right") => {
    if (s.packet?.at !== d) return false;
    return !s.packet.stopped || side === (back ? "right" : "left");
  };
  const near = (d: Door, side: "left" | "right"): Point => ({
    // 꺾이는 곳과 방화벽 그림의 옆 사이 한가운데
    x: (at[d].x + (side === "left" ? at.inside.x - body : at.outside.x + body)) / 2,
    y: at[d].y,
  });
  const words = {
    syn: "SYN",
    answer: ko ? "답" : "answer",
    more: ko ? "다음 조각" : "next",
  };
  const p = s.packet;
  // 지나간 조각은 문 너머에, 버려진 조각은 문 앞에 둔다
  const rest = p ? near(p.at, back === p.stopped ? "right" : "left") : null;
  const cols = v.pick([164, 172], [128, 134]);
  return (
    <>
      <Wire
        key="pc"
        from={flip([at.pc, at.inside])[0]}
        to={flip([at.pc, at.inside])[1]}
        tone={tone}
        active={p !== null && !(back && p.stopped)}
        arrow={p !== null && back && !p.stopped}
      />
      {DOORS.map((d) => {
        const line = flip(left(d));
        return (
          <Wire
            key={`left-${d}`}
            from={line[0]}
            bend={[line[1]]}
            to={line[2]}
            tone={tone}
            active={used(d, "left")}
          />
        );
      })}
      {DOORS.map((d) => {
        const line = flip(right(d));
        return (
          <Wire
            key={`right-${d}`}
            from={line[0]}
            bend={[line[1]]}
            to={line[2]}
            tone={tone}
            active={used(d, "right")}
          />
        );
      })}
      <Wire
        key="server"
        from={flip([at.outside, at.server])[0]}
        to={flip([at.outside, at.server])[1]}
        tone={tone}
        active={p !== null && (back || !p.stopped)}
        arrow={p !== null && !back && !p.stopped}
      />
      <Device key="pc-d" kind="pc" {...at.pc} size={size} label="PC" labelSize={text} tone="idle" />
      <Device
        key="inside"
        kind="router"
        {...at.inside}
        size={size}
        label={ko ? "안쪽 라우터" : "inner router"}
        labelSize={text}
        tone="idle"
      />
      {DOORS.map((d) => (
        <Device
          key={d}
          kind="firewall"
          {...at[d]}
          size={size}
          label={d}
          labelSize={v.pick(19, 14)}
          tone={p?.at === d ? (p.stopped ? "danger" : "done") : "idle"}
          lift={p?.at === d}
          dim={s.down === d}
        />
      ))}
      <Device
        key="outside"
        kind="router"
        {...at.outside}
        size={size}
        label={ko ? "바깥 라우터" : "outer router"}
        labelSize={text}
        tone="idle"
      />
      <Device
        key="server-d"
        kind="server"
        {...at.server}
        size={size}
        label={ko ? "서버" : "server"}
        labelSize={text}
        tone="idle"
      />
      <Say
        key="out"
        x={at.inside.x - v.pick(18, 8)}
        y={top + v.pick(18, 8)}
        anchor="end"
        size={text}
        text={ko ? `나갈 때 ${s.out}` : `out via ${s.out}`}
        tone={s.out === "F2" ? "violet" : undefined}
      />
      <Say
        key="back"
        x={at.outside.x + v.pick(18, 8)}
        y={top + v.pick(18, 8)}
        anchor="start"
        size={text}
        text={ko ? `올 때 ${s.back}` : `back via ${s.back}`}
        tone={s.back === "F2" ? "violet" : undefined}
      />
      {DOORS.filter((d) => s.down === d || (p?.stopped && p.at === d)).map((d) => (
        <Cross
          key={`no-${d}`}
          x={at[d].x + size * 0.44}
          y={at[d].y - size * 0.26}
          r={v.pick(14, 9)}
        />
      ))}
      {p && rest ? (
        <Block
          key={`${p.kind}-${p.at}-${p.stopped}`}
          {...rest}
          w={v.pick(back || p.kind === "syn" ? 96 : 116, 62)}
          h={v.pick(38, 25)}
          size={v.pick(17, 12)}
          mono={false}
          label={words[p.kind]}
          tone={p.stopped ? "danger" : tone}
          from={back ? at.server : at.pc}
          via={[
            ...(back ? [at.outside, right(p.at)[1]] : [at.inside, left(p.at)[1]]),
            ...(p.stopped ? [] : [at[p.at]]),
            rest,
          ]}
        />
      ) : null}
      {DOORS.map((d, i) => {
        const hit = p?.at === d;
        return (
          <Board
            key={`table-${d}`}
            x={v.pick(v.cx + (i ? 214 : -214), v.cx)}
            y={v.pick(448, i ? 408 : 314)}
            size={v.pick(17, 12.5)}
            slots={1}
            title={ko ? `${d} 이 적어 둔 연결` : `Connections ${d} wrote down`}
            cols={[
              { label: ko ? "안쪽" : "inside", w: cols[0] },
              { label: ko ? "바깥쪽" : "outside", w: cols[1] },
            ]}
            rows={
              s.knows.includes(d)
                ? [
                    {
                      key: "flow",
                      cells: [FLOW.inside, FLOW.outside],
                      tone: s.wrote === d ? "focus" : hit ? "done" : "idle",
                      lift: s.wrote === d || hit || (s.copied && !p && d === "F2"),
                      dim: s.down === d,
                    },
                  ]
                : []
            }
          />
        );
      })}
    </>
  );
}

export default scene(
  { ko: "답이 다른 문으로 돌아오면", en: "When the answer comes back through another door" },
  { scenarios, describe },
  draw,
);
