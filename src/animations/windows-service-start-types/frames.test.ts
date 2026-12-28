import { describe as suite, expect, it } from "vitest";
import {
  MOMENTS,
  NAMES,
  TYPES,
  WAKERS,
  scenarios,
  type AfterState,
  type WakeState,
} from "./frames";

suite("서비스의 시작 유형 (CASE-533)", () => {
  const [after, wake] = scenarios("ko");

  it("자동, 지연, 트리거의 차례로 뜨고, 스스로 멈춘 자동 서비스와 거절되는 사용 안 함이 있다", () => {
    const rows = after.frames.map((f) => f.state as AfterState);
    expect(rows.map((s) => s.moment)).toEqual([...MOMENTS]);
    expect(rows.map((s) => s.running)).toEqual([
      [],
      ["Spooler"],
      ["Spooler", "MapsBroker"],
      ["Spooler"],
      ["Spooler", "WPDBusEnum"],
      ["Spooler", "WPDBusEnum"],
    ]);
    expect(rows.map((s) => s.refused)).toEqual([false, false, false, false, false, true]);
    expect(rows[5].now).toBe("RemoteRegistry");
    expect(NAMES.map((n) => TYPES[n])).toEqual(["auto", "delayed", "manual", "disabled"]);
  });

  it("수동 서비스는 켤 때 지나치고 셋 가운데 하나가 깨운다", () => {
    expect(wake.frames.map((f) => (f.state as WakeState).by)).toEqual([null, ...WAKERS]);
  });
});
