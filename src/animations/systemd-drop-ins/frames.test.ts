import { describe, expect, it } from "vitest";
import { DROP_IN, PACKAGE, merge, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("드롭인과 daemon-reload (OS-010)", () => {
  it("드롭인은 적힌 줄만 덮고 나머지는 본 파일의 값이다", () => {
    expect(merge(PACKAGE[1], DROP_IN)).toEqual({ Restart: "always", TimeoutStopSec: "60s" });
    expect(merge(PACKAGE[1], null)).toEqual(PACKAGE[1]);
  });

  it("본 파일을 직접 고친 줄은 패키지를 갱신하면 사라진다", () => {
    const edited = states.findIndex((s) => s.main.Restart === "always");
    expect(states[edited].version).toBe(1);
    expect(states[edited + 1]).toMatchObject({ version: 2, main: PACKAGE[1], lost: true });
  });

  it("다시 읽기 전에는 디스크와 메모리가 다르고, 읽으면 본 파일 다음에 드롭인이 덮인다", () => {
    const reading = states.map((s) => s.reading);
    expect(reading.filter(Boolean)).toEqual(["main", "dropIn"]);
    expect(states[reading.indexOf("main") - 1].memory).toEqual(PACKAGE[0]);
    expect(states[reading.indexOf("dropIn")].memory).toEqual(merge(PACKAGE[1], DROP_IN));
  });

  it("다음 갱신에도 내 줄과 새 본 파일이 함께 산다", () => {
    expect(states.at(-1)!.memory).toEqual({ Restart: "always", TimeoutStopSec: "30s" });
  });
});
