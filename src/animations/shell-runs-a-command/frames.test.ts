import { describe, expect, it } from "vitest";
import { Mini, scenarios } from "./frames";

describe("Mini (strace 순서: setpgid 둘, 자식 TIOCSPGRP, openat, dup2, execve, wait4, 셸 TIOCSPGRP)", () => {
  it("리다이렉션은 exec 전에 끝나고, exec 뒤에도 1번이 out.txt 로 남는다", () => {
    const k = new Mini();
    k.fork();
    k.setpgid("shell");
    k.setpgid("child");
    k.tcsetpgrp(200);
    k.open();
    k.dup2();
    k.execve();
    expect(k.child).toEqual({
      pid: 200,
      pgid: 200,
      program: "uname",
      fd1: "out.txt",
      fd3: null,
      state: "running",
    });
    k.write("Linux");
    expect(k.file).toBe("Linux");
  });

  it("자식이 exec 한 뒤 셸의 setpgid 는 실패한다 (EACCES). 그래서 둘 다 부른다", () => {
    const k = new Mini();
    k.fork();
    k.setpgid("child");
    k.execve();
    expect(() => k.setpgid("shell")).toThrow("EACCES");
    expect(k.child?.pgid).toBe(200);
  });

  it("셸은 거둔 뒤 $? 를 정하고 터미널을 되찾는다", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state;
    expect([last.status, last.fg, last.child, last.file]).toEqual([0, 100, null, "Linux"]);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
