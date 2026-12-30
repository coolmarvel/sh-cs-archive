import { describe as group, expect, it } from "vitest";
import { describe, gains, reads, scenarios, type Extra, type Kind } from "./frames";

group("셸이 시작할 때 읽는 파일", () => {
  const names = (kind: Kind, extra?: Extra) => reads(kind, extra).map(({ file }) => file);

  it("띄우는 길마다 읽는 파일", () => {
    expect(names("login")).toEqual(["/etc/profile", "/etc/bash.bashrc", "~/.profile", "~/.bashrc"]);
    expect(names("inner")).toEqual(["/etc/bash.bashrc", "~/.bashrc"]);
    expect(names("script")).toEqual([]);
    expect(reads("remote").every(({ half }) => half)).toBe(true);
  });

  it("~/.bash_profile 이 있으면 ~/.profile 과 그것이 부르던 ~/.bashrc 가 빠진다", () => {
    expect(names("login", "alone")).toEqual([
      "/etc/profile",
      "/etc/bash.bashrc",
      "~/.bash_profile",
    ]);
    expect(names("login", "calls").slice(-2)).toEqual(["~/.profile", "~/.bashrc"]);
  });

  it("PATH 는 물려받을 수 있지만 별칭은 읽어야 생긴다", () => {
    expect(gains([], true)).toEqual({ bin: "inherited", ll: null });
    expect(gains(reads("remote"), false)).toEqual({ bin: null, ll: null });
    expect(gains(reads("login"), false)).toEqual({ bin: "read", ll: "read" });
  });

  it("마지막 단계의 모습", () => {
    expect(scenarios("en").map(({ frames }) => describe(frames.at(-1)!.state))).toEqual([
      "ssh server | /etc/profile /etc/bash.bashrc ~/.profile ~/.bashrc | ~/bin read | ll read | ready",
      "ssh server backup | /etc/bash.bashrc (top only) ~/.bashrc (top only) | ~/bin no | ll no | ready",
      "ssh server | /etc/profile /etc/bash.bashrc ~/.bash_profile ~/.profile ~/.bashrc | ~/bin read | ll read | ready",
    ]);
  });
});
