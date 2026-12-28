import { describe, expect, it } from "vitest";
import { OLD, describe as say, redo, scenarios, tear, type LogRecord } from "./frames";

const [plain, copy, double] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const change: LogRecord = { value: 130, end: 1144, copy: false };

describe("찢어진 페이지 장면", () => {
  it("온전한 옛 페이지에는 로그를 다시 할 수 있다", () => {
    expect(redo(OLD, change)).toEqual({ lsn: 1144, value: 130 });
  });

  it("앞 조각만 새것이면 건너뛰어서 값을 잃는다", () => {
    const torn = tear(redo(OLD, change), OLD);
    expect(torn).toEqual({ lsn: 1144, value: 100 });
    expect(redo(torn, change)).toEqual(torn);
    expect(plain.at(-1)).toMatchObject({ lost: true, memory: { value: 100 } });
  });

  it("통째로 적은 사본은 페이지가 어떻게 찢어졌든 되살린다", () => {
    const next: LogRecord = { value: 90, end: 1216, copy: false };
    const right = { lsn: 1216, value: 90 };
    for (const page of [
      OLD,
      tear(right, OLD),
      { lsn: OLD.lsn, value: 90 },
      { lsn: 1144, value: 90 },
      right,
    ])
      expect(redo(redo(page, { ...change, copy: true }), next)).toEqual(right);
    expect(copy.map((s) => s.memory?.value ?? null)).toEqual([130, 90, null, 130, 90]);
  });

  it("두 번 쓰면 어느 쪽을 쓰다 꺼져도 온전한 것이 하나는 있다", () => {
    const whole = (p: { lsn: number; value: number }) =>
      (p.lsn === 900 && p.value === 100) || (p.lsn === 1144 && p.value === 130);
    for (const s of double) expect([s.home, s.spare!].filter(whole).length).toBeGreaterThan(0);
    expect(double[2].home).toEqual({ lsn: 1144, value: 130 });
    expect(double[4].memory).toEqual({ lsn: 1144, value: 130 });
  });

  it("말로 옮긴 상태", () => {
    expect(say(plain[2])).toBe(
      "꺼짐 / 메모리 비었음 / 제자리 LSN 1144 B=100 (찢어짐) / 로그 B=130 끝 1144",
    );
  });
});
