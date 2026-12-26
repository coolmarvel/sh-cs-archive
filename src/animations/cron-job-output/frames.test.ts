import { describe, expect, it } from "vitest";
import { commandOf, destination, scenarios, type Setup } from "./frames";

const setup = (part: Partial<Setup>): Setup => ({
  toFile: false,
  errToo: false,
  mailer: false,
  ...part,
});

describe("cron 작업의 출력 (OS-012, CASE-503)", () => {
  it("적지 않으면 메일로 가거나 버려진다", () => {
    for (const stream of ["out", "err"] as const) {
      expect(destination(stream, setup({ mailer: true }))).toBe("mail");
      expect(destination(stream, setup({}))).toBe("gone");
    }
  });

  it(">> 만 적으면 표준 오류는 파일에 남지 않는다", () => {
    expect(destination("out", setup({ toFile: true }))).toBe("file");
    expect(destination("err", setup({ toFile: true }))).toBe("gone");
    expect(destination("err", setup({ toFile: true, errToo: true }))).toBe("file");
  });

  it("장면의 명령은 보이는 자리와 맞는다", () => {
    const states = scenarios("ko")[1].frames.map((f) => f.state);
    expect(states.map(commandOf)).toEqual([
      "report.sh >> report.log",
      "report.sh >> report.log",
      "report.sh >> report.log 2>&1",
      "report.sh >> report.log 2>&1",
    ]);
    expect(states[1].spots).toEqual({ out: "file", err: "gone" });
    expect(states[3].spots).toEqual({ out: "file", err: "file" });
  });
});
