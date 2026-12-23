import { describe, expect, it } from "vitest";
import { FdKernel } from "./model";

describe("FdKernel 공용 모형", () => {
  it("가장 작은 빈 번호와 EMFILE 한도를 지킨다", () => {
    const k = new FdKernel();
    k.close("sh", 0);
    const r0 = k.open("sh", "a.txt");
    expect(r0.ok && r0.fd).toBe(0);

    k.procs.get("sh")!.rlimitNofile = 4;
    const r3 = k.open("sh", "b.txt");
    expect(r3.ok && r3.fd).toBe(3);
    const rFail = k.open("sh", "c.txt");
    expect(rFail).toEqual({ ok: false, error: "EMFILE" });
  });

  it("두 번 open 은 오프셋이 따로(BBAA), dup 와 fork 는 오프셋을 공유한다(AAAABB, child parent)", () => {
    const k = new FdKernel();
    const a = k.open("sh", "two.txt", { trunc: true });
    const b = k.open("sh", "two.txt");
    if (!a.ok || !b.ok) throw new Error();
    k.write("sh", a.fd, "AAAA");
    k.write("sh", b.fd, "BB");
    expect(k.files.get("two.txt")).toBe("BBAA");

    const c = k.open("sh", "dup.txt", { trunc: true });
    if (!c.ok) throw new Error();
    const d = k.dup("sh", c.fd);
    if (!d.ok) throw new Error();
    k.write("sh", c.fd, "AAAA");
    k.write("sh", d.fd, "BB");
    expect(k.files.get("dup.txt")).toBe("AAAABB");

    const e = k.open("sh", "fork.txt", { trunc: true });
    if (!e.ok) throw new Error();
    k.fork("sh", "child");
    k.write("child", e.fd, "child ");
    k.write("sh", e.fd, "parent");
    expect(k.files.get("fork.txt")).toBe("child parent");
  });

  it("> out 2>&1 와 2>&1 > out 의 순서 차이가 정확히 갈린다", () => {
    const k1 = new FdKernel();
    k1.fork("sh", "c1");
    const f1 = k1.open("c1", "out.txt", { trunc: true });
    if (!f1.ok) throw new Error();
    k1.dup2("c1", f1.fd, 1);
    k1.close("c1", f1.fd);
    k1.dup2("c1", 1, 2);
    k1.write("c1", 1, "OUT\n");
    k1.write("c1", 2, "ERR\n");
    expect(k1.files.get("out.txt")).toBe("OUT\nERR\n");
    expect(k1.ttyOut).toEqual([]);

    const k2 = new FdKernel();
    k2.fork("sh", "c2");
    k2.dup2("c2", 1, 2);
    const f2 = k2.open("c2", "out.txt", { trunc: true });
    if (!f2.ok) throw new Error();
    k2.dup2("c2", f2.fd, 1);
    k2.close("c2", f2.fd);
    k2.write("c2", 1, "OUT\n");
    k2.write("c2", 2, "ERR\n");
    expect(k2.files.get("out.txt")).toBe("OUT\n");
    expect(k2.ttyOut).toEqual(["ERR\n"]);
  });

  it("파이프는 모든 쓰는 끝이 닫혀야 EOF, 읽는 끝이 없으면 SIGPIPE 다", () => {
    const k = new FdKernel();
    const p = k.pipe("sh");
    if (!p.ok) throw new Error();
    expect([p.readFd, p.writeFd]).toEqual([3, 4]);
    k.fork("sh", "ls");
    k.fork("sh", "wc");
    k.dup2("ls", 4, 1);
    k.close("ls", 3);
    k.close("ls", 4);
    k.dup2("wc", 3, 0);
    k.close("wc", 3);
    // wc 가 아직 4 를 닫지 않았고 셸도 4 를 쥐고 있음
    k.write("ls", 1, "a\nb\nc\n");
    expect(k.readPipe("wc", 0)).toEqual({ status: "DATA", data: "a\nb\nc\n" });
    k.close("ls", 1);
    // 아직 셸과 wc 가 4 를 닫지 않아 BLOCKED
    expect(k.readPipe("wc", 0)).toEqual({ status: "BLOCKED" });
    k.close("sh", 3);
    k.close("sh", 4);
    expect(k.readPipe("wc", 0)).toEqual({ status: "BLOCKED" });
    k.close("wc", 4);
    expect(k.readPipe("wc", 0)).toEqual({ status: "EOF" });

    // 읽는 끝이 없는 파이프 쓰기 -> SIGPIPE
    const p2 = k.pipe("sh");
    if (!p2.ok) throw new Error();
    k.close("sh", p2.readFd);
    expect(k.write("sh", p2.writeFd, "y\n")).toEqual({ ok: false, error: "SIGPIPE" });
  });

  it("O_CLOEXEC 는 execve 에서 닫히고 dup2 는 FD_CLOEXEC 을 끈다", () => {
    const k = new FdKernel();
    const c3 = k.open("sh", "secret.key", { cloexec: true });
    const c4 = k.open("sh", "shared.log", { cloexec: false });
    if (!c3.ok || !c4.ok) throw new Error();
    k.dup2("sh", c3.fd, 5); // dup2 clears cloexec
    k.dup3("sh", c3.fd, 6, true); // dup3 + O_CLOEXEC sets cloexec
    expect(k.dup3("sh", c3.fd, c3.fd, true)).toEqual({ ok: false, error: "EINVAL" });
    expect(k.dup2("sh", c3.fd, c3.fd)).toEqual({ ok: true, fd: 3 });
    const closed = k.execve("sh");
    expect(closed).toEqual([3, 6]);
    expect(k.procs.get("sh")!.table.has(4)).toBe(true);
    expect(k.procs.get("sh")!.table.has(5)).toBe(true);
  });
});
