import { describe, expect, it } from "vitest";
import { FLAG_VALUES, Kernel, MEASURED, flagWord, pagesOf, scenarios } from "./frames";

describe("Kernel (kernel_clone 모형)", () => {
  it("512 MiB 는 4 KiB 페이지 131,072 개", () => {
    expect(pagesOf(512)).toBe(131072);
  });

  it("CLONE_VM 이 없으면 표를 복사하고 두 쪽을 쓰기 금지로 바꾼다", () => {
    const k = new Kernel(512);
    const c = k.kernelClone(100, []);
    expect(k.copied).toBe(131072);
    expect(k.get(c).mm).not.toBe(k.get(100).mm);
    expect([k.get(100).mm.readOnly, k.get(c).mm.readOnly]).toEqual([true, true]);
    expect(k.get(c).tgid).toBe(c);
  });

  it("CLONE_VM | CLONE_VFORK 는 표를 빌리고, 부모는 자식이 exec 할 때까지 멈춘다", () => {
    const k = new Kernel(512);
    const c = k.kernelClone(100, ["CLONE_VM", "CLONE_VFORK"]);
    expect(k.copied).toBe(0);
    expect(k.get(c).mm).toBe(k.get(100).mm);
    expect(k.get(100).state).toBe("stopped");
    k.exec(c, "true", 40);
    expect(k.get(100).state).toBe("run");
    expect(k.get(c).mm).not.toBe(k.get(100).mm);
  });

  it("CLONE_THREAD 면 같은 스레드 그룹", () => {
    const k = new Kernel(0);
    const c = k.kernelClone(100, ["CLONE_VM", "CLONE_THREAD"]);
    expect(k.get(c).tgid).toBe(100);
  });

  it("플래그 값 (include/uapi/linux/sched.h)", () => {
    expect(flagWord(["CLONE_VM", "CLONE_VFORK"])).toBe(0x4100n);
    expect(FLAG_VALUES.CLONE_CLEAR_SIGHAND > 0xffffffffn).toBe(true);
  });

  it("잰 시간: fork 는 메모리와 함께 늘고 posix_spawn 은 그대로", () => {
    const forks = [0, 32, 128, 512].map((m) => MEASURED[m].fork);
    expect([...forks].sort((a, b) => a - b)).toEqual(forks);
    expect(new Set([32, 128, 512].map((m) => MEASURED[m].spawn)).size).toBe(1);
  });
});

describe("vfork-posix-spawn-clone 장면", () => {
  it("fork 시나리오: 복사본 표는 exec 뒤 자기 표로 바뀐다", () => {
    const f = scenarios("ko")[0].frames.map((x) => x.state);
    const kinds = f.map((s) => (s.mode === "copy" ? (s.child?.table.kind ?? "-") : "?"));
    expect(kinds).toEqual(["-", "copy", "copy", "copy", "own"]);
  });

  it("posix_spawn 시나리오: 빌리는 동안 부모는 멈춤, exec 뒤 다시 실행", () => {
    const f = scenarios("ko")[1].frames.map((x) => x.state);
    expect(f.map((s) => (s.mode === "borrow" ? s.parent.state : "?"))).toEqual([
      "run",
      "stopped",
      "stopped",
      "resumed",
      "resumed",
    ]);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
