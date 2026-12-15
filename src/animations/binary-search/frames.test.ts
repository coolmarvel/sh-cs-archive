// 이진 탐색 장면의 엔진 검사 (DSA-007). describe 이름은 docs/domain-contract.md 의 사례 ID 와 같다.
// 기대값은 OpenJDK 21 에서 레슨의 binarySearch, lowerBound, upperBound 와 Arrays.binarySearch 를 돌린 결과다.
import { describe, expect, it } from "vitest";
import {
  CODE,
  DISTINCT,
  REPEATED,
  SCENARIOS,
  calcText,
  candidates,
  josa,
  ro,
  searchFrames,
  stateLine,
  type SearchScenario,
  type SearchState,
} from "./frames";

const states = (sc: SearchScenario) => searchFrames(sc, "ko").map((f) => f.state);
const mids = (sc: SearchScenario) =>
  states(sc)
    .filter((s) => s.phase === "mid")
    .map((s) => s.mid);
const last = (sc: SearchScenario): SearchState => states(sc).at(-1) as SearchState;
const rel = (s: SearchState) => s.rel.map((r) => r ?? ".").join(" ");

describe("CASE-190 있는 키: binarySearch(a, 62)", () => {
  it("프레임 9개, mid 는 7, 11, 13, 12, 4칸을 보고 12 를 돌려준다", () => {
    expect(searchFrames("found", "ko")).toHaveLength(9);
    expect(mids("found")).toEqual([7, 11, 13, 12]);
    const s = last("found");
    expect(s.phase).toBe("found");
    expect(s.result).toBe(12);
    expect(s.probes).toBe(4);
    expect(s.left).toEqual([15, 7, 3, 1]);
    expect(rel(s)).toBe("lt lt lt lt lt lt lt lt lt lt lt lt eq gt gt");
  });
  it("단계마다 lo 와 hi: 0..14, 8..14, 12..14, 12..12", () => {
    const moves = states("found").filter((s) => s.phase === "move");
    expect(moves.map((s) => [s.lo, s.hi])).toEqual([
      [8, 14],
      [12, 14],
      [12, 12],
    ]);
    expect(moves.map(calcText)).toEqual([
      "a[7] = 34 < 62 -> lo = 8",
      "a[11] = 58 < 62 -> lo = 12",
      "a[13] = 70 > 62 -> hi = 12",
    ]);
  });
  it("코드 줄: 시작 3, mid 5, lo 7, hi 9, 찾음 11", () => {
    expect(searchFrames("found", "ko").map((f) => f.line)).toEqual([3, 5, 7, 5, 7, 5, 9, 5, 11]);
    expect(CODE.found[10]).toBe("      return mid;");
  });
});

describe("CASE-191 없는 키: binarySearch(a, 40)", () => {
  it("프레임 11개, mid 는 7, 11, 9, 8, lo 9 와 hi 8 이 엇갈리고 -10 을 돌려준다", () => {
    expect(searchFrames("missing", "ko")).toHaveLength(11);
    expect(mids("missing")).toEqual([7, 11, 9, 8]);
    const s = last("missing");
    expect(s.phase).toBe("return");
    expect([s.lo, s.hi]).toEqual([9, 8]);
    expect(s.result).toBe(-10);
    expect(s.boundary).toBe(9);
    expect(-(s.result as number) - 1).toBe(9);
    expect(s.left).toEqual([15, 7, 3, 1, 0]);
    expect(rel(s)).toBe("lt lt lt lt lt lt lt lt lt gt gt gt gt gt gt");
    expect(calcText(s)).toBe("return -(9 + 1) = -10");
  });
  it("넣을 자리 9 는 39 와 45 사이다 (Arrays.binarySearch 의 정의: key 보다 큰 첫 원소의 인덱스)", () => {
    const s = last("missing");
    expect(DISTINCT[8]).toBe(39);
    expect(DISTINCT[9]).toBe(45);
    expect(DISTINCT.findIndex((v) => v > 40)).toBe(s.boundary);
  });
  it("반복이 끝나는 단계는 while 줄(4)이고 mid 가 없다", () => {
    const f = searchFrames("missing", "ko")[9];
    expect(f.line).toBe(4);
    expect(f.state.phase).toBe("end");
    expect(f.state.mid).toBeNull();
    expect(calcText(f.state)).toBe("lo = 9 > hi = 8");
  });
});

describe("CASE-192 같은 값 여럿: binarySearch(a, 5)", () => {
  it("프레임 5개, mid 7 다음 3 에서 멈춰 3 을 돌려준다 (5 의 첫 칸 1 이 아니다)", () => {
    expect(searchFrames("dup", "ko")).toHaveLength(5);
    expect(mids("dup")).toEqual([7, 3]);
    const s = last("dup");
    expect(s.result).toBe(3);
    expect(REPEATED.indexOf(5)).toBe(1);
    expect(REPEATED.lastIndexOf(5)).toBe(5);
    expect(s.probes).toBe(2);
    expect(rel(s)).toBe(". . . eq . . . gt gt gt gt gt gt gt gt");
  });
});

describe("CASE-193 lowerBound(a, 5)", () => {
  it("프레임 11개, mid 는 7, 3, 1, 0, 1 을 돌려준다", () => {
    expect(searchFrames("lower", "ko")).toHaveLength(11);
    expect(mids("lower")).toEqual([7, 3, 1, 0]);
    const s = last("lower");
    expect(s.result).toBe(1);
    expect([s.lo, s.hi]).toEqual([1, 1]);
    expect(s.probes).toBe(4);
    expect(s.left).toEqual([15, 7, 3, 1, 0]);
    expect(rel(s)).toBe("lt ge ge ge ge ge ge ge ge ge ge ge ge ge ge");
  });
  it("hi 는 a.length = 15 에서 시작하고, 같은 값을 만나도 hi = mid 로 줄이기만 한다", () => {
    const st = states("lower");
    expect(st[0].hi).toBe(15);
    expect(calcText(st[0])).toBe("lo = 0, hi = a.length = 15");
    expect(st.filter((s) => s.phase === "move").map(calcText)).toEqual([
      "a[7] = 9 >= 5 -> hi = 7",
      "a[3] = 5 >= 5 -> hi = 3",
      "a[1] = 5 >= 5 -> hi = 1",
      "a[0] = 2 < 5 -> lo = 1",
    ]);
  });
});

describe("CASE-194 upperBound(a, 5)", () => {
  it("프레임 11개, mid 는 7, 3, 5, 6, 6 을 돌려주고 개수는 6 - 1 = 5", () => {
    expect(searchFrames("upper", "ko")).toHaveLength(11);
    expect(mids("upper")).toEqual([7, 3, 5, 6]);
    const s = last("upper");
    expect(s.result).toBe(6);
    expect(s.result! - (last("lower").result as number)).toBe(5);
    expect(rel(s)).toBe("le le le le le le gt gt gt gt gt gt gt gt gt");
    expect(searchFrames("upper", "ko").at(-1)?.caption).toContain("6 - 1 = 5개");
  });
  it("코드는 lowerBound 와 비교 한 줄만 다르다", () => {
    const diff = CODE.lower.map((l, i) => [l, CODE.upper[i]]).filter(([x, y]) => x !== y);
    expect(diff).toEqual([
      ["static int lowerBound(int[] a,", "static int upperBound(int[] a,"],
      ["    if (a[mid] < key)", "    if (a[mid] <= key)"],
    ]);
  });
});

describe("엔진 전체", () => {
  // 레슨과 같은 자바 코드를 TS 로 옮긴 대조용 구현
  const binarySearch = (a: readonly number[], key: number) => {
    let lo = 0;
    let hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >>> 1;
      if (a[mid] < key) lo = mid + 1;
      else if (a[mid] > key) hi = mid - 1;
      else return mid;
    }
    return -(lo + 1);
  };
  const bound = (a: readonly number[], key: number, upper: boolean) => {
    let lo = 0;
    let hi = a.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (upper ? a[mid] <= key : a[mid] < key) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  it("돌려준 값이 대조 구현과 같다", () => {
    expect(last("found").result).toBe(binarySearch(DISTINCT, 62));
    expect(last("missing").result).toBe(binarySearch(DISTINCT, 40));
    expect(last("dup").result).toBe(binarySearch(REPEATED, 5));
    expect(last("lower").result).toBe(bound(REPEATED, 5, false));
    expect(last("upper").result).toBe(bound(REPEATED, 5, true));
  });

  it("15칸에서 살펴본 칸은 많아야 floor(log2 15) + 1 = 4 (있는 키, 없는 키 모두)", () => {
    for (let key = 0; key <= 80; key++) {
      let lo = 0;
      let hi = 14;
      let probes = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >>> 1;
        probes++;
        if (DISTINCT[mid] < key) lo = mid + 1;
        else if (DISTINCT[mid] > key) hi = mid - 1;
        else break;
      }
      expect(probes).toBeLessThanOrEqual(4);
    }
  });

  it("후보 수는 매번 반 아래로 줄고, 기록의 마지막은 지금 후보 수다", () => {
    for (const sc of SCENARIOS) {
      for (const s of states(sc)) {
        expect(s.left.at(-1)).toBe(candidates(s.kind, s.lo, s.hi));
        for (let i = 1; i < s.left.length; i++)
          expect(s.left[i]).toBeLessThanOrEqual(Math.floor(s.left[i - 1] / 2));
      }
    }
  });

  it("불변식: 견줌 기호는 정렬 순서와 맞고, 후보 안 칸에는 기호가 없다 (찾은 칸 빼고)", () => {
    for (const sc of SCENARIOS) {
      for (const s of states(sc)) {
        s.rel.forEach((r, i) => {
          const v = s.a[i];
          if (r === "lt") expect(v).toBeLessThan(s.key);
          if (r === "le") expect(v).toBeLessThanOrEqual(s.key);
          if (r === "eq") expect(v).toBe(s.key);
          if (r === "ge") expect(v).toBeGreaterThanOrEqual(s.key);
          if (r === "gt") expect(v).toBeGreaterThan(s.key);
          const inside = s.kind === "search" ? i >= s.lo && i <= s.hi : i >= s.lo && i < s.hi;
          if (inside && r !== "eq") expect(r).toBeNull();
          if (!inside && s.phase !== "start") expect(r).not.toBeNull();
        });
      }
    }
  });

  it("두 언어의 상태가 같고, 한국어 설명은 모두 '니다.' 로 끝난다", () => {
    for (const sc of SCENARIOS) {
      const ko = searchFrames(sc, "ko");
      const en = searchFrames(sc, "en");
      expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
      expect(en.map((f) => f.line)).toEqual(ko.map((f) => f.line));
      for (const f of ko) expect(f.caption).toMatch(/니다\.$/);
      for (const f of en) expect(f.caption).toMatch(/[.]$/);
    }
  });

  it("설명과 셈 줄에 금지 글리프(긴 줄표, 화살표, 원문자, 말줄임표)가 없다", () => {
    const banned = /[\u2013\u2014\u2190-\u21ff\u2460-\u24ff\u2776-\u2793\u2026]/;
    for (const sc of SCENARIOS) {
      for (const locale of ["ko", "en"] as const) {
        for (const f of searchFrames(sc, locale)) {
          expect(f.caption).not.toMatch(banned);
          expect(calcText(f.state)).not.toMatch(banned);
          expect(stateLine(f.state)).not.toMatch(banned);
        }
      }
    }
  });

  it("영어 설명에 '1 candidates' 같은 복수 실수가 없다", () => {
    for (const sc of SCENARIOS) {
      for (const f of searchFrames(sc, "en"))
        expect(f.caption).not.toMatch(/\b1 candidates\b|\b0 candidates\b/);
    }
  });

  it("숫자 뒤 조사: 받침이 있으면 을/은/이, 없으면 를/는/가, 으로와 로", () => {
    expect(josa(62, "을", "를")).toBe("62 를");
    expect(josa(40, "을", "를")).toBe("40 을");
    expect(josa(-10, "을", "를")).toBe("-10 을");
    expect(josa(9, "이", "가")).toBe("9 가");
    expect(josa(1, "이었으니", "였으니")).toBe("1 이었으니");
    expect(ro(3)).toBe("3 으로");
    expect(ro(7)).toBe("7 로");
    expect(ro(6)).toBe("6 으로");
    expect(ro(9)).toBe("9 로");
  });

  it("코드 패널 줄은 38자 안이다", () => {
    for (const sc of SCENARIOS) for (const l of CODE[sc]) expect(l.length).toBeLessThanOrEqual(38);
  });

  it("stateLine 은 단계마다 다르다 (e2e 가 이 글자로 단계를 찾는다)", () => {
    for (const sc of SCENARIOS) {
      const lines = states(sc).map(stateLine);
      expect(new Set(lines).size).toBe(lines.length);
    }
  });
});
