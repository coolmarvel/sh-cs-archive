"use client";

// VLAN (NET-016): 네 모퉁이에 PC, 가운데 스위치. 스위치 옆에 붙은 네 칸이 포트이고 칸 안이 VLAN 번호다.
// 칸 밖의 작은 수는 포트 번호, 아래는 MAC 표다. 보라는 VLAN 10, 청록은 VLAN 20.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Say,
  Wire,
  scene,
  type Point,
  type Tone,
} from "@/components/stage";
import { MAC, PCS, PORT, describe, scenarios, type PcId } from "./frames";

/** VLAN 번호의 색 */
const COLOR: Record<number, Tone> = { 1: "idle", 10: "violet", 20: "teal" };
const TEAM: Record<PcId, Tone> = { a: "violet", b: "teal", c: "violet", d: "teal" };
const left = (pc: PcId) => pc === "a" || pc === "c";
const top = (pc: PcId) => pc === "a" || pc === "b";

export default scene(
  { ko: "VLAN: 번호가 같은 포트끼리만", en: "VLAN: only ports with the same number" },
  { scenarios, describe },
  (s, v, ko) => {
    const hub = v.pick({ x: 480, y: 214 }, { x: 200, y: 158 });
    const desk = v.pick({ x: 480, y: 92 }, { x: 200, y: 62 });
    const at = (pc: PcId): Point => ({
      x: v.cx + (left(pc) ? -1 : 1) * v.pick(362, 152),
      y: top(pc) ? v.pick(118, 58) : v.pick(376, 212),
    });
    const plate = v.pick({ w: 66, h: 42 }, { w: 36, h: 26 });
    const port = (pc: PcId): Point => ({
      x: hub.x + (left(pc) ? -1 : 1) * v.pick(104, 60),
      y: hub.y + (top(pc) ? -1 : 1) * v.pick(25, 15),
    });
    /** 선 위에서 말이 머무는 자리 */
    const stop = (pc: PcId): Point => ({
      x: v.cx + (left(pc) ? -1 : 1) * v.pick(232, top(pc) ? 70 : 60),
      y: hub.y + (top(pc) ? -1 : 1) * v.pick(68, 58),
    });
    const name = (pc: PcId) =>
      `${TEAM[pc] === "violet" ? (ko ? "급여" : "Payroll") : ko ? "손님" : "Guest"} ${pc.toUpperCase()}`;
    const f = s.frame;
    const color = COLOR[f ? s.numbers[f.src] : 1];
    const tone: Tone = color === "idle" ? "active" : color;
    const going = s.at === "switch" ? [] : s.at;
    const words = !f
      ? ""
      : f.wants
        ? ko
          ? `${f.wants.toUpperCase()} 의 MAC 은?`
          : `${f.wants.toUpperCase()}'s MAC?`
        : ko
          ? `${f.src.toUpperCase()} 는 ${MAC[f.src]}`
          : `${f.src.toUpperCase()} is ${MAC[f.src]}`;
    return (
      <>
        {PCS.map((pc) => (
          <Wire
            key={`w-${pc}`}
            from={at(pc)}
            to={port(pc)}
            tone={s.pairs ? COLOR[s.numbers[pc]] : "idle"}
            active={s.pairs}
          />
        ))}
        {/* 빛은 말이 가는 쪽으로 흐른다: 들어올 때는 스위치로, 나갈 때는 PC 로 */}
        {f && s.at === "switch" ? (
          <Wire key={`in-${s.no}`} from={at(f.src)} to={port(f.src)} tone={tone} active />
        ) : null}
        {going.map((pc) => (
          <Wire key={`out-${s.no}-${pc}`} from={port(pc)} to={at(pc)} tone={tone} active />
        ))}
        {f && s.at === "switch" ? (
          <Card
            key={`frame-${s.no}`}
            x={desk.x}
            y={desk.y}
            w={v.pick(212, 124)}
            size={v.pick(18, 12)}
            tone={tone}
            title={words}
            rows={[
              { name: ko ? "보낸 곳" : "From", value: MAC[f.src] },
              {
                name: ko ? "받을 곳" : "To",
                value: f.dst === "all" ? (ko ? "모두" : "all") : MAC[f.dst],
                mono: f.dst !== "all",
              },
            ]}
            from={at(f.src)}
            via={[at(f.src), port(f.src), hub, desk]}
          />
        ) : null}
        {f
          ? going.map((pc) => (
              <Block
                key={`copy-${s.no}-${pc}`}
                x={stop(pc).x}
                y={stop(pc).y}
                w={v.pick(132, 82)}
                h={v.pick(44, 26)}
                size={v.pick(18, 12)}
                tone={tone}
                label={words}
                mono={false}
                from={desk}
                via={[desk, hub, port(pc), stop(pc)]}
              />
            ))
          : null}
        {PCS.map((pc) => (
          <Device
            key={pc}
            kind="pc"
            x={at(pc).x}
            y={at(pc).y}
            size={v.pick(90, 52)}
            label={name(pc)}
            sub={MAC[pc]}
            labelSize={v.pick(20, 14.5)}
            tone={s.failed === pc || s.bothered.includes(pc) ? "danger" : TEAM[pc]}
            lift={s.taken === pc}
            after={s.taken === pc || s.bothered.includes(pc) ? 1 : 0}
          />
        ))}
        <Device
          key="switch"
          kind="switch"
          x={hub.x}
          y={hub.y}
          size={v.pick(140, 82)}
          tone={f ? "active" : "idle"}
        />
        {PCS.map((pc) => (
          <Block
            key={`port-${pc}`}
            {...port(pc)}
            {...plate}
            size={v.pick(21, 14)}
            label={String(s.numbers[pc])}
            tone={COLOR[s.numbers[pc]]}
            lift={s.reading === pc}
          />
        ))}
        {PCS.map((pc) => (
          <Say
            key={`no-${pc}`}
            x={port(pc).x}
            y={port(pc).y + (top(pc) ? -1 : 1) * (plate.h / 2 + v.pick(13, 9))}
            text={String(PORT[pc])}
            size={v.pick(16, 12)}
            mono
            dim
          />
        ))}
        <Board
          key="table"
          x={v.cx}
          y={v.pick(402, 372)}
          size={v.pick(18, 14)}
          slots={3}
          title={ko ? "스위치의 MAC 표" : "The switch's MAC table"}
          cols={[
            { label: "VLAN", w: v.pick(96, 74) },
            { label: "MAC", w: v.pick(96, 74) },
            { label: ko ? "포트" : "Port", w: v.pick(96, 74) },
          ]}
          rows={s.table.map((r) => ({
            key: `${r.vlan}-${r.mac}`,
            cells: [String(r.vlan), r.mac, String(r.port)],
            tone: r.vlan === 1 ? ("dark" as const) : COLOR[r.vlan],
            lift: s.row === r.mac,
          }))}
        />
        {s.failed ? (
          <Cross
            key="failed"
            x={at(s.failed).x + v.pick(40, 23)}
            y={at(s.failed).y - v.pick(32, 19)}
            r={v.pick(16, 10)}
          />
        ) : null}
      </>
    );
  },
);
