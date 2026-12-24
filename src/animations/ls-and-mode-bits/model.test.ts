import { describe, expect, it } from "vitest";
import {
  S_ISGID,
  S_ISUID,
  S_ISVTX,
  applyNumericChmod,
  applySymbolic,
  applyUmask,
  canDeleteInDir,
  checkAccess,
  decodeNineBits,
  formatMode,
  formatOctal,
  walkPath,
  type FsEntry,
  type ProcessCred,
} from "./model";

describe("PermKernel 공용 모형 (OS-004)", () => {
  it("ls -l 10글자와 특수 비트 s/S, t/T 표기를 정확히 변환한다", () => {
    expect(formatMode(0o640, "file")).toBe("-rw-r-----");
    expect(formatMode(0o755, "dir")).toBe("drwxr-xr-x");
    expect(formatMode(0o600, "symlink")).toBe("lrwxrwxrwx");
    expect(formatMode(S_ISUID | 0o755, "file")).toBe("-rwsr-xr-x");
    expect(formatMode(S_ISUID | 0o644, "file")).toBe("-rwSr--r--");
    expect(formatMode(S_ISVTX | 0o777, "dir")).toBe("drwxrwxrwt");
    expect(formatMode(S_ISVTX | 0o776, "dir")).toBe("drwxrwxrwT");
    expect(formatMode(S_ISGID | 0o755, "dir")).toBe("drwxr-sr-x");
  });

  it("한 부류만 검사한다: 소유자 0060 은 같은 그룹이어도 거부하고, 경로 앞 x 누락은 EACCES", () => {
    const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh", "dev"] };
    const kim: ProcessCred = { uid: "kim", gid: "kim", groups: ["kim"] };
    const root: ProcessCred = { uid: "root", gid: "root", groups: ["root"], privileged: true };

    const own060: FsEntry = { path: "own", kind: "file", owner: "sh", group: "dev", mode: 0o060 };
    expect(checkAccess(sh, own060, "r")).toEqual({
      ok: false,
      chosenClass: "owner",
      need: "r",
      errno: "EACCES",
    });

    // root 는 0000 읽기 통과, x 없는 0644 실행 거부, x 하나 있는 0645 실행 통과
    expect(checkAccess(root, { ...own060, mode: 0o000 }, "r").ok).toBe(true);
    expect(checkAccess(root, { ...own060, mode: 0o644 }, "x").ok).toBe(false);
    expect(checkAccess(root, { ...own060, mode: 0o645 }, "x").ok).toBe(true);

    // 경로 검사: sh 그룹 통과 대 kim 길목(/srv/team 754) 막힘
    const okPath: FsEntry[] = [
      { path: "/", kind: "dir", owner: "root", group: "root", mode: 0o755 },
      { path: "/srv", kind: "dir", owner: "root", group: "root", mode: 0o755 },
      { path: "/srv/team", kind: "dir", owner: "root", group: "dev", mode: 0o750 },
      { path: "report.txt", kind: "file", owner: "alice", group: "dev", mode: 0o640 },
    ];
    const w1 = walkPath(sh, okPath, "r");
    expect(w1.ok).toBe(true);
    expect(w1.steps.map((s) => s.decision?.chosenClass)).toEqual([
      "other",
      "other",
      "group",
      "group",
    ]);

    const blockedPath: FsEntry[] = [okPath[0], okPath[1], { ...okPath[2], mode: 0o754 }, okPath[3]];
    const w2 = walkPath(kim, blockedPath, "r");
    expect(w2.ok).toBe(false);
    expect(w2.steps[2].decision?.ok).toBe(false);
    expect(w2.steps[3].decision).toBeNull();
  });

  it("디렉터리 삭제 권한과 sticky 비트 규칙을 검사한다", () => {
    const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh"] };
    const kim: ProcessCred = { uid: "kim", gid: "kim", groups: ["kim"] };
    const dir555: FsEntry = { path: "rodir", kind: "dir", owner: "sh", group: "sh", mode: 0o555 };
    const dir700: FsEntry = { path: "okdir", kind: "dir", owner: "sh", group: "sh", mode: 0o700 };
    const f666: FsEntry = { path: "f", kind: "file", owner: "sh", group: "sh", mode: 0o666 };
    const f000: FsEntry = { path: "f", kind: "file", owner: "sh", group: "sh", mode: 0o000 };

    expect(canDeleteInDir(sh, dir555, f666)).toEqual({ ok: false, errno: "EACCES" });
    expect(canDeleteInDir(sh, dir700, f000)).toEqual({ ok: true, errno: null });

    const tmp: FsEntry = { path: "/tmp", kind: "dir", owner: "root", group: "root", mode: 0o1777 };
    expect(canDeleteInDir(kim, tmp, f666)).toEqual({ ok: false, errno: "EPERM" });
    expect(canDeleteInDir(sh, tmp, f666)).toEqual({ ok: true, errno: null });
  });

  it("8진수 풀기, 기호 모드(생략 시 umask 적용), 디렉터리 setgid 해제 규칙이 일치한다", () => {
    const d = decodeNineBits(0o754);
    expect(d.digits).toEqual([7, 5, 4]);
    expect(d.triples).toEqual(["rwx", "r-x", "r--"]);

    expect(formatOctal(applySymbolic(0o640, "u+x"))).toBe("740");
    expect(formatOctal(applySymbolic(0o664, "g-w"))).toBe("644");
    expect(formatOctal(applySymbolic(0o777, "o="))).toBe("770");
    expect(formatOctal(applySymbolic(0o770, "u=rw,g=r,o="))).toBe("640");
    expect(formatOctal(applySymbolic(0o444, "+w", 0o022))).toBe("644");

    // 디렉터리 setgid 는 chmod 1777 로 안 지워지고 00755 로 지워진다
    expect(formatOctal(applyNumericChmod(0o2755, "1777", true), 4)).toBe("3777");
    expect(formatOctal(applyNumericChmod(0o2755, "00755", true), 3)).toBe("755");
  });

  it("umask 는 빼기가 아니라 mode & ~umask 비트 끄기다 (022, 027, 033)", () => {
    const u022 = applyUmask(0o666, 0o022);
    expect(formatOctal(u022.result)).toBe("644");
    expect(u022.subMatches).toBe(true);

    const u027 = applyUmask(0o666, 0o027);
    expect(formatOctal(u027.result)).toBe("640");
    expect(formatOctal(u027.wrongSub)).toBe("637");
    expect(u027.subMatches).toBe(false);

    const u033 = applyUmask(0o666, 0o033);
    expect(formatOctal(u033.result)).toBe("644");
    expect(formatOctal(u033.wrongSub)).toBe("633");
    expect(u033.subMatches).toBe(false);

    const d033 = applyUmask(0o777, 0o033);
    expect(formatOctal(d033.result)).toBe("744");
    expect(d033.subMatches).toBe(true);
  });
});
