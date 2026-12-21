import { describe, expect, it } from "vitest";
import { Machine, scenarios } from "./frames";

describe("stdio 버퍼 모형", () => {
  it("완전 버퍼: printf 뒤에도 버퍼에 남고, fork 가 버퍼까지 복사하고, exit 가 비운다", () => {
    const m = new Machine("file");
    expect(m.printf(100, "x\n")).toBe(false);
    const a = m.fork(100);
    expect(m.get(a).buffer).toEqual(["x\n"]);
    m.exit(a);
    m.exit(100);
    expect(m.lines.map((l) => l.text)).toEqual(["x", "x"]);
  });

  it("줄 버퍼: 줄이 끝나면 바로 비워야 한다고 알리고, 비운 뒤 fork 한 자식의 버퍼는 비어 있다", () => {
    const m = new Machine("tty");
    expect(m.printf(100, "x\n")).toBe(true);
    m.flush(100);
    const a = m.fork(100);
    expect(m.get(a).buffer).toEqual([]);
  });
});

describe("fork-and-stdio-buffers 장면", () => {
  const [file, tty] = scenarios("ko");

  it("파일로 보내면 printf 한 번이 네 줄, 프로세스는 넷이고 손자 400 의 부모는 200", () => {
    const last = file.frames.at(-1)!.state;
    expect(last.lines).toHaveLength(4);
    expect(last.procs.map((p) => [p.pid, p.ppid])).toEqual([
      [100, 50],
      [200, 100],
      [300, 100],
      [400, 200],
    ]);
    expect(last.procs.every((p) => !p.alive)).toBe(true);
    // 첫 줄은 가장 먼저 끝난 손자가 비운 것
    expect(last.lines[0].by).toBe(400);
  });

  it("터미널이면 한 줄뿐이고, 줄은 fork 전에 찍힌다", () => {
    const last = tty.frames.at(-1)!.state;
    expect(last.lines).toHaveLength(1);
    const firstFork = tty.frames.findIndex((f) => f.state.procs.length > 1);
    expect(tty.frames[firstFork - 1].state.lines).toHaveLength(1);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
