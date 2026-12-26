import { describe, expect, it } from "vitest";
import { accept, scenarios, type PlacesState, type ReloadState } from "./frames";

describe("crontab 이 사는 곳 (OS-012)", () => {
  it("개인 표는 주인으로, 시스템 표는 적힌 사용자로 돈다", () => {
    expect(accept({ id: "own", place: "app", line: "0 2 * * * backup.sh" })).toEqual({
      kind: "ok",
      user: "app",
      command: "backup.sh",
    });
    expect(
      accept({ id: "etc", place: "/etc/crontab", line: "17 * * * * root hourly.sh" }),
    ).toMatchObject({ user: "root", command: "hourly.sh" });
  });

  it("사용자 칸을 빠뜨리면 파일째 버려지고, 점이 든 이름은 읽지 않는다", () => {
    const line = "5 4 * * * www report.sh --all";
    expect(accept({ id: "drop", place: "/etc/cron.d/report", line }).kind).toBe("ok");
    expect(accept({ id: "drop", place: "/etc/cron.d/report.cron", line }).kind).toBe("skipped");
    expect(
      accept({ id: "drop", place: "/etc/cron.d/report", line: "5 4 * * * report.sh --all" }),
    ).toEqual({ kind: "rejected", user: "report.sh" });
  });

  it("장면은 두 실수를 차례로 보여 주고 마지막에 셋 다 돈다", () => {
    const states = scenarios("ko")[0].frames.map((f) => f.state as PlacesState);
    const drop = states.map((s) => accept(s.tables[2]).kind);
    expect(drop).toEqual(["ok", "ok", "ok", "ok", "rejected", "skipped", "ok"]);
  });

  it("고친 표는 다음 분에, 견주기 전에 다시 읽힌다", () => {
    const states = scenarios("ko")[1].frames.map((f) => f.state as ReloadState);
    expect(states.map((s) => s.act)).toEqual(["compare", "sleep", "reread", "compare"]);
    expect(states.map((s) => s.disk === s.memory)).toEqual([true, false, true, true]);
    expect(states.findIndex((s) => s.runs)).toBe(3);
  });
});
