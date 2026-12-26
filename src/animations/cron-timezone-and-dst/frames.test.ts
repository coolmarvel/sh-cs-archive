import { describe, expect, it } from "vitest";
import { at, type Minute } from "../crontab-five-fields/model";
import { LIMIT, TICKS, hhmm, marks, wakeUps, wallClock, type Night } from "./frames";

/** 벽시계가 from 부터 1분씩 가다가 jump 분만큼 한 번 뛴다 */
const jump = (from: Minute, by: number, after = 3): Minute[] =>
  Array.from({ length: after * 2 }, (_, i) => from + i + (i < after ? 0 : by));

const starts = (line: string, wall: Minute[]) =>
  wakeUps([line], wall).flatMap((s, i) => s.map((r) => `${hhmm(wall[i])} for ${hhmm(r.due)}`));

describe("시간대와 서머타임 (OS-012, CASE-504)", () => {
  it("없어진 시각의 작업은 시계가 뛴 직후에 돈다", () => {
    expect(marks("forward").filter((m) => m.line === 0)).toEqual([
      { tick: 2, line: 0, kind: "late", due: "02:30" },
    ]);
  });

  it("두 번 오는 시각의 작업은 처음 한 번만 돈다", () => {
    expect(marks("back").filter((m) => m.line === 0)).toEqual([
      { tick: 1, line: 0, kind: "run", due: "01:30" },
      { tick: 3, line: 0, kind: "skipped", due: "01:30" },
    ]);
  });

  it("별이 든 작업은 벽시계를 그대로 따른다", () => {
    const due = (night: Night) =>
      marks(night).flatMap((m) => (m.line === 1 && m.kind === "run" ? [m.due] : []));
    expect(due("forward")).toEqual(["01:00", "01:30", "03:00", "03:30", "04:00"]);
    expect(due("back")).toEqual(["01:00", "01:30", "01:00", "01:30", "02:00"]);
  });

  it("눈금 밖에서 도는 작업은 없다", () => {
    for (const night of ["forward", "back"] as const)
      wakeUps(["30 2 * * *", "30 1 * * *", "*/30 * * * *"], wallClock(night)).forEach((s, i) => {
        if (s.length > 0) expect(TICKS).toContain(i);
      });
  });

  it("옛 실험(2027-03-14 뉴욕)과 같다: 02:30 은 03:00 에, 0 3 도 03:00 에, * 2 는 돌지 않는다", () => {
    const wall = wallClock("forward");
    expect(starts("30 2 * * *", wall)).toEqual(["03:00 for 02:30"]);
    expect(starts("0 3 * * *", wall)).toEqual(["03:00 for 03:00"]);
    expect(starts("* 2 * * *", wall)).toEqual([]);
    expect(starts("1 3 * * *", wall)).toEqual(["03:01 for 03:01"]);
  });

  it("3시간이 넘게 바뀌면 건너뛴 작업을 채우지 않는다", () => {
    const from = at(2026, 12, 14, 1, 0);
    expect(starts("30 2 * * *", jump(from, LIMIT - 1))).toEqual(["04:02 for 02:30"]);
    expect(starts("30 2 * * *", jump(from, LIMIT))).toEqual([]);
    // 뒤로도 마찬가지다. 3시간 안쪽이면 다시 돌리지 않고, 넘으면 다시 돈다
    const late = at(2026, 12, 14, 5, 0);
    expect(starts("1 5 * * *", jump(late, -4))).toEqual(["05:01 for 05:01"]);
    expect(starts("3 1 * * *", jump(late, -240))).toEqual(["01:03 for 01:03"]);
  });

  it("몇 분 늦게 깨어나면 놓친 분을 모두 돈다", () => {
    const from = at(2026, 12, 14, 1, 0);
    expect(starts("* * * * *", jump(from, 4))).toHaveLength(6 + 4);
    expect(starts("* * * * *", jump(from, 10))).toHaveLength(6);
  });
});
