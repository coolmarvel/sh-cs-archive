"use client";

// 위에 분산 장비, 가운데에 서버의 방 셋, 아래에 함께 쓰는 저장소. "어느 서버로 보낼까" 묶음의 두 장면이 함께 쓴다 (NET-023).
import {
  Block,
  Cross,
  Device,
  Say,
  Wire,
  spread,
  type Point,
  type StageView,
  type Tone,
} from "@/components/stage";
import { SERVERS, type ServerId } from "./frames";

export interface HallSize {
  /** 분산 장비 위에 놓는 것의 높이 (틈까지) */
  head: number;
  /** 분산 장비의 그림 */
  icon: number;
  /** 분산 장비에서 방까지 */
  fall: number;
  room: { w: number; h: number };
  /** 방 아래의 저장소: 선, 그림, 이름의 높이. 없으면 그리지 않는다 */
  store: { wire: number; icon: number; name: number } | null;
}

export function hallAt(v: StageView, size: HallSize) {
  const { head, icon, fall, room, store } = size;
  const total = head + icon + fall + room.h + (store ? store.wire + store.icon + store.name : 0);
  const top = v.cy - total / 2;
  const lb = { x: v.cx, y: top + head + icon / 2 };
  const roomTop = lb.y + icon / 2 + fall;
  return {
    ...size,
    top,
    lb,
    roomTop,
    at: (id: ServerId): Point => ({
      x: spread(v.cx, SERVERS.length, room.w + v.pick(34, 9), SERVERS.indexOf(id)),
      y: roomTop + room.h / 2,
    }),
    storeAt: store && { x: v.cx, y: roomTop + room.h + store.wire + store.icon / 2 },
  };
}
export type Hall = ReturnType<typeof hallAt>;

/** 분산 장비에서 서버의 방으로 가는 길. 옆으로 나가 방 위에서 꺾인다 */
export function Road({ hall, id, tone, active }: RoadProps) {
  const { lb, icon, roomTop } = hall;
  const to = { x: hall.at(id).x, y: roomTop - 3 };
  const side = Math.sign(to.x - lb.x);
  const look = { tone, active, free: true };
  return side === 0 ? (
    <Wire key={`road-${id}`} from={{ x: lb.x, y: lb.y + icon * 0.46 }} to={to} {...look} />
  ) : (
    <Wire
      key={`road-${id}`}
      from={{ x: lb.x + side * icon * 0.56, y: lb.y }}
      bend={[{ x: to.x, y: lb.y }]}
      to={to}
      {...look}
    />
  );
}
interface RoadProps {
  hall: Hall;
  id: ServerId;
  tone: Tone;
  active: boolean;
}

/** 방 앞에 다다른 조각. 길을 따라 온다 */
export function Visitor({
  hall,
  v,
  id,
  name,
  text,
  tone,
  start,
}: {
  hall: Hall;
  v: StageView;
  id: ServerId;
  /** 장면에서 이 조각을 가리키는 이름 */
  name: string;
  text: string;
  tone: Tone;
  /** 떠나는 곳. 없으면 분산 장비 */
  start?: Point;
}) {
  const h = v.pick(32, 24);
  const goal = { x: hall.at(id).x, y: hall.roomTop - v.pick(12, 9) - h / 2 };
  const turns = goal.x === hall.lb.x ? [goal] : [{ x: goal.x, y: hall.lb.y }, goal];
  return (
    <Block
      key={name}
      {...goal}
      w={v.pick(78, 50)}
      h={h}
      size={v.pick(16, 12.5)}
      label={text}
      mono={false}
      tone={tone}
      from={start ?? hall.lb}
      via={start ? [hall.lb, ...turns] : turns}
    />
  );
}

export function BalancerSign({ hall, v, ko }: { hall: Hall; v: StageView; ko: boolean }) {
  const { lb, icon } = hall;
  return (
    <>
      <Device key="lb" kind="balancer" {...lb} size={icon} tone="idle" />
      <Say
        key="lb-name"
        x={lb.x + icon * 0.64}
        y={lb.y - v.pick(17, 13)}
        anchor="start"
        size={v.pick(17, 13)}
        text={ko ? "분산 장비" : "balancer"}
      />
    </>
  );
}

/** 셋이 함께 쓰는 저장소와 방마다의 선 */
export function Store({
  hall,
  v,
  label,
  tones = {},
  tone = "idle",
  off = false,
}: {
  hall: Hall;
  v: StageView;
  label: string;
  /** 지금 오가는 방의 색 */
  tones?: Partial<Record<ServerId, Tone>>;
  tone?: Tone;
  off?: boolean;
}) {
  const { store, storeAt: at, room, roomTop } = hall;
  if (!store || !at) return null;
  return (
    <>
      {SERVERS.map((id) => {
        const x = hall.at(id).x;
        const from = { x, y: roomTop + room.h + 3 };
        const look = { tone: tones[id] ?? "idle", active: tones[id] !== undefined, free: true };
        return x === at.x ? (
          <Wire key={`store-${id}`} from={from} to={{ x, y: at.y - store.icon * 0.5 }} {...look} />
        ) : (
          <Wire
            key={`store-${id}`}
            from={from}
            bend={[{ x, y: at.y }]}
            to={{ x: at.x + Math.sign(x - at.x) * store.icon * 0.52, y: at.y }}
            {...look}
          />
        );
      })}
      <Device
        key="store"
        kind="db"
        {...at}
        size={store.icon}
        label={label}
        labelSize={v.pick(16, 13)}
        tone={off ? "danger" : tone}
      />
      {off ? (
        <Cross
          key="store-off"
          x={at.x + store.icon * 0.44}
          y={at.y - store.icon * 0.42}
          r={v.pick(11, 8)}
        />
      ) : null}
    </>
  );
}
