// fork, exec, wait 장면의 단계 검사 (OS-019). 기댓값은 lab/out 의 strace 와 프로그램 출력 차례
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, SCENARIO_LABELS, forkFrames, stateLine, type ForkScenario } from "./frames";

const states = (sc: ForkScenario) => forkFrames(sc, "ko").map((f) => f.state);
const slot = (sc: ForkScenario, step: number, pid: number) =>
  states(sc)[step].slots.find((s) => s.pid === pid)!;
const row = (sc: ForkScenario, step: number, pid: number, key: string) =>
  slot(sc, step, pid).rows.find(([k]) => k === key)?.[1];

describe("단계와 설명", () => {
  it("시나리오마다 단계 수가 정해져 있고 설명이 빠지지 않는다", () => {
    expect(SCENARIOS.map((sc) => states(sc).length)).toEqual([13, 10, 9, 11]);
    for (const sc of SCENARIOS)
      for (const locale of LOCALES)
        for (const f of forkFrames(sc, locale)) expect(f.caption, stateLine(f.state)).toBeTruthy();
  });
  it("한국어 설명은 '니다.' 로 끝나고 영어 설명에는 한글이 없다", () => {
    const glyph = new RegExp("[\u2014\u2013\u2190-\u21ff\u2460-\u24ff\u2026]");
    for (const sc of SCENARIOS) {
      for (const f of forkFrames(sc, "ko")) {
        expect(f.caption).toMatch(/니다\.$/);
        expect(f.caption).not.toMatch(glyph);
        expect(f.caption).not.toMatch(/\)[은는이가을를에의와과로도] /);
      }
      for (const f of forkFrames(sc, "en")) {
        expect(f.caption).not.toMatch(/[ㄱ-힝]/);
        expect(f.caption).not.toMatch(glyph);
      }
    }
  });
  it("CASE-239: 두 언어의 상태는 같고 상태 줄은 단계마다 다르다", () => {
    for (const sc of SCENARIOS) {
      const ko = states(sc).map(stateLine);
      expect(forkFrames(sc, "en").map((f) => stateLine(f.state))).toEqual(ko);
      expect(new Set(ko).size).toBe(ko.length);
    }
  });
  it("시나리오 단추는 짧다", () => {
    for (const sc of SCENARIOS) {
      expect(SCENARIO_LABELS.ko[sc].replace(/ /g, "").length).toBeLessThanOrEqual(8);
      expect(SCENARIO_LABELS.en[sc].length).toBeLessThanOrEqual(18);
    }
  });
});

describe("셸의 순서", () => {
  it("CASE-236: strace 로 본 bash 의 호출 차례", () => {
    const calls = states("shell").map((s) => s.op.split("(")[0]);
    expect(calls).toEqual([
      "",
      "read",
      "fork",
      "fork",
      "setpgid",
      "waitpid",
      "tcsetpgrp",
      "open",
      "execve",
      "write",
      "exit",
      "waitpid",
      "tcsetpgrp",
    ]);
  });
  it("CASE-230: fork 는 두 번 돌아온다. 부모는 200, 자식은 0", () => {
    const [a, b] = [states("shell")[2], states("shell")[3]];
    expect([a.actor, a.ret]).toEqual([100, "200"]);
    expect([b.actor, b.ret]).toEqual([200, "0"]);
  });
  it("CASE-231: exec 앞뒤로 프로그램만 바뀐다", () => {
    const before = slot("shell", 7, 200);
    const after = slot("shell", 8, 200);
    expect(after).toEqual({ ...before, prog: "uname" });
    expect(states("shell")[8].changed).toEqual(["200.prog"]);
  });
  it("리다이렉션은 자식의 표에만, 출력은 파일에만", () => {
    expect(row("shell", 12, 100, "fd1")).toBe("tty");
    expect(row("shell", 9, 200, "fd1")).toBe("out.txt");
    const last = states("shell").at(-1)!;
    expect(last.out).toEqual(["Linux"]);
    expect(last.tty.join()).not.toContain("Linux");
  });
  it("앞쪽 그룹은 200 으로 갔다가 100 으로 돌아온다", () => {
    expect(states("shell").map((s) => s.foreground)).toEqual([
      100, 100, 100, 100, 100, 100, 200, 200, 200, 200, 200, 200, 100,
    ]);
  });
});

describe("wait 와 상태", () => {
  it("CASE-233: jobs.c 가 찍은 반환값과 상태 값", () => {
    const waits = states("wait").filter((s) => s.op.startsWith("waitpid"));
    expect(waits.map((s) => s.ret)).toEqual(["0", "301", "0", "302", "-1 ECHILD"]);
    expect(waits.map((s) => s.st)).toEqual([null, 0x0300, 0x0300, 0x000f, 0x000f]);
  });
  it("CASE-232: 좀비는 상태 값을 들고 있다가 거둬지면 사라진다", () => {
    expect(slot("wait", 4, 301)).toMatchObject({ phase: "live", state: "Z" });
    expect(row("wait", 4, 301, "status")).toBe("0x0300");
    expect(slot("wait", 5, 301).phase).toBe("gone");
  });
});

describe("이중 fork", () => {
  it("CASE-234, CASE-235: 401 이 끝나면 402 는 PID 1 의 자식이 되고 SID 는 401 그대로", () => {
    expect(row("daemon", 3, 402, "ppid")).toBe("401");
    expect(row("daemon", 4, 402, "ppid")).toBe("1");
    expect(row("daemon", 4, 402, "sid")).toBe("401");
    expect(states("daemon")[4].edges).toContainEqual([1, 402]);
    expect(states("daemon").at(-1)!.reaped).toEqual([
      [401, 400],
      [402, 1],
    ]);
  });
});

describe("fork 두 번", () => {
  it("CASE-237: 프로세스 넷과 a, b 의 짝 (four.c)", () => {
    const s = states("twice")[4];
    expect(s.slots.every((x) => x.phase === "live")).toBe(true);
    const ab = s.slots.map((x) => ["a", "b"].map((k) => x.rows.find((r) => r[0] === k)![1]));
    expect(ab).toEqual([
      ["501", "502"],
      ["0", "503"],
      ["501", "0"],
      ["0", "0"],
    ]);
    expect(s.edges).toEqual([
      [500, 501],
      [500, 502],
      [501, 503],
    ]);
  });
  it("CASE-238: printf 는 한 번, out.txt 는 네 줄 (twobuf.c)", () => {
    expect(states("twice").filter((s) => s.op.startsWith("printf"))).toHaveLength(1);
    expect(states("twice").map((s) => s.out!.length)).toEqual([0, 0, 0, 0, 0, 1, 1, 2, 3, 3, 4]);
  });
});
