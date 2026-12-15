import { describe, expect, it } from "vitest";
import {
  SYSTEMS,
  accessFrames,
  applyUmask,
  modeFrames,
  modeString,
  pickClass,
  subtract,
} from "./frames";
import { ACCESS_TEXT, MODE_TEXT } from "./permissions-demo";
import {
  ACCESS_W,
  BIT_CELL,
  MODE_W,
  OWNER_X,
  STATUS_X,
  BIT_ROW_H,
  BIT_ROW_Y,
  VERDICT_X,
  bitX,
  modeHeight,
  modeCellX,
  stripBoxes,
} from "./layout";

describe("CASE-030 권한 검사: 경로 칸마다 한 부류만 본다", () => {
  it("모드 글자와 부류 고르기", () => {
    expect(modeString(0o754)).toBe("rwxr-xr--");
    expect(modeString(0o060)).toBe("---rw----");
    const { proc, entries } = SYSTEMS.group;
    expect(entries.map((e) => pickClass(proc, e))).toEqual(["other", "other", "group", "group"]);
    // 소유자면 그룹에 있어도 소유자 묶음
    expect(pickClass(SYSTEMS.owner.proc, SYSTEMS.owner.entries[3])).toBe("owner");
  });

  it("그룹으로 통과: 디렉터리 셋은 x, 파일은 그룹 묶음의 r 로 열린다 (6단계)", () => {
    const f = accessFrames("group", "ko").map((x) => x.state);
    expect(f).toHaveLength(6);
    expect(f[4].decision).toMatchObject({ klass: "group", need: "r", ok: true, triple: 0o4 });
    expect(f.at(-1)).toMatchObject({ result: "open", status: ["pass", "pass", "pass", "pass"] });
  });

  it("소유자는 그룹으로 내려가지 않는다: 060 은 소유자 --- 에서 거부 (6단계)", () => {
    const f = accessFrames("owner", "ko").map((x) => x.state);
    expect(f[4].decision).toMatchObject({ klass: "owner", groupMatch: null, triple: 0, ok: false });
    expect(f.at(-1)).toMatchObject({ result: "eacces", status: ["pass", "pass", "pass", "deny"] });
    expect(accessFrames("owner", "ko").at(-1)!.caption).toContain("그룹 묶음에 rw- 가 있어도");
  });

  it("길목에서 막힘: 754 디렉터리의 그 밖 r-- 에 x 가 없어 파일은 보지 않는다 (5단계)", () => {
    const f = accessFrames("dir", "en").map((x) => x.state);
    expect(f).toHaveLength(5);
    expect(f[3].decision).toMatchObject({ klass: "other", need: "x", triple: 0o4, ok: false });
    expect(f.at(-1)).toMatchObject({
      result: "eacces",
      status: ["pass", "pass", "deny", "skipped"],
    });
  });
});

describe("CASE-031 숫자 모드와 umask: 요청 & ~umask", () => {
  it("umask 계산과 빼기의 차이", () => {
    expect([0o022, 0o027, 0o033].map((u) => applyUmask(0o666, u).toString(8))).toEqual([
      "644",
      "640",
      "644",
    ]);
    expect([0o022, 0o027, 0o033].map((u) => applyUmask(0o777, u).toString(8))).toEqual([
      "755",
      "750",
      "744",
    ]);
    expect([0o022, 0o027, 0o033].map((u) => subtract(0o666, u).toString(8))).toEqual([
      "644",
      "637",
      "633",
    ]);
  });

  it("754 풀기는 3단계, umask 시나리오는 5단계(마지막은 빼기와 비교)", () => {
    expect(modeFrames("754", "ko")).toHaveLength(3);
    const f = modeFrames("027", "ko");
    expect(f).toHaveLength(5);
    expect(f[2].state.rows.map((r) => r.kind)).toEqual(["umask", "notUmask", "request", "result"]);
    expect(f[2].state.rows.at(-1)!.bits).toBe(0o640);
    expect(f[3].state).toMatchObject({ target: "dir" });
    expect(f[3].state.rows.at(-1)!.bits).toBe(0o750);
    expect(f[4].state.rows.at(-1)).toMatchObject({ kind: "minus", bits: 0o637 });
    expect(f[4].caption).toContain("틀리다");
    expect(modeFrames("022", "en")[4].caption).toContain("happens to agree");
  });
});

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[\u3131-\uD7A3]/.test(c) ? px : px * 0.6), 0);

describe("권한 장면 배치", () => {
  it("모드 칸, 상태 글자, 판단 띠가 그림 안에 있다", () => {
    expect(modeCellX(2, 2) + 16).toBeLessThan(STATUS_X);
    expect(OWNER_X + textW("alice:dev", 12)).toBeLessThan(modeCellX(0, 0) - 16);
    expect(16 + textW("/srv/team/report.txt", 13)).toBeLessThan(OWNER_X - 8);
    const boxes = stripBoxes();
    expect(boxes[2].x + boxes[2].w).toBeLessThanOrEqual(ACCESS_W - 16 + 0.01);
    // 판단 띠 글자(12px)가 칸 안에: 가장 긴 문구
    const longest = ACCESS_TEXT.en.bit("others", "r--", "x", false);
    expect(textW(longest, 12)).toBeLessThan(boxes[2].w - 8);
    for (const loc of ["ko", "en"] as const) {
      const t = ACCESS_TEXT[loc];
      expect(textW(t.isOwner("alice", false), 12)).toBeLessThan(boxes[0].w - 8);
      expect(textW(t.inGroup("dev", false), 12)).toBeLessThan(boxes[1].w - 8);
      expect(textW(t.bit(t.klass.other, "r--", "x", false), 12)).toBeLessThan(boxes[2].w - 8);
      expect(textW(t.proc("sh", ["sh", "dev"]), 13) + 16).toBeLessThan(
        ACCESS_W - 16 - textW(t.request, 12) - 16,
      );
    }
    expect(VERDICT_X).toBeGreaterThan(bitX(2, 2) + BIT_CELL + 8);
    for (const loc of ["ko", "en"] as const)
      expect(VERDICT_X + textW(MODE_TEXT[loc].wrong, 13)).toBeLessThan(MODE_W - 8);
    expect(modeHeight(5)).toBeGreaterThan(BIT_ROW_Y + 4 * BIT_ROW_H + 2 + BIT_ROW_H - 8);
    expect(textW(MODE_TEXT.en.row.notUmask(0o755), 13)).toBeLessThan(bitX(0, 0) - 16 - 8);
    expect(textW(MODE_TEXT.ko.row.request(0o666), 13)).toBeLessThan(bitX(0, 0) - 16 - 8);
  });
});
