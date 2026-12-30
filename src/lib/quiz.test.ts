import { describe, expect, it } from "vitest";
import { quizScore, validateQuiz, type QuizQuestion } from "./quiz";

const t = (s: string) => ({ ko: s, en: s });
const Q: QuizQuestion[] = [
  { prompt: t("a"), choices: [t("1"), t("2"), t("3"), t("4")], answer: 2, explanation: t("e") },
  { prompt: t("b"), choices: [t("1"), t("2"), t("3"), t("4")], answer: 0, explanation: t("e") },
];

describe("quiz", () => {
  it("푼 문항과 맞힌 문항을 센다", () => {
    expect(quizScore(Q, [null, null])).toEqual({ answered: 0, right: 0, total: 2 });
    expect(quizScore(Q, [2, 1])).toEqual({ answered: 2, right: 1, total: 2 });
  });

  it("문항 데이터의 잘못을 찾는다", () => {
    expect(validateQuiz(Q)).toEqual([]);
    const bad: QuizQuestion = { ...Q[0], choices: [t("1"), t("1"), t("3")], answer: 3 };
    expect(validateQuiz([bad])).toEqual([
      "0: 보기가 4개가 아니다",
      "0: 정답 위치가 범위 밖",
      "0: 보기가 겹친다",
    ]);
    expect(validateQuiz([{ ...Q[0], prompt: t("`a` 와 b`") }])).toEqual([
      "0: 역따옴표의 짝이 맞지 않는다",
    ]);
  });
});
