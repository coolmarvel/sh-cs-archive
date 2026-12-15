/// <reference types="vite/client" />
// 모든 레슨 퀴즈 데이터(<slug>.quiz.ts)를 모아 형식을 검사한다. 레슨을 더하면 자동으로 검사 대상이 된다.
import { describe, expect, it } from "vitest";
import { validateQuiz, type QuizQuestion } from "@/lib/quiz";
import { publishedLessons } from "./catalog";

const modules = import.meta.glob<Record<string, readonly QuizQuestion[]>>("./**/*.quiz.ts", {
  eager: true,
});

describe("레슨 퀴즈 데이터", () => {
  it("모든 퀴즈가 보기 4개, 범위 안 정답, 두 언어 글자를 갖는다", () => {
    const files = Object.keys(modules);
    expect(files.length).toBeGreaterThan(0);
    for (const [file, mod] of Object.entries(modules)) {
      for (const [name, questions] of Object.entries(mod)) {
        expect(questions.length, `${file} ${name}`).toBeGreaterThanOrEqual(3);
        expect(validateQuiz(questions), `${file} ${name}`).toEqual([]);
      }
    }
  });

  it("사용법을 뺀 공개 레슨마다 퀴즈 파일이 있다", () => {
    for (const { topic, lesson } of publishedLessons()) {
      if (topic.id === "start") continue;
      expect(modules[`./${topic.id}/${lesson.slug}.quiz.ts`], lesson.slug).toBeDefined();
    }
  });
});
