import { describe as suite, expect, it } from "vitest";
import {
  chmod,
  crosses,
  save,
  scenarios,
  shownMode,
  sideOf,
  sshAccepts,
  triads,
  trips,
  type GateState,
  type NamesState,
  type RightsState,
} from "./frames";

suite("WSL 의 두 파일 나무 (CASE-516)", () => {
  it.each([
    ["/home/sh/app/a.txt", "linux"],
    ["/mnt/c/app/a.txt", "windows"],
    ["/mnt/c", "windows"],
    ["/mnt/data/a.txt", "linux"],
    ["C:\\app\\a.txt", "windows"],
    ["\\\\wsl$\\Ubuntu\\home\\sh", "linux"],
    ["\\\\wsl.localhost\\Ubuntu\\home\\sh", "linux"],
    ["\\\\server\\share\\a.txt", "windows"],
  ] as const)("%s 의 파일은 %s 쪽에 있다", (path, side) => {
    expect(sideOf(path)).toBe(side);
    expect(crosses(side, path)).toBe(false);
  });

  it("문을 지나는 횟수: 같은 쪽이면 0, 다른 쪽이면 파일마다 적어도 한 번", () => {
    const [gate] = scenarios("ko");
    expect(gate.frames.map((f) => trips(f.state as GateState))).toEqual([0, 0, 1, 1, 1000, 0]);
  });

  it("대소문자만 다른 두 이름: 리눅스 쪽은 파일 둘, 윈도우 쪽은 처음 이름에 나중 내용", () => {
    const last = scenarios("ko")[1].frames.at(-1)!.state as NamesState;
    expect(last.linux).toEqual([
      { name: "Makefile", text: "A" },
      { name: "makefile", text: "B" },
    ]);
    // 윈도우 10 에서 두 이름으로 차례로 저장해 얻은 것과 같다
    expect(last.windows).toEqual([{ name: "Makefile", text: "B" }]);
    expect(save(last.linux, { name: "Makefile", text: "C" }, "linux")).toHaveLength(2);
  });

  it("권한: 기본값의 /mnt/c 는 chmod 600 을 듣지 않고, 쓰기를 모두 빼면 읽기 전용이 된다", () => {
    expect(triads(0o640)).toEqual(["rw-", "r--", "---"]);
    expect(triads(shownMode(7)).join("")).toBe("rwxrwxrwx");
    expect(triads(shownMode(5)).join("")).toBe("r-xr-xr-x");
    expect(chmod("windows", 0o777, 0o600)).toBe(0o777);
    expect(chmod("windows", 0o777, 0o444)).toBe(0o555);
    expect(chmod("linux", 0o644, 0o600)).toBe(0o600);
    const last = scenarios("en")[2].frames.at(-1)!.state as RightsState;
    expect([last.windows, last.linux].map(sshAccepts)).toEqual([false, true]);
  });
});
