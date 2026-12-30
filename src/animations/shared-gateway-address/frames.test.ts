import { describe as group, expect, it } from "vitest";
import { PRIORITY, SHARED, patience, scenarios, skew, tenths } from "./frames";

const [alone, share, back] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("게이트웨이 둘이 주소 하나를 함께 쓰기", () => {
  it("우선값이 클수록 짧게 기다린다", () => {
    expect([patience(150), patience(100)].map(tenths)).toEqual([3.4, 3.6]);
    expect(patience(100)).toBeCloseTo(3.609, 3);
    expect(skew(PRIORITY.R2)).toBeCloseTo(0.609, 3);
    // 함께 쓰는 MAC 의 끝자리는 묶음의 번호(10)다
    expect(parseInt(SHARED.mac.slice(-2), 16)).toBe(10);
  });

  it("하나만 알면 그 하나가 꺼질 때 나갈 길이 없다", () => {
    expect(alone.map((s) => s.packet?.out ?? null)).toEqual([null, true, false, null]);
  });

  it("알림이 끊기면 참는 시간이 지나야 예비가 나서고, 그 뒤에 스위치의 표가 바뀐다", () => {
    expect(share.map((s) => s.active.join())).toEqual(["R1", "R1", "R1", "", "R2", "R2", "R2"]);
    expect(share.map((s) => s.port)).toEqual(["R1", "R1", "R1", "R1", "R1", "R2", "R2"]);
    expect(share[3].wait!.gone).toBeLessThan(share[3].wait!.limit);
    expect(share[4].wait!.gone).toBe(share[4].wait!.limit);
  });

  it("돌아온 R1 이 나서면 R2 는 그 알림을 듣고 물러나고, 그만둔다고 알리면 바로 이어받는다", () => {
    expect(back.map((s) => s.active.join())).toEqual(["R2", "R1,R2", "R1", "", "R2"]);
    expect(back.map((s) => s.port)).toEqual(["R2", "R2", "R1", "R1", "R2"]);
    expect(back[4].wait!.limit).toBe(0.6);
  });
});
