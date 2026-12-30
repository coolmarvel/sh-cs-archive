"use client";

// 패킷마다 번갈아 보내면 (NET-021): 파랑은 A 로, 보라는 B 로 가는 패킷이다. 주황은 겹친 답, 빨강은 헛되이 다시 보낸 것이다.
import {
  Block,
  Device,
  Pill,
  Say,
  Zone,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  arrived,
  describe,
  flying,
  overtaken,
  resent,
  scenarios,
  useless,
  windowOf,
  type OrderState,
  type Packet,
  type Road,
} from "./frames";

const COLOR: Record<Road, Tone> = { A: "active", B: "violet" };
const idOf = (p: Packet) => `${p.flow}-${p.no}${p.again ? "-again" : ""}`;

function draw(s: OrderState, v: StageView, ko: boolean) {
  const lane = v.pick({ from: 196, to: 764, h: 64 }, { from: 34, to: 388, h: 40 });
  const laneY: Record<Road, number> = v.pick({ A: 104, B: 196 }, { A: 142, B: 192 });
  const chip = v.pick({ w: 48, h: 42, size: 20 }, { w: 27, h: 27, size: 13 });
  const ends = v.pick({ y: 146, size: 88 }, { y: 60, size: 46 });
  const text = v.pick(18, 12.5);
  const inner = { from: lane.from + chip.w / 2 + 8, to: lane.to - chip.w / 2 - 8 };
  const spot = (p: Packet) => {
    const gone = (s.now - p.sent) / (p.arrive - p.sent);
    return { x: inner.from + (inner.to - inner.from) * gone, y: laneY[p.road] };
  };
  const got = arrived(s);
  const flows = s.view === "flows";
  const lanes = ([1, 2] as const).filter((f) => s.packets.some((p) => p.flow === f));
  // 다 닿았거나, 흐름이 하나뿐인 마지막 단계
  const settled = flying(s).length === 0 || (flows && lanes.length === 1);
  const slots = flows ? 4 : s.view === "late" ? 9 : 8;
  const seat = v.pick({ w: 58, h: 48, gap: 14 }, { w: 31, h: 31, gap: 7 });
  const labelX = v.pick(108, 0);
  const rowX = flows ? v.pick(520, 226) : v.pick(560, 200);
  const slotX = (i: number) => spread(rowX, slots, seat.w + seat.gap, i);
  const top = v.pick(330, 272);
  const ask = top + v.pick(82, 70);
  const low = { size: v.pick(19, 13), y: v.pick(492, 400) };
  const tone = (p: Packet): Tone => (p.again ? "danger" : COLOR[p.road]);
  const name = (text2: string, y: number, key: string) =>
    v.narrow && !flows ? (
      <Say key={key} x={v.cx} y={y - 30} size={text} text={text2} />
    ) : (
      <Say key={key} x={flows ? v.pick(270, 72) : labelX + 20} y={y} size={text} text={text2} />
    );
  return (
    <>
      {(["A", "B"] as const).map((r) => (
        <Zone
          key={`lane-${r}`}
          x={(lane.from + lane.to) / 2}
          y={laneY[r]}
          w={lane.to - lane.from}
          h={lane.h}
          tone={COLOR[r]}
          on={flying(s).some((p) => p.road === r)}
        />
      ))}
      {(["A", "B"] as const).map((r) => (
        <Say
          key={`name-${r}`}
          x={lane.from - v.pick(20, 11)}
          y={laneY[r]}
          size={v.pick(20, 14)}
          text={r}
        />
      ))}
      <Device
        key="from"
        kind="pc"
        x={v.pick(102, 46)}
        y={ends.y}
        size={ends.size}
        label={ko ? "보내는 쪽" : "sender"}
        labelSize={text}
        tone="idle"
      />
      <Device
        key="to"
        kind="server"
        x={v.pick(858, 354)}
        y={ends.y}
        size={ends.size}
        label={ko ? "받는 쪽" : "receiver"}
        labelSize={text}
        tone="idle"
      />
      {lanes.map((flow) => {
        const y = flows ? top + v.pick(12, 14) + (flow - 1) * v.pick(76, 58) : top;
        return name(
          flows
            ? ko
              ? `흐름 ${flow} 의 받은 차례`
              : `flow ${flow}, as received`
            : ko
              ? "받은 차례"
              : "As received",
          y,
          `row-${flow}`,
        );
      })}
      {lanes.flatMap((flow) => {
        const y = flows ? top + v.pick(12, 14) + (flow - 1) * v.pick(76, 58) : top;
        const mine = got.filter((p) => p.flow === flow);
        return Array.from({ length: slots }, (_, i) =>
          mine[i] ? null : (
            <Block
              key={`slot-${flow}-${i}`}
              x={slotX(i)}
              y={y}
              w={seat.w}
              h={seat.h}
              tone="ghost"
            />
          ),
        );
      })}
      {s.packets
        .filter((p) => p.sent <= s.now)
        .map((p) => {
          const mine = got.filter((g) => g.flow === p.flow);
          const i = mine.findIndex((g) => idOf(g) === idOf(p));
          const y = flows ? top + v.pick(12, 14) + (p.flow - 1) * v.pick(76, 58) : top;
          const landed = i >= 0;
          return (
            <Block
              key={`packet-${idOf(p)}`}
              {...(landed ? { x: slotX(i), y } : spot(p))}
              w={landed ? seat.w : chip.w}
              h={landed ? seat.h : chip.h}
              size={chip.size}
              label={String(p.no)}
              tone={tone(p)}
              lift={p.again || (landed && p.arrive === s.now && s.view === "late")}
              from={{ x: v.pick(102, 46), y: ends.y }}
            />
          );
        })}
      {flows ? null : name(ko ? "다음에 달라는 번호" : "Asks for next", ask, "ask")}
      {flows
        ? null
        : got.map((p, i) => (
            <Block
              key={`ask-${i}`}
              x={slotX(i)}
              y={ask}
              w={seat.w}
              h={v.pick(40, 27)}
              size={v.pick(18, 12.5)}
              label={String(p.ask)}
              tone={p.same ? "focus" : "idle"}
              dim={!p.same}
            />
          ))}
      {s.view === "late" ? (
        <Pill
          key="window"
          x={v.cx}
          y={low.y}
          size={low.size}
          text={
            useless(s).length
              ? ko
                ? "잃은 것 0장, 헛되이 다시 보낸 것 1장"
                : "0 lost, 1 sent again for nothing"
              : ko
                ? `한 번에 보내는 양 ${windowOf(s)}장`
                : `up to ${windowOf(s)} packets at a time`
          }
          tone={useless(s).length || resent(s) ? "danger" : "idle"}
        />
      ) : (
        <Pill
          key="time"
          x={v.cx}
          y={low.y}
          size={low.size}
          text={
            flows
              ? ko
                ? `뒤바뀐 것 ${overtaken(s).length}장`
                : `${overtaken(s).length} out of order`
              : ko
                ? `지난 시간 ${s.now}칸`
                : `${s.now} ticks gone`
          }
          tone={settled ? "done" : "idle"}
        />
      )}
    </>
  );
}

export default scene(
  { ko: "패킷마다 번갈아 보내면 느려지는 까닭", en: "Why taking turns packet by packet is slower" },
  { scenarios, describe },
  draw,
);
