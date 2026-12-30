"use client";

// 두 층의 스위치와 그 사이의 선 하나. "태그와 트렁크" 와 "네이티브 VLAN" 의 그림이다.
// 위는 두 층(스위치에 붙은 칸이 포트, 칸 안이 VLAN 번호), 아래는 지금 오가는 프레임을 크게 펼친 것이다.
import {
  Block,
  Cross,
  Device,
  Pill,
  Say,
  Wire,
  Zone,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { PCS, SIDE, VLAN, type PcId, type TrunkState } from "./trunk";

const COLOR: Record<number, Tone> = { 10: "violet", 20: "teal" };
/** 이더넷 헤더 14바이트에 ARP 28바이트. 태그가 끼면 4바이트가 는다 */
const BYTES = { dst: 6, src: 6, tag: 4, type: 2, data: 28 } as const;

export function drawTwoSwitches(s: TrunkState, v: StageView, ko: boolean) {
  const hub: Record<1 | 2, Point> = v.pick(
    { 1: { x: 276, y: 206 }, 2: { x: 684, y: 206 } },
    { 1: { x: 200, y: 74 }, 2: { x: 200, y: 252 } },
  );
  const at: Record<PcId, Point> = v.pick(
    { a: { x: 96, y: 106 }, b: { x: 96, y: 290 }, c: { x: 864, y: 106 }, d: { x: 864, y: 290 } },
    { a: { x: 50, y: 74 }, b: { x: 350, y: 74 }, c: { x: 50, y: 252 }, d: { x: 350, y: 252 } },
  );
  const plate = v.pick({ w: 42, h: 36 }, { w: 30, h: 24 });
  const port = (pc: PcId): Point => {
    const { x, y } = hub[SIDE[pc]];
    return v.narrow
      ? { x: x + (at[pc].x < x ? -50 : 50), y }
      : { x: x + (SIDE[pc] === 1 ? -70 : 70), y: y + (VLAN[pc] === 10 ? -23 : 23) };
  };
  const ends: Record<1 | 2, Point> = v.pick(
    { 1: { x: 360, y: 206 }, 2: { x: 600, y: 206 } },
    { 1: { x: 200, y: 112 }, 2: { x: 200, y: 214 } },
  );
  const f = s.frame;
  const near = f ? SIDE[f.src] : 1;
  const far = near === 1 ? 2 : 1;
  const tone: Tone = f ? COLOR[VLAN[f.src]] : "idle";
  /** 받는 스위치가 읽은 번호의 색. 약속이 어긋나면 보낸 색과 다르다 */
  const seen: Tone = s.read ? COLOR[s.read] : tone;
  const lane = (side: 1 | 2): Point =>
    v.pick({ x: hub[side].x, y: 108 }, { x: 281, y: side === 1 ? 118 : 210 });
  const heard = s.heard[0];
  const spot: Record<TrunkState["at"], Point> = {
    near: lane(near),
    trunk: v.pick({ x: 480, y: 108 }, { x: 281, y: 164 }),
    far: lane(far),
    out: heard
      ? v.pick({ x: at[heard].x, y: 216 }, { x: at[heard].x < 200 ? 128 : 272, y: 300 })
      : lane(far),
  };
  const where = spot[s.at];
  const path = !f
    ? undefined
    : s.at === "near"
      ? [at[f.src], port(f.src), hub[near], where]
      : s.at === "out" && heard
        ? [lane(far), hub[far], port(heard), where]
        : undefined;
  const name = (pc: PcId) =>
    `${VLAN[pc] === 10 ? (ko ? "급여" : "Payroll") : ko ? "손님" : "Guest"} ${pc.toUpperCase()}`;
  const ask = f ? (ko ? `${f.wants.toUpperCase()} 찾기` : `find ${f.wants.toUpperCase()}`) : "";
  const tagText =
    s.tag === null
      ? undefined
      : s.tag
        ? ko
          ? `태그 ${s.tag}`
          : `tag ${s.tag}`
        : ko
          ? "태그 없음"
          : "no tag";
  const wrong = (pc: PcId) => s.heard.includes(pc) && f?.wants !== pc;
  const joined = (pc: PcId) => s.linked === "groups" || (s.linked === "leak" && "ad".includes(pc));

  // 아래의 펼친 프레임: 출발지와 타입 사이가 벌어지고 나서 태그가 들어간다
  const cells = f
    ? ([
        ["dst", ko ? "목적지" : "To", ko ? "모두" : "all"],
        ["src", ko ? "출발지" : "From", f.src.toUpperCase()],
        ...(s.tag ? [["tag", ko ? "태그" : "Tag", `VLAN ${s.tag}`] as const] : []),
        ["type", ko ? "타입" : "Type", "ARP"],
        ["data", ko ? "데이터" : "Data", ask],
      ] as const)
    : [];
  const wide = { dst: 118, src: 118, tag: 132, type: 104, data: 214 } as const;
  const slim = { dst: 62, src: 62, tag: 74, type: 54, data: 92 } as const;
  const gap = v.pick(8, 5);
  const span = cells.reduce((n, [id]) => n + v.pick(wide[id], slim[id]) + gap, -gap);
  const stripY = v.pick(448, 398);
  let run = v.cx - span / 2;
  const strip = cells.map(([id, label, sub]) => {
    const w = v.pick(wide[id], slim[id]);
    run += w + gap;
    return { id, label, sub, w, x: run - gap - w / 2 };
  });
  const total = strip.reduce((n, { id }) => n + BYTES[id], 0);

  return (
    <>
      {([1, 2] as const).map((side) => (
        <Zone
          key={`floor-${side}`}
          x={v.pick(side === 1 ? 218 : 742, 200)}
          y={v.pick(203, side === 1 ? 74 : 256)}
          w={v.pick(372, 376)}
          h={v.pick(340, side === 1 ? 132 : 140)}
          label={ko ? `${side}층` : `Floor ${side}`}
          labelAt={v.pick(side === 1 ? "right" : "left", "center")}
          under={v.narrow && side === 2}
        />
      ))}
      <Wire
        key="trunk"
        from={ends[1]}
        to={ends[2]}
        tone={s.linked === "leak" ? "danger" : s.linked ? "active" : "idle"}
        active={s.linked !== null}
      />
      {s.at === "trunk" ? (
        <Wire key={`cross-${s.no}`} from={ends[near]} to={ends[far]} tone={tone} active />
      ) : null}
      {PCS.map((pc) => (
        <Wire
          key={`w-${pc}`}
          from={at[pc]}
          to={port(pc)}
          tone={!joined(pc) ? "idle" : s.linked === "leak" ? "danger" : COLOR[VLAN[pc]]}
          active={joined(pc)}
        />
      ))}
      {f && s.at === "near" && !s.dropped ? (
        <Wire key={`in-${s.no}`} from={at[f.src]} to={port(f.src)} tone={tone} active />
      ) : null}
      {s.heard.map((pc) => (
        <Wire
          key={`out-${s.no}-${pc}`}
          from={port(pc)}
          to={at[pc]}
          tone={wrong(pc) ? "danger" : seen}
          active
        />
      ))}
      {PCS.map((pc) => (
        <Device
          key={pc}
          kind="pc"
          {...at[pc]}
          size={v.pick(84, 48)}
          label={name(pc)}
          labelSize={v.pick(19, 13)}
          tone={
            s.failed === pc || wrong(pc) || (s.linked === "leak" && joined(pc))
              ? "danger"
              : COLOR[VLAN[pc]]
          }
          lift={s.heard.includes(pc)}
          after={s.heard.includes(pc) ? 1 : 0}
        />
      ))}
      {([1, 2] as const).map((side) => (
        <Device
          key={`sw-${side}`}
          kind="switch"
          {...hub[side]}
          size={v.pick(100, 66)}
          tone={
            f && ((s.at === "near") === (side === near) || s.at === "trunk") ? "active" : "idle"
          }
        />
      ))}
      {PCS.map((pc) => (
        <Block
          key={`port-${pc}`}
          {...port(pc)}
          {...plate}
          size={v.pick(19, 13)}
          label={String(VLAN[pc])}
          tone={COLOR[VLAN[pc]]}
          lift={f?.src === pc && s.at === "near" && !s.dropped}
        />
      ))}
      {([1, 2] as const).map((side) => (
        <Block
          key={`end-${side}`}
          {...ends[side]}
          w={v.pick(70, 58)}
          h={plate.h}
          size={v.pick(19, 13)}
          label={s.ends[side].allowed.join(" ")}
          tone="dark"
          lift={s.dropped && side === near}
        />
      ))}
      {([1, 2] as const).map((side) => {
        const { native } = s.ends[side];
        if (!native) return null;
        const none = ko ? "태그 없음" : "no tag";
        const { x, y } = ends[side];
        const lines = v.narrow ? [`${none} = ${native}`] : [none, `= ${native}`];
        return lines.map((text, i) => (
          <Say
            key={`native-${side}-${i}`}
            x={v.pick(x, 164)}
            anchor={v.pick("middle", "end")}
            y={v.pick(y + 34 + i * 21, y)}
            text={text}
            size={v.pick(16, 12.5)}
            tone={COLOR[native] as "violet" | "teal"}
          />
        ));
      })}
      {f ? (
        <Block
          key={`frame-${s.no}`}
          {...where}
          w={v.pick(104, 82)}
          h={v.pick(tagText ? 58 : 44, tagText ? 38 : 30)}
          size={v.pick(19, 13)}
          label={ask}
          sub={tagText}
          mono={false}
          tone={s.dropped ? "danger" : s.at === "trunk" ? tone : seen}
          from={at[f.src]}
          via={path}
        />
      ) : null}
      {s.dropped ? (
        <Cross
          key="dropped"
          x={where.x + v.pick(52, -41)}
          y={where.y - v.pick(22, 15)}
          r={v.pick(15, 10)}
        />
      ) : null}
      {s.failed ? (
        <Cross
          key="failed"
          x={at[s.failed].x + v.pick(37, 21)}
          y={at[s.failed].y - v.pick(30, 17)}
          r={v.pick(15, 10)}
        />
      ) : null}
      {strip.map(({ id, label, sub, w, x }) => (
        <Block
          key={`cell-${id}`}
          x={x}
          y={stripY}
          w={w}
          h={v.pick(66, 42)}
          size={v.pick(20, 13)}
          label={label}
          sub={sub}
          mono={false}
          tone={id === "tag" ? tone : "dark"}
          lift={id === "tag"}
          dim={s.dropped}
          after={id === "tag" ? 1 : 0}
        />
      ))}
      {strip.map(({ id, x }) => (
        <Say
          key={`bytes-${id}`}
          x={x}
          y={stripY + v.pick(50, 32)}
          text={ko ? `${BYTES[id]}바이트` : `${BYTES[id]} B`}
          size={v.pick(16, 12)}
          dim
          after={id === "tag" ? 1 : 0}
        />
      ))}
      {f ? (
        <Say
          key="total"
          x={v.cx}
          y={stripY - v.pick(54, 34)}
          text={ko ? `지금 이 프레임: ${total}바이트` : `This frame now: ${total} bytes`}
          size={v.pick(18, 13)}
          tone={s.tag ? (tone as "violet" | "teal") : undefined}
        />
      ) : null}
      {s.note ? (
        <Pill
          key="note"
          x={v.cx}
          y={v.pick(438, 388)}
          text={s.note.text}
          tone={s.note.tone}
          size={v.pick(21, 14)}
        />
      ) : null}
    </>
  );
}
