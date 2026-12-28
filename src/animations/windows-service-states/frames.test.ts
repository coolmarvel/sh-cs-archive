import { describe as suite, expect, it } from "vitest";
import { DEFAULTS, HANDLER_LIMIT, RUNNING, scenarios, startLimit } from "./frames";

suite("서비스의 상태 (CASE-532)", () => {
  const [life, silent] = scenarios("ko");

  it("표는 띄운 직후의 기본값 말고는 서비스가 보고할 때만 바뀐다", () => {
    const rows = life.frames.map((f) => f.state);
    expect(rows.map((s) => s.record.state)).toEqual([
      "STOPPED",
      "START_PENDING",
      "START_PENDING",
      "RUNNING",
      "RUNNING",
      "STOP_PENDING",
      "STOPPED",
    ]);
    expect(rows[1].record).toEqual(DEFAULTS);
    for (const s of rows) {
      if (s.message !== "report" && s.message !== "start") expect(s.changed).toEqual([]);
    }
    // 멈추라는 요청이 전해진 순간에는 아직 아무것도 바뀌지 않는다
    expect(rows[4]).toMatchObject({ message: "stop", record: RUNNING, changed: [] });
  });

  it("멈춤을 받겠다고 밝힌 뒤에만 멈춤 요청이 전해진다", () => {
    for (const f of [...life.frames, ...silent.frames])
      if (f.state.message === "stop") expect(f.state.record.accepts).toBe("STOP");
  });

  it("보고가 끊기면 표는 그대로이고, 핸들러는 30초, 시작은 80초와 대기 힌트까지 기다린다", () => {
    const rows = silent.frames.map((f) => f.state);
    expect(rows.slice(0, 3).map((s) => s.record.state)).toEqual(["RUNNING", "RUNNING", "RUNNING"]);
    expect(rows[2]).toMatchObject({ work: "frozen", waited: HANDLER_LIMIT, code: 1053 });
    expect(startLimit(rows[3].record)).toBe(85);
    expect(rows[4]).toMatchObject({ work: "frozen", message: null, changed: [] });
    // 시간이 지나도 바뀌는 것은 표가 아니라 이벤트 로그다
    expect(rows[5]).toMatchObject({ waited: 85, code: 7022, work: "frozen", changed: [] });
    expect(rows[5].record).toEqual(rows[4].record);
  });
});
