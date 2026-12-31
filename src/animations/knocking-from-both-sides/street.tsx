"use client";

// 두 집과 두 공유기를 한 줄로. "공유기 뒤의 두 사람을 잇기" 묶음의 장면들이 함께 쓴다 (NET-024).
import { Device, Wire, type Point, type StageView, type Tone } from "@/components/stage";
import { OUTSIDE, type Side } from "./frames";

export type Stop = "a" | "ra" | "rb" | "b";
export const STOPS: readonly Stop[] = ["a", "ra", "rb", "b"];
export const routerOf = (s: Side): Stop => (s === "a" ? "ra" : "rb");

export interface Street {
  at: Record<Stop, Point>;
  size: number;
  text: number;
}
/** 네 장비의 자리. y 는 그림의 가운데 높이 */
export function streetAt(v: StageView, y: number): Street {
  const x: Record<Stop, number> = v.pick(
    { a: 100, ra: 310, rb: 650, b: 860 },
    { a: 46, ra: 149, rb: 251, b: 354 },
  );
  const at = (id: Stop) => ({ x: x[id], y });
  return {
    at: { a: at("a"), ra: at("ra"), rb: at("rb"), b: at("b") },
    size: v.pick(84, 46),
    text: v.pick(18, 14.3),
  };
}

/** 집 안의 선 둘과, 원하면 두 공유기를 잇는 선까지. 지나간 길은 lit 에 "a-ra" 처럼 적는다 */
export function Street({
  street,
  v,
  ko,
  tones = {},
  lifts = [],
  lit = {},
  between = true,
}: {
  street: Street;
  v: StageView;
  ko: boolean;
  tones?: Partial<Record<Stop, Tone>>;
  lifts?: readonly Stop[];
  /** 선마다 빛나는 색과 방향. back 이면 오른쪽에서 왼쪽으로 */
  lit?: Partial<Record<`${Stop}-${Stop}`, { tone: Tone; back?: boolean; both?: boolean }>>;
  between?: boolean;
}) {
  const { at, size, text } = street;
  const roads = (["a-ra", "ra-rb", "rb-b"] as const).filter((r) => between || r !== "ra-rb");
  const names: Record<Stop, string> = {
    a: "A",
    b: "B",
    ra: ko ? "A 의 공유기" : "A's router",
    rb: ko ? "B 의 공유기" : "B's router",
  };
  // 좁은 화면의 가장자리에는 집 안 주소를 적을 자리가 없다
  const subs: Partial<Record<Stop, string>> = {
    a: v.pick<string | undefined>("192.168.0.10", undefined),
    ra: OUTSIDE.a.split(":")[0],
    rb: OUTSIDE.b.split(":")[0],
    b: v.pick<string | undefined>("192.168.1.20", undefined),
  };
  return (
    <>
      {roads.map((road) => {
        const [l, r] = road.split("-") as [Stop, Stop];
        const on = lit[road];
        return (
          <Wire
            key={`road-${road}`}
            from={on?.back ? at[r] : at[l]}
            to={on?.back ? at[l] : at[r]}
            tone={on?.tone}
            active={Boolean(on)}
            arrow={Boolean(on) && !on?.both}
          />
        );
      })}
      {STOPS.map((id) => (
        <Device
          key={id}
          kind={id === "a" || id === "b" ? "pc" : "router"}
          {...at[id]}
          size={size}
          label={names[id]}
          labelSize={text}
          sub={subs[id]}
          tone={tones[id] ?? "idle"}
          lift={lifts.includes(id)}
        />
      ))}
    </>
  );
}
