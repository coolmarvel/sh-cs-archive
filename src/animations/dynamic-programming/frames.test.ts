// 동적 계획법 엔진 시험 (DSA-008, CASE-220 ~ 225). 값은 레슨의 자바 실행(Fib, Knap)과 같다.
import { describe, expect, it } from "vitest";
import {
  CAPACITY,
  CODE,
  FIB_N,
  ITEMS,
  LINES,
  ROW_UPDATES,
  SCENARIOS,
  SCENARIO_LABELS,
  TABLE_CELLS,
  dpFrames,
  josa,
  naiveCalls,
  nameJosa,
  stateLine,
  type DpState,
} from "./frames";

const states = (sc: (typeof SCENARIOS)[number]) => dpFrames(sc, "ko").map((f) => f.state);
const last = (sc: (typeof SCENARIOS)[number]) => states(sc).at(-1) as DpState;

// 금지 글자: em-dash, 유니코드 화살표, 원문자, 이모지 (글자 그대로 쓰지 않고 이스케이프로 적는다)
const BANNED = /[\u2014\u2190-\u21ff\u2460-\u24ff\u2700-\u27bf\u{1f300}-\u{1faff}]/u;
// 닫는 괄호 바로 뒤 조사 (띄어 쓴 조사는 이 레슨들의 꼴)
const PAREN_JOSA = /[)\]][은는이가을를에의와과도로](?=[ ,.])/;

describe("시나리오와 단계 수 (CASE-220 ~ 223)", () => {
  it("네 시나리오의 단계 수는 두 언어가 같다", () => {
    const counts = SCENARIOS.map((sc) => [dpFrames(sc, "ko").length, dpFrames(sc, "en").length]);
    expect(counts).toEqual([
      [17, 17],
      [20, 20],
      [14, 14],
      [14, 14],
    ]);
  });

  it("라디오 이름이 두 언어에 다 있다", () => {
    for (const locale of ["ko", "en"] as const)
      expect(SCENARIOS.map((sc) => SCENARIO_LABELS[locale][sc]).every((s) => s.length > 0)).toBe(
        true,
      );
    expect(SCENARIO_LABELS.ko.memo).toBe("피보나치 메모");
    expect(SCENARIO_LABELS.en.up).toBe("1D upward");
  });
});

describe("피보나치 메모 (CASE-220)", () => {
  it("메모 없는 재귀가 부르는 수는 2 fib(k + 1) - 1 (실험 Fib 와 같음)", () => {
    expect(Array.from({ length: 7 }, (_, k) => naiveCalls(k))).toEqual([1, 1, 3, 5, 9, 15, 25]);
    expect(naiveCalls(10)).toBe(177);
    expect(naiveCalls(20)).toBe(21891);
  });

  it("단계 차례가 자바 실행의 기록과 같다", () => {
    expect(states("memo").map((s) => s.phase)).toEqual([
      "start",
      "call",
      "call",
      "call",
      "call",
      "base",
      "base",
      "store",
      "base",
      "store",
      "hit",
      "store",
      "hit",
      "store",
      "hit",
      "store",
      "return",
    ]);
    // 실험의 trace: call 6, 5, 4, 3, 2, base 1, base 0, store 2, base 1, store 3, hit 2, store 4, hit 3, store 5, hit 4, store 6
    const touched = states("memo")
      .slice(1, 16)
      .map((s) => (s.phase === "store" ? `s${s.current[0][1]}` : `${s.phase[0]}${s.stack.at(-1)}`));
    expect(touched).toEqual([
      "c5",
      "c4",
      "c3",
      "c2",
      "b1",
      "b0",
      "s2",
      "b1",
      "s3",
      "h2",
      "s4",
      "h3",
      "s5",
      "h4",
      "s6",
    ]);
  });

  it("끝: 부른 수 11 = 2n - 1, 적중 3, memo 0 1 1 2 3 5 8, 돌려준 값 8", () => {
    const s = last("memo");
    expect(s.calls).toBe(2 * FIB_N - 1);
    expect(s.hits).toBe(3);
    expect(s.values[0]).toEqual([0, 1, 1, 2, 3, 5, 8]);
    expect(s.result).toBe(8);
    expect(s.stack).toEqual([]);
  });

  it("memo 에 적는 단계는 그 칸을 적고 앞 두 칸을 읽는다", () => {
    for (const s of states("memo").filter((x) => x.phase === "store")) {
      const n = s.current[0][1];
      expect(s.deps).toEqual([
        [0, n - 1],
        [0, n - 2],
      ]);
      expect(s.values[0][n]).toBe((s.values[0][n - 1] as number) + (s.values[0][n - 2] as number));
    }
  });

  it("호출 스택은 가장 깊을 때 6단 (fib(6) 부터 fib(1) 까지)", () => {
    expect(Math.max(...states("memo").map((s) => s.stack.length))).toBe(6);
    expect(states("memo")[5].stack).toEqual([6, 5, 4, 3, 2, 1]);
  });

  it("aria-label 한 줄 (e2e 가 읽음)", () => {
    expect(stateLine(states("memo")[0])).toBe(
      "fib(6); start; stack 6; calls 1 hits 0; values 0 1 . . . . .; current -; deps -; result -",
    );
  });
});

describe("0/1 배낭 표 (CASE-221, CASE-222)", () => {
  it("다 채운 표가 자바 실행 Knap 의 dp 행들과 같다", () => {
    expect(last("table").values).toEqual([
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 8, 8, 8, 8, 8],
      [0, 0, 8, 8, 8, 15, 15],
      [0, 0, 8, 8, 9, 15, 17],
    ]);
    expect(last("table").result).toBe(17);
    expect(last("table").work).toBe(TABLE_CELLS);
  });

  it("칸을 적는 단계는 위 칸과 무게만큼 왼쪽 위 칸을 읽는다", () => {
    for (const s of states("table").filter((x) => x.phase === "cell")) {
      const [i, c] = s.current[0];
      const wt = ITEMS[i - 1].wt;
      expect(s.deps).toEqual([
        [i - 1, c],
        [i - 1, c - wt],
      ]);
      const skip = s.values[i - 1][c] as number;
      const take = (s.values[i - 1][c - wt] as number) + ITEMS[i - 1].val;
      expect(s.values[i][c]).toBe(Math.max(skip, take));
    }
  });

  it("물건이 못 드는 앞쪽 칸은 행마다 한 단계로 위 칸을 내린다", () => {
    const copies = states("table").filter((x) => x.phase === "copy");
    expect(copies.map((s) => s.current.length)).toEqual(ITEMS.map((it) => it.wt));
  });

  it("빼는 쪽이 이기는 칸: dp[2][3], dp[2][4], dp[3][5]", () => {
    const skipWins = states("table")
      .filter((x) => x.phase === "cell")
      .filter((s) => {
        const [i, c] = s.current[0];
        return s.values[i][c] === s.values[i - 1][c];
      })
      .map((s) => s.current[0].join(","));
    expect(skipWins).toEqual(["2,3", "2,4", "3,5"]);
  });

  it("거꾸로 따라가기: C 넣음, B 뺌, A 넣음. 고른 물건 A, C 의 무게 6, 값 17", () => {
    const back = states("table").slice(16, 19);
    expect(back.map((s) => [s.phase, s.current[0].join(",")])).toEqual([
      ["take", "3,6"],
      ["skip", "2,2"],
      ["take", "1,2"],
    ]);
    const s = last("table");
    expect([...s.taken].reverse()).toEqual(["A", "C"]);
    expect(s.chosen).toEqual([
      [3, 6],
      [1, 2],
    ]);
  });

  it("값 대 무게 비율로 담는 탐욕법은 15 (A, B) 라서 표의 17 보다 작다", () => {
    const order = [...ITEMS].sort((a, b) => b.val / b.wt - a.val / a.wt);
    let cap = CAPACITY;
    let v = 0;
    const took: string[] = [];
    for (const it of order)
      if (it.wt <= cap) {
        cap -= it.wt;
        v += it.val;
        took.push(it.name);
      }
    expect([took, v]).toEqual([["A", "B"], 15]);
  });
});

describe("1차원 배열 (CASE-223, CASE-224)", () => {
  it("거꾸로: 12번 셈하고 [0, 0, 8, 8, 9, 15, 17], 표의 마지막 행과 같고 다시 넣는 일이 없다", () => {
    const s = last("down");
    expect(s.values[0]).toEqual([0, 0, 8, 8, 9, 15, 17]);
    expect(s.values[0]).toEqual(last("table").values[ITEMS.length]);
    expect(s.work).toBe(ROW_UPDATES);
    expect(states("down").some((x) => x.reused)).toBe(false);
  });

  it("거꾸로의 셈 차례: A 는 6 ~ 2, B 는 6 ~ 3, C 는 6 ~ 4", () => {
    const order = states("down")
      .filter((x) => x.phase === "update")
      .map((s) => `${ITEMS[s.item as number].name}${s.current[0][1]}`);
    expect(order).toEqual(["A6", "A5", "A4", "A3", "A2", "B6", "B5", "B4", "B3", "C6", "C5", "C4"]);
  });

  it("앞으로: [0, 0, 8, 8, 16, 16, 24]. A 의 4, 5, 6 칸에서 방금 고친 칸을 읽어 A 를 다시 넣는다", () => {
    const s = last("up");
    expect(s.values[0]).toEqual([0, 0, 8, 8, 16, 16, 24]);
    expect(s.result).toBe(24);
    const reused = states("up")
      .map((x, k) => (x.reused ? k : -1))
      .filter((k) => k >= 0);
    expect(reused).toEqual([3, 4, 5]);
    expect(states("up")[5].calc).toEqual([
      "dp[6] = max(dp[6], dp[4] + 8)",
      "= max(0, 16 + 8) = 24",
    ]);
  });

  it("앞으로 돈 값은 개수 제한 없는 배낭의 답과 같다 (정의대로 푼 값)", () => {
    const best = Array.from({ length: CAPACITY + 1 }, () => 0);
    for (let c = 1; c <= CAPACITY; c++)
      for (const it of ITEMS) if (it.wt <= c) best[c] = Math.max(best[c], best[c - it.wt] + it.val);
    expect(best[CAPACITY]).toBe(last("up").result);
  });

  it("고친 물건 줄: 앞으로의 끝은 - - A A A A A", () => {
    expect(last("up").writer).toEqual([null, null, "A", "A", "A", "A", "A"]);
    expect(last("down").writer).toEqual([null, null, "A", "A", "C", "B", "C"]);
  });
});

describe("코드 패널과 글자", () => {
  it("코드 줄은 38자 안이고 단계의 줄 번호는 코드 안에 있다", () => {
    for (const sc of SCENARIOS) {
      expect(CODE[sc].every((l) => l.length <= 38)).toBe(true);
      for (const f of dpFrames(sc, "ko")) {
        expect(f.line).toBeGreaterThanOrEqual(1);
        expect(f.line).toBeLessThanOrEqual(CODE[sc].length);
      }
    }
    expect(CODE.memo[LINES.memo.hit - 1]).toContain("memo[n] != 0");
    expect(CODE.up[2]).toContain("c <= W; c++");
    expect(CODE.down[2]).toContain("c >= wt[i]; c--");
  });

  it("한국어 단계 설명은 ~니다 로 끝나고, 금지 글자와 괄호 바로 뒤 조사가 없다", () => {
    for (const sc of SCENARIOS) {
      for (const f of dpFrames(sc, "ko")) {
        expect(f.caption).toMatch(/니다\.$/);
        expect(f.caption).not.toMatch(PAREN_JOSA);
        expect(f.caption).not.toMatch(BANNED);
        expect(f.state.calc.join(" ")).not.toMatch(BANNED);
      }
      for (const f of dpFrames(sc, "en")) {
        expect(f.caption).not.toMatch(BANNED);
        expect(f.caption).not.toMatch(/[ㄱ-힣]/);
      }
      expect(CODE[sc].join("\n")).not.toMatch(BANNED);
    }
  });

  it("숫자와 이름 뒤 조사", () => {
    expect(josa(8, "을", "를")).toBe("8 을");
    expect(josa(9, "을", "를")).toBe("9 를");
    expect(josa(15, "이", "가")).toBe("15 가");
    expect(josa(17, "이", "가")).toBe("17 이");
    expect(nameJosa("fib(6)", 6, "이", "가")).toBe("fib(6) 이");
    expect(nameJosa("fib(5)", 5, "을", "를")).toBe("fib(5) 를");
  });
});
