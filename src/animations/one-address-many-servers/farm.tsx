"use client";

// 손님 하나, 부하 분산 장비, 서버 셋의 자리와 선. "부하 분산 장비" 묶음의 장면들이 함께 쓴다 (NET-022).
import { Device, Wire, type Point, type StageView, type Tone } from "@/components/stage";
import { SERVERS, type ServerId } from "./frames";

export type Spot = "client" | "lb" | ServerId;
export type Farm = Record<Spot, Point>;

/** 넓은 화면은 오른쪽에, 좁은 화면은 아래에 표를 둘 자리를 비운다 */
export const farmAt = (v: StageView): Farm => {
  const y = v.pick(262, 116);
  const x = v.pick(556, 362);
  const gap = v.pick(150, 74);
  return {
    client: { x: v.pick(84, 51), y },
    lb: { x: v.pick(298, 180), y },
    s1: { x, y: y - gap },
    s2: { x, y },
    s3: { x, y: y + gap },
  };
};

export const farmSize = (v: StageView) => ({
  client: v.pick(80, 42),
  lb: v.pick(88, 46),
  server: v.pick(72, 40),
  text: v.pick(17, 13),
});

/** 서버 앞에 다다른 조각의 자리 */
export const doorOf = (at: Farm, id: ServerId, v: StageView): Point => ({
  x: at[id].x - v.pick(86, 54),
  y: at[id].y,
});

export function FarmWires({
  at,
  first,
  to,
}: {
  at: Farm;
  /** 손님과 장비 사이의 색 */
  first?: Tone;
  /** 서버마다의 색. 없으면 쉬는 선 */
  to?: Partial<Record<ServerId, Tone>>;
}) {
  return (
    <>
      <Wire
        key="client-lb"
        from={at.client}
        to={at.lb}
        tone={first ?? "idle"}
        active={first !== undefined}
      />
      {SERVERS.map((id) => (
        <Wire
          key={`lb-${id}`}
          from={at.lb}
          to={at[id]}
          tone={to?.[id] ?? "idle"}
          active={to?.[id] !== undefined}
        />
      ))}
    </>
  );
}

export function FarmDevices({
  at,
  v,
  ko,
  lift,
  tones = {},
  dim = [],
  names,
}: {
  at: Farm;
  v: StageView;
  ko: boolean;
  lift?: Spot;
  tones?: Partial<Record<Spot, Tone>>;
  dim?: readonly Spot[];
  /** 서버 이름 아래의 작은 글자 */
  names?: Partial<Record<Spot, string>>;
}) {
  const size = farmSize(v);
  const common = (id: Spot) => ({
    ...at[id],
    labelSize: size.text,
    tone: tones[id] ?? ("idle" as const),
    lift: lift === id,
    dim: dim.includes(id),
    sub: names?.[id],
  });
  return (
    <>
      <Device
        key="client"
        kind="pc"
        size={size.client}
        label={ko ? "손님" : "customer"}
        {...common("client")}
      />
      <Device
        key="lb"
        kind="balancer"
        size={size.lb}
        label={ko ? "분산 장비" : "balancer"}
        {...common("lb")}
      />
      {SERVERS.map((id) => (
        <Device key={id} kind="server" size={size.server} label={id} {...common(id)} />
      ))}
    </>
  );
}
