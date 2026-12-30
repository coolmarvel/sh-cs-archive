// 주소 둘로 겨루는 규칙 (RFC 8305 5절을 주소 둘로 줄인 것). 시간의 단위는 ms, 첫 연결을 청한 때가 0 이다.

/** IPv6 를 먼저 보내고 IPv4 를 보내기까지 기다리는 시간. curl 의 기본값 */
export const HEAD_START = 200;

export type Family = "six" | "four";

export interface Runner {
  start: number;
  /** 답이 와서 열리는 때. 답이 없는 길이면 null */
  opens: number | null;
}

export interface Race {
  /** 앞의 것이 제때 열리면 출발하지 않는다 */
  runners: Record<Family, Runner | null>;
  winner: Family | null;
}

/** 왕복 시간이 six 와 four 인 두 길로 겨룬다. null 은 답이 없는 길 */
export function race(six: number | null, four: number | null, head = HEAD_START): Race {
  const first: Runner = { start: 0, opens: six };
  if (six !== null && six <= head) return { runners: { six: first, four: null }, winner: "six" };
  const second: Runner = { start: head, opens: four === null ? null : head + four };
  const late = (at: number | null) => at ?? Infinity;
  const winner =
    first.opens === second.opens ? null : late(first.opens) < late(second.opens) ? "six" : "four";
  return { runners: { six: first, four: second }, winner };
}

/** 시간 줄의 막대. shut 은 다른 쪽이 먼저 열려 거둔 것 */
export interface Bar {
  from: number;
  to: number;
  state: "asking" | "open" | "shut";
}

/** 시각 clock 의 막대. 아직 출발하지 않았으면 null */
export function barAt({ runners, winner }: Race, family: Family, clock: number): Bar | null {
  const runner = runners[family];
  if (!runner || clock < runner.start) return null;
  const from = runner.start;
  const end = winner ? runners[winner]!.opens! : Infinity;
  if (clock < end) return { from, to: clock, state: "asking" };
  if (family === winner) return { from, to: end, state: "open" };
  // 거둔 쪽에도 늦은 답은 온다. 그때까지 막대를 늘인다
  return { from, to: Math.min(clock, runner.opens ?? end), state: "shut" };
}
