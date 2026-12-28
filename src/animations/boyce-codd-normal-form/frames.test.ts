import { describe, expect, it } from "vitest";
import {
  KANG,
  LESSONS,
  SCIENCE,
  YOON,
  broken,
  describe as say,
  partsOf,
  project,
  scenarios,
  type Col,
  type Lesson,
} from "./frames";

const [pass, two, both] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const EVERY: Col[] = ["student", "subject", "teacher"];
/** 그 열들의 값이 줄마다 다른가 */
const unique = (rows: readonly Lesson[], cols: Col[]) => project(rows, cols).length === rows.length;

describe("BCNF 장면", () => {
  it("두 규칙이 모두 지켜지고, 후보 키는 둘이고, 선생님은 키가 아니다", () => {
    expect(broken(LESSONS, ["student", "subject"], "teacher")).toEqual([]);
    expect(broken(LESSONS, ["teacher"], "subject")).toEqual([]);
    expect(unique(LESSONS, ["student", "subject"])).toBe(true);
    expect(unique(LESSONS, ["student", "teacher"])).toBe(true);
    for (const c of EVERY) expect(unique(LESSONS, [c])).toBe(false);
    expect(pass[2].tones).toEqual({ "subject-4": "danger" });
    expect(pass.map((s) => s.verdict)).toEqual([null, null, null, null, "3nf", "not"]);
  });

  it("나누면 선생님이 세 줄이 되고, 한 줄을 더하면 첫째 규칙이 깨진다", () => {
    expect(partsOf(two[1]).map((p) => p.rows.length)).toEqual([4, 3]);
    expect(broken(two[3].rows, ["student", "subject"], "teacher")).toEqual([1, 5]);
    // 나눈 두 표의 기본 키는 그대로 지켜진다
    expect(unique(two[3].rows, ["student", "teacher"])).toBe(true);
    expect(broken(two[3].rows, ["teacher"], "subject")).toEqual([]);
  });

  it("함께 두면 없는 짝은 외래 키가, 겹친 키는 기본 키가 거절한다", () => {
    const pairs = partsOf(both[0])[1].rows;
    const known = (r: Lesson) =>
      pairs.some((p) => p.teacher === r.teacher && p.subject === r.subject);
    const [wrong, extra] = [both[2].refused!, both[3].refused!];
    expect([wrong.teacher, known(wrong)]).toEqual([KANG, false]);
    expect([extra.teacher, known(extra)]).toEqual([YOON, true]);
    expect(unique([...LESSONS, wrong], ["student", "subject"])).toBe(true);
    expect(unique([...LESSONS, extra], ["student", "subject"])).toBe(false);
    expect(both[4].rows.filter((r) => r.subject === SCIENCE).map((r) => r.id)).toEqual([1, 4]);
    expect(broken(both[4].rows, ["teacher"], "subject")).toEqual([]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(two[1])).toContain(
      "학생과 선생님 민지 강, 민지 서, 준호 윤, 유나 강 / 선생님 표 강 수학, 서 영어, 윤 수학",
    );
  });
});
