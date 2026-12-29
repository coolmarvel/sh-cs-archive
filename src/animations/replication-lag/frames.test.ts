import { describe, expect, it } from "vitest";
import { PLACES, STEP, VALUES, behind, describe as say, positionOf, scenarios } from "./frames";

const [walk, replay, network] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("복제 지연 장면", () => {
  it("네 위치는 차례로 가고, 뒤의 것이 앞의 것보다 앞서지 않는다", () => {
    expect(STEP).toBe(112);
    expect(walk.slice(2).map((s) => s.moved)).toEqual(PLACES.map((p) => [p]));
    for (const s of [...walk, ...replay, ...network]) {
      const list = [s.end, ...PLACES.map((p) => s.at[p])];
      list.slice(1).forEach((n, i) => expect(n).toBeLessThanOrEqual(list[i]));
    }
  });

  it("다시 하기만 멈추면 로그는 대기 서버의 디스크에 다 있다", () => {
    expect(replay.map(behind)).toEqual([0, 0, 112, 224, 0]);
    for (const s of replay) expect(s.at.flush).toBe(s.end);
    expect(replay.map((s) => VALUES[s.at.replay])).toEqual([70, 70, 70, 70, 20]);
  });

  it("길이 막히면 보낸 위치만 간다", () => {
    expect(network.map((s) => positionOf(s.at.sent))).toEqual([1112, 1112, 1224, 1336, 1336]);
    for (const s of network) expect([s.at.write, s.at.flush, s.at.replay]).toEqual([1, 1, 1]);
    expect(network.at(-1)?.down).toBe(true);
  });

  it("말로 옮긴 상태", () => {
    expect(say(replay[3])).toContain(
      "로그의 끝 1336 / 보냄 1336, 씀 1336, 내림 1336, 다시 함 1112",
    );
    expect(say(network[4])).toContain("읽으면 70 / 길이 막힘 / 주 서버 꺼짐");
  });
});
