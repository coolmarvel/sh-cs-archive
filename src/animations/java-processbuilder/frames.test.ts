import { describe, expect, it } from "vitest";
import { Jvm, SIGTERM, exitValueOf, scenarios } from "./frames";

describe("Jvm 모형 (실험: OpenJDK 21.0.13.1)", () => {
  it("시그널로 끝나면 0x80 + 번호: SIGTERM 은 143", () => {
    expect(exitValueOf({ signal: SIGTERM })).toBe(143);
    expect(exitValueOf({ code: 0 })).toBe(0);
  });

  it("두 번의 exec 에도 PID, 서술자, 작업 디렉터리는 그대로", () => {
    const j = new Jvm();
    const pid = j.spawnHelper();
    j.setup(pid, "/tmp", "out.txt");
    j.exec(pid, "uname");
    expect(j.get(pid)).toMatchObject({
      pid: 101,
      program: "uname",
      cwd: "/tmp",
      fd: ["pipe", "out.txt", "pipe"],
    });
  });

  it("reaper 가 거두면 좀비가 남지 않는다", () => {
    const j = new Jvm();
    const pid = j.spawnHelper();
    j.exec(pid, "uname");
    j.exit(pid, { code: 0 });
    expect(j.get(pid).state).toBe("zombie");
    expect(j.reap(pid)).toBe(0);
    expect(j.get(pid).state).toBe("gone");
  });

  it("destroy 는 그 PID 하나만: 손자는 살아남아 1번이 입양, 받아 둔 목록으로 끝낸다", () => {
    const j = new Jvm();
    const sh = j.spawnHelper();
    j.exec(sh, "sh");
    const sleep = j.forkFrom(sh, "sleep 30");
    const kids = j.descendants(sh);
    expect(kids).toEqual([sleep]);
    j.destroy(sh);
    expect(j.reap(sh)).toBe(143);
    expect(j.get(sleep)).toMatchObject({ state: "run", ppid: 1 });
    expect(j.descendants(sh)).toEqual([]);
    kids.forEach((k) => j.destroy(k));
    expect(j.get(sleep).state).toBe("zombie");
  });
});

describe("java-processbuilder 장면", () => {
  it("start: jspawnhelper 에서 uname 으로, 마지막에 종료 값 0", () => {
    const f = scenarios("ko")[0].frames.map((x) => x.state);
    expect(f.map((s) => s.procs[0]?.program ?? "-")).toEqual([
      "-",
      "jspawnhelper",
      "jspawnhelper",
      "uname",
      "uname",
      "-",
    ]);
    expect(f.at(-1)!.exitValue).toBe(0);
  });

  it("destroy: 143, 1번 입양", () => {
    const f = scenarios("ko")[1].frames.map((x) => x.state);
    expect(f[2].procs.find((p) => p.pid === 101)?.state).toBe("zombie");
    expect(f[2].procs.find((p) => p.pid === 102)?.ppid).toBe(1);
    expect(f[3].exitValue).toBe(143);
    expect(f[3].procs.some((p) => p.pid === 101)).toBe(false);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
