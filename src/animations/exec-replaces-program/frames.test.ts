import { describe, expect, it } from "vitest";
import { execve, runLoop, scenarios, type ExecView } from "./frames";

const prog: ExecView = {
  pid: 200,
  ppid: 100,
  program: "prog",
  buffer: "hi",
  fds: [
    { nums: "0, 1, 2", what: "tty", cloexec: false, open: true },
    { nums: "3", what: "data.txt", pos: 2, cloexec: false, open: true },
    { nums: "4", what: "secret", cloexec: true, open: true },
  ],
  usr1: "handler",
  usr2: "ignore",
  threads: 2,
  cwd: "/tmp",
};

describe("execve 규칙 (실험: PID, 작업 디렉터리, 3번 위치 2 는 남고 4번 닫힘, USR1 기본, USR2 무시, 스레드 1)", () => {
  it("PID, PPID, 작업 디렉터리, 위치는 남고 메모리와 버퍼는 바뀐다", () => {
    const after = execve(prog, "uname");
    expect([after.pid, after.ppid, after.cwd]).toEqual([200, 100, "/tmp"]);
    expect(after.program).toBe("uname");
    expect(after.buffer).toBeNull();
    expect(after.fds[1]).toEqual(prog.fds[1]);
  });

  it("close-on-exec 만 닫히고, 잡던 시그널은 기본으로, 무시는 그대로, 스레드는 하나", () => {
    const after = execve(prog, "uname");
    expect(after.fds.map((f) => f.open)).toEqual([true, true, false]);
    expect([after.usr1, after.usr2, after.threads]).toEqual(["default", "ignore", 1]);
  });
});

describe("_exit 를 빠뜨린 반복문", () => {
  it("세 번 돌면 1, 2, 4, 8 로 늘고, _exit 가 있으면 하나만 남는다", () => {
    expect(runLoop(3, false).map((h) => h.length)).toEqual([2, 4, 8]);
    expect(runLoop(3, true).map((h) => h.length)).toEqual([1, 1, 1]);
  });

  it("각 단계의 부모 관계: 104 ~ 107 은 100 ~ 103 이 하나씩 낳는다", () => {
    const last = runLoop(3, false)[2];
    expect(last.slice(4).map((p) => [p.pid, p.parent])).toEqual([
      [104, 100],
      [105, 101],
      [106, 102],
      [107, 103],
    ]);
  });
});

describe("exec-replaces-program 장면", () => {
  it("실패 시나리오: 부모가 마지막에 127 을 읽는다", () => {
    const fail = scenarios("ko")[1];
    const last = fail.frames.at(-1)!.state;
    expect(last).toEqual({ mode: "fail", child: "reaped", status: 127 });
  });

  it("빠뜨린 반복문 시나리오: 끝을 찍은 프로세스가 8, 고친 뒤 1", () => {
    const loop = scenarios("ko")[2].frames.map((f) => f.state);
    const ended = loop.map((s) => (s.mode === "loop" ? s.ended : -1));
    expect(ended.slice(-2)).toEqual([8, 1]);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
