import { describe as group, expect, it } from "vitest";
import {
  describe,
  merge,
  open,
  scenarios,
  SYSTEM,
  USER,
  type RouteState,
  type VariableState,
} from "./frames";

const route = (s: VariableState) => s as RouteState;

group("저장된 환경 변수 (CASE-518)", () => {
  it("새 창은 탐색기가 아는 것만 받는다", () => {
    expect(open({ registry: true, explorer: false }, "new").new).toBe(false);
    expect(open({ registry: true, explorer: true }, "new").new).toBe(true);
  });

  it("옛 창의 자식은 옛 창만큼만 안다", () => {
    expect(open({ registry: true, explorer: true, old: false }, "child").child).toBe(false);
  });

  it("같은 이름은 사용자 값이 이기고 Path 는 시스템 뒤에 잇는다", () => {
    expect(merge(SYSTEM, USER)).toEqual({
      TEMP: "AppData\\Local\\Temp",
      Path: ["C:\\Windows\\System32", "C:\\Tools"],
    });
    expect(merge(SYSTEM, {})).toEqual(SYSTEM);
  });

  it("첫 시나리오의 끝: 옛 창과 그 자식만 모른다", () => {
    expect(route(scenarios("ko")[0].frames.at(-1)!.state).has).toEqual({
      registry: true,
      explorer: true,
      old: false,
      new: true,
      child: false,
    });
  });

  it("그림 설명", () => {
    expect(describe(scenarios("en")[1].frames[2].state)).toBe(
      "system and user lists; new window: TEMP=AppData\\Local\\Temp, Path=C:\\Windows\\System32;C:\\Tools",
    );
  });
});
