import { describe as group, expect, it } from "vitest";
import {
  CLIENT,
  SENT,
  VIP,
  deal,
  macOf,
  scenarios,
  type ArpState,
  type HopState,
  type LoadState,
} from "./frames";

const [hop, arp, load] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("답은 서버가 곧장 보내기", () => {
  it("장비는 MAC 만 바꾸고 IP 는 끝까지 그대로다", () => {
    const f = hop.map((s) => (s as HopState).frame);
    expect([f[1]?.mac, f[2]?.mac]).toEqual([macOf("lb"), macOf("s1")]);
    for (const x of [f[1], f[2]]) expect([x?.from, x?.to]).toEqual([CLIENT, VIP]);
    expect([f[4]?.from, f[4]?.to]).toEqual([VIP, CLIENT]);
  });

  it("라우터가 서버의 MAC 을 적으면 그 서버가 모두 맡고, 장비의 것이면 고르게 나뉜다", () => {
    expect(deal("s3", 8)).toEqual({ s1: 0, s2: 0, s3: 8 });
    expect(deal("lb", 3)).toEqual({ s1: 1, s2: 1, s3: 1 });
    const s = arp.map((x) => x as ArpState);
    expect(s[1].answers).toHaveLength(4);
    expect(s[2].known).toBe(s[1].answers[0]);
    expect(s[4].answers).toEqual(["lb"]);
  });

  it("답이 곧장 가면 장비가 내보내는 양이 크게 준다", () => {
    const last = load.at(-1) as LoadState;
    expect(last.sent).toEqual(SENT);
    expect(Math.round(SENT.rewrite / SENT.direct)).toBe(42);
  });
});
