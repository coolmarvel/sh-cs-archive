"use client";

// 끊긴 것을 아는 데 걸리는 시간 (NET-020): 위는 A 의 두 길, 아래 칸은 마지막 인사를 들은 뒤 지난 시간이다. 빨강은 오지 않은 인사다.
import {
  Block,
  Cross,
  Device,
  Gauge,
  Say,
  Wire,
  scene,
  type Point,
  type StageView,
} from "@/components/stage";
import { BFD, HELLO, allowed, describe, missed, rule, scenarios, type LinkState } from "./frames";

function Compare({ v, ko }: { v: StageView; ko: boolean }) {
  const bars = [
    {
      id: "card",
      tone: "done" as const,
      value: 0,
      text: ko ? "카드가 꺼짐: 바로" : "card goes down: at once",
    },
    {
      id: "fast",
      tone: "focus" as const,
      value: BFD.limit / HELLO.limit,
      text: ko ? "작은 인사 셋을 놓침: 0.9초 안" : "3 small messages missing: within 0.9 s",
    },
    {
      id: "slow",
      tone: "danger" as const,
      value: 1,
      text: ko ? "라우팅의 인사 넷을 놓침: 40초 안" : "4 routing hellos missing: within 40 s",
    },
  ];
  return (
    <>
      {bars.map((b, i) => (
        <Gauge
          key={b.id}
          x={v.cx}
          y={v.cy + v.pick(12, 10) + (i - 1) * v.pick(118, 104)}
          w={v.pick(720, 344)}
          h={v.pick(36, 26)}
          value={b.value}
          tone={b.tone}
          size={v.pick(21, 14.5)}
          label={b.text}
        />
      ))}
    </>
  );
}

function Path({ s, v, ko }: { s: LinkState; v: StageView; ko: boolean }) {
  const y = v.pick(128, 84);
  const a: Point = { x: v.pick(150, 50), y };
  const mid: Point = { x: v.pick(475, 197), y };
  const c: Point = { x: v.pick(800, 344), y };
  const b: Point = { x: v.pick(800, 344), y: v.pick(286, 208) };
  const direct = s.view === "cable";
  const size = v.pick(92, 50);
  // 끊긴 곳: 곧장 이은 선은 가운데, 스위치가 있으면 스위치와 C 사이
  const gap: Point = { x: direct ? (a.x + c.x) / 2 : (mid.x + c.x) / 2, y };
  const seconds = (tenths: number) => (ko ? `${tenths / 10}초` : `${tenths / 10} s`);
  const slots = allowed(s.view);
  const slot = { w: v.pick(136, 80), h: v.pick(70, 48), gap: v.pick(18, 8) };
  const row = v.pick(438, 362);
  const greet = !direct && !s.cut;
  const lost = s.cut && s.hop === "C" && !direct;
  const chip = { w: v.pick(96, 54), h: v.pick(42, 28), size: v.pick(19, 12.5) };
  const word = ko ? "패킷" : "packet";
  // 길을 바꾼 뒤의 패킷은 A 의 아래로 내려가 B 쪽으로 간다
  const turn: Point = { x: (a.x + b.x) / 2, y: b.y };
  return (
    <>
      {direct ? (
        <Wire
          key="ac"
          from={a}
          to={c}
          tone={s.cut ? "danger" : "focus"}
          broken={s.cut}
          active={!s.cut}
        />
      ) : (
        <Wire key="as" from={a} to={mid} tone="focus" active={lost} />
      )}
      {direct ? null : (
        <Wire key="sc" from={mid} to={c} tone={s.cut ? "danger" : "active"} broken={s.cut} />
      )}
      <Wire
        key="ab"
        from={{ x: a.x, y: a.y + v.pick(80, 48) }}
        bend={[{ x: a.x, y: b.y }]}
        to={b}
        tone="done"
        active={s.hop === "B"}
        arrow={s.hop === "B"}
      />
      {direct ? null : (
        <Device
          key="switch"
          kind="switch"
          {...mid}
          size={size}
          label={ko ? "스위치" : "switch"}
          labelSize={v.pick(20, 13.5)}
          tone="idle"
        />
      )}
      <Device
        key="A"
        kind="router"
        {...a}
        size={size}
        label="A"
        labelSize={v.pick(21, 14)}
        tone="idle"
      />
      <Device
        key="C"
        kind="router"
        {...c}
        size={size}
        label="C"
        labelSize={v.pick(21, 14)}
        tone="idle"
        dim={s.hop !== "C"}
      />
      <Device
        key="B"
        kind="router"
        {...b}
        size={size}
        label="B"
        labelSize={v.pick(21, 14)}
        tone="idle"
        lift={s.hop === "B"}
      />
      {direct && !s.cut ? (
        <Block
          key="packet"
          {...gap}
          {...chip}
          mono={false}
          label={word}
          tone="focus"
          from={{ x: a.x + size * 0.7, y }}
        />
      ) : null}
      {greet ? (
        <Block
          key="hello"
          x={(a.x + mid.x) / 2}
          y={y}
          {...chip}
          mono={false}
          label={ko ? "인사" : "hello"}
          tone="active"
          via={[
            { x: c.x - size * 0.8, y },
            { x: (a.x + mid.x) / 2, y },
          ]}
        />
      ) : null}
      {lost && s.quiet > 0 ? (
        <Block
          key={`lost-${s.quiet}`}
          x={(a.x + mid.x) / 2}
          y={y}
          {...chip}
          mono={false}
          label={word}
          tone="focus"
          from={{ x: a.x + size * 0.7, y }}
        />
      ) : null}
      {s.hop === "B" ? (
        <Block
          key="turned"
          {...turn}
          {...chip}
          mono={false}
          label={word}
          tone="focus"
          via={[a, { x: a.x, y: b.y }, turn]}
        />
      ) : null}
      {s.cut ? <Cross key="cut" {...gap} r={v.pick(16, 10)} /> : null}
      {direct ? (
        <Block
          key="card"
          x={v.cx}
          y={row}
          w={v.pick(300, 200)}
          h={v.pick(84, 58)}
          size={v.pick(24, 16)}
          mono={false}
          label={ko ? "A 의 카드" : "A's card"}
          sub={s.light ? (ko ? "신호가 온다" : "signal") : ko ? "신호가 없다" : "no signal"}
          tone={s.light ? "done" : "danger"}
          lift={s.cut && s.hop === "C"}
        />
      ) : (
        <>
          <Say
            key="title"
            x={v.cx}
            y={row - v.pick(62, 42)}
            size={v.pick(19, 13.5)}
            text={ko ? "마지막 인사를 들은 뒤" : "Since the last hello"}
          />
          {Array.from({ length: slots }, (_, i) => {
            const gone = i < missed(s);
            return (
              <Block
                key={`slot-${i}`}
                x={v.cx + (i - (slots - 1) / 2) * (slot.w + slot.gap)}
                y={row}
                w={slot.w}
                h={slot.h}
                size={v.pick(22, 14.5)}
                mono={false}
                label={seconds((i + 1) * rule(s.view).every)}
                sub={gone ? (ko ? "안 옴" : "missing") : undefined}
                tone={gone ? "danger" : "idle"}
                lift={i === missed(s) - 1}
                dim={!gone}
              />
            );
          })}
        </>
      )}
    </>
  );
}

export default scene(
  { ko: "끊긴 것을 아는 데 걸리는 시간", en: "How long it takes to notice a dead link" },
  { scenarios, describe },
  (s, v, ko) => (s.compare ? <Compare v={v} ko={ko} /> : <Path s={s} v={v} ko={ko} />),
);
