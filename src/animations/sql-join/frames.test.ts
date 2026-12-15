import { describe, expect, it } from "vitest";
import { CODE, joinFrames, sqlEquals } from "./frames";
import { SCENE_TEXT, SQL_LINE, stageLabel } from "./join-demo";
import {
  D_COLS,
  D_W,
  D_X,
  E_W,
  E_X,
  HASH_COUNT_Y,
  PANEL_X,
  R_COLS,
  VERDICT_Y,
  VIEW_H,
  VIEW_W,
  hashTop,
  resultTop,
  rowTop,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

const rows = (sc: "inner" | "left" | "hash") =>
  joinFrames(sc, "ko")
    .at(-1)!
    .state.result.map((r) => `${r.e} ${r.d ?? "NULL"}`);

describe("SQL 의 = 는 세 값", () => {
  it("NULL 이 끼면 알 수 없음", () => {
    expect(sqlEquals(10, 10)).toBe("true");
    expect(sqlEquals(10, 20)).toBe("false");
    expect(sqlEquals(null, 10)).toBe("unknown");
    expect(sqlEquals(null, null)).toBe("unknown");
  });
});

describe("CASE-034 INNER JOIN 중첩 루프", () => {
  it("비교 12번의 결과가 차례로 T F F, F T F, T F F, U U U 이고 결과는 3행", () => {
    const f = joinFrames("inner", "ko");
    const verdicts = f.filter((x) => x.state.event === "compare").map((x) => x.state.verdict![0]);
    expect(verdicts.join("")).toBe("tffftftffuuu");
    expect(rows("inner")).toEqual(["Kim Dev", "Lee Sales", "Park Dev"]);
    expect(f).toHaveLength(14);
    expect(f.at(-1)!.state.compares).toBe(12);
    // 참이면 out.add 줄(4), 아니면 if 줄(3)
    expect(f[1].line).toBe(4);
    expect(f[2].line).toBe(3);
    expect(stageLabel(f[10].state)).toBe("Choi Dev unknown");
  });
});

describe("CASE-035 LEFT JOIN", () => {
  it("Choi 의 안쪽 훑기가 끝나면 NULL 로 채운 행이 붙어 4행", () => {
    const f = joinFrames("left", "ko");
    expect(rows("left")).toEqual(["Kim Dev", "Lee Sales", "Park Dev", "Choi NULL"]);
    const fill = f.filter((x) => x.state.event === "fill");
    expect(fill).toHaveLength(1);
    expect(fill[0].line).toBe(9);
    expect(stageLabel(fill[0].state)).toBe("Choi NULL fill");
    expect(f).toHaveLength(15);
  });
});

describe("CASE-036 해시 조인", () => {
  it("넣기 3번, 찾아보기 4단계(Choi 는 건너뜀, 찾기 3번), 결과는 INNER 와 같다", () => {
    const f = joinFrames("hash", "en");
    expect(f.filter((x) => x.state.event === "put").map((x) => stageLabel(x.state))).toEqual([
      "put 10",
      "put 20",
      "put 30",
    ]);
    expect(
      f.filter((x) => ["probe", "skip"].includes(x.state.event)).map((x) => stageLabel(x.state)),
    ).toEqual(["get 10 Dev", "get 20 Sales", "get 10 Dev", "skip Choi"]);
    expect(rows("hash")).toEqual(rows("inner"));
    expect(f.at(-1)!.state.puts).toBe(3);
    expect(f.at(-1)!.state.probes).toBe(3);
    expect(f).toHaveLength(9);
  });

  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["inner", "left", "hash"] as const)
      for (const fr of joinFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });
});

describe("조인 장면 배치", () => {
  it("표, 비교 칸, 해시 표, 결과 표가 그림 안에 들고 겹치지 않는다", () => {
    expect(D_X + D_W).toBeLessThan(VIEW_W - 8);
    expect(E_X + E_W).toBeLessThan(D_X - 40);
    for (const s of Object.values(SQL_LINE)) expect(E_X + textW(s, 12)).toBeLessThan(VIEW_W - 8);
    // 왼쪽: employees 4행 아래에 결과 표, 결과 4행이 그림 안
    expect(rowTop(4)).toBeLessThan(resultTop(0) - 40);
    expect(resultTop(4)).toBeLessThan(VIEW_H);
    // 오른쪽: departments 3행 아래 비교 칸, 해시 표 3행 아래 세기 줄
    expect(rowTop(3)).toBeLessThan(hashTop(0) - 30);
    expect(hashTop(3)).toBeLessThan(HASH_COUNT_Y - 12);
    expect(VERDICT_Y).toBeLessThan(VIEW_H);
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      for (const s of [t.compares(12), t.counts(3, 3), t.verdict.unknown, t.hash])
        expect(PANEL_X + textW(s, 12) / 2).toBeLessThan(VIEW_W - 4);
      expect(textW(t.row, 11)).toBeLessThan(D_COLS[1]);
    }
    expect(textW("Sales", 12)).toBeLessThan(R_COLS[1] - 8);
    expect(textW("dept_id", 11)).toBeLessThan(64 - 8);
  });
});
