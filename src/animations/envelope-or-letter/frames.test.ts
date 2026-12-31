import { describe as group, expect, it } from "vitest";
import { scenarios, share, total } from "./frames";

const [envelope, letter, path] = scenarios("ko").map(({ frames }) =>
  frames.map(({ state }) => state),
);

group("봉투만 볼까, 편지까지 읽을까", () => {
  it("읽지 않는 장비는 연결을, 읽는 장비는 요청을 나눈다", () => {
    expect(share(false, 1, 12)).toEqual({ s1: 12, s2: 0, s3: 0 });
    expect(share(false, 12, 12)).toEqual({ s1: 4, s2: 4, s3: 4 });
    expect(share(true, 1, 12)).toEqual({ s1: 4, s2: 4, s3: 4 });
  });

  it("봉투만 보는 장비는 요청을 끝까지 모른다", () => {
    expect(envelope.every((s) => s.request === null && !s.reads)).toBe(true);
    expect(envelope.map(total)).toEqual([0, 0, 6, 6]);
  });

  it("손님 쪽 연결은 하나인데 서버 쪽 연결은 요청을 받은 서버마다 있다", () => {
    expect(letter.map((s) => [s.conns, s.open.length])).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 3],
    ]);
  });

  it("그림의 경로는 그림을 맡은 서버로만 간다", () => {
    for (const s of path.filter((x) => x.moving))
      expect(s.moving?.to === s.images).toBe(s.request?.includes("/img/"));
  });
});
