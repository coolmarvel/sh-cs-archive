import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("ls-and-mode-bits 장면 단계", () => {
  it("시나리오 0: -rw-r----- 열 글자를 종류, 소유자, 그룹, 그 밖 차례로 푼다", () => {
    const sc = scenarios("ko")[0];
    expect(sc.frames).toHaveLength(5);
    expect(sc.frames[0].state.cells.map((c) => c.label).join("")).toBe("-rw-r-----");
    expect(sc.frames[4].state.metaLabel).toBe("-rw-r----- (640)");
  });

  it("시나리오 1: root 의 0000 읽기 허용, 0644 실행 거부, 0645 허용, 심볼릭 링크 chmod 대상 변경", () => {
    const sc = scenarios("en")[1];
    expect(sc.frames).toHaveLength(4);
    expect(sc.frames[0].state.blocked).toBe(false);
    expect(sc.frames[1].state.blocked).toBe(true);
    expect(sc.frames[2].state.blocked).toBe(false);
    expect(sc.frames[3].state.resultLabel).toContain("644");
  });
});
