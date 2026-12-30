import { describe as group, expect, it } from "vitest";
import { falseLink, lines, roadOf, scenarios, trail, valueOf } from "./frames";

const [usual, fixed, three] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));
const stops = (s: (typeof usual)[number]) => lines(s).map((l) => l.stops.join(" "));

group("없는 길이 보이는 traceroute", () => {
  it("탐침마다 포트가 다르면 이어지지 않은 두 라우터가 잇달아 찍힌다", () => {
    expect(stops(usual[4])).toEqual(["R", "A1", "B2"]);
    expect(falseLink(usual[4])).toEqual(["A1", "B2"]);
    expect(stops(usual[5])).toEqual(["R", "B1", "A2"]);
    const ports = usual[4].probes.map((p) => [p.from, p.to].join());
    expect(new Set(ports).size).toBe(3);
  });

  it("포트를 묶으면 값이 같아 늘 한 길로 간다", () => {
    expect(new Set(fixed[3].probes.map(valueOf)).size).toBe(1);
    expect(stops(fixed[3])).toEqual(["R", "A1", "A2"]);
    expect(falseLink(fixed[3])).toBeNull();
    expect(stops(fixed[4])).toEqual(["R", "B1", "B2"]);
  });

  it("셋씩 보내면 한 줄에 두 길의 라우터가 섞인다", () => {
    expect(stops(three[2])).toEqual(["A1 B1 A1", "B2 B2 A2"]);
    for (const p of three[2].probes) expect(trail(p)[1]).toBe(`${roadOf(p)}1`);
  });
});
