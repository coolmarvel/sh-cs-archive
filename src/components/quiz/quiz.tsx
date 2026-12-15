"use client";

// 레슨 끝 확인 퀴즈. 4지선다, 고르는 즉시 채점하고 해설을 보인다. 결과는 저장하지 않는다(새로 고치면 처음부터).
// 화면은 sh-classic 그룹 상자(fieldset + legend), 라디오(.sh-check), 알림 띠(.sh-alert) 조합.
import { useId, useState } from "react";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { quizScore, type QuizQuestion } from "@/lib/quiz";
import { keepText } from "@/lib/keep-words";

export function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const locale = useLocale();
  const m = useMessages().quiz;
  const baseId = useId();
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const score = quizScore(questions, picked);

  const pick = (qi: number, ci: number) =>
    setPicked((prev) => prev.map((p, i) => (i === qi && p === null ? ci : p)));

  return (
    <section className="quiz sh-panel" aria-label={m.title}>
      <div className="sh-panel__title">{m.title}</div>
      <div className="quiz__body">
        {questions.map((q, qi) => {
          const choice = picked[qi];
          const answered = choice !== null;
          const correct = choice === q.answer;
          return (
            <fieldset key={qi} className="sh-group quiz__item">
              <legend>{m.question(qi + 1, questions.length)}</legend>
              <p className="quiz__prompt">{keepText(q.prompt[locale])}</p>
              <div className="quiz__choices">
                {q.choices.map((c, ci) => {
                  const result = !answered
                    ? undefined
                    : ci === q.answer
                      ? "answer"
                      : ci === choice
                        ? "wrong"
                        : undefined;
                  return (
                    <label key={ci} className="sh-check quiz__choice" data-result={result}>
                      <input
                        type="radio"
                        name={`${baseId}-${qi}`}
                        checked={choice === ci}
                        disabled={answered && choice !== ci}
                        onChange={() => pick(qi, ci)}
                      />
                      <span>{keepText(c[locale])}</span>
                    </label>
                  );
                })}
              </div>
              {answered ? (
                <div
                  className={`sh-alert quiz__feedback ${correct ? "sh-alert--success" : "sh-alert--danger"}`}
                  role="status"
                >
                  {/* 틀렸을 때 문구는 정답 보기 글을 그대로 담으므로 보기처럼 keepText 를 거친다(A->C->B 가 갈라진 2026-12-16 사고) */}
                  <span>
                    {correct ? m.correct : keepText(m.wrong(q.choices[q.answer][locale]))}
                  </span>
                  <span className="quiz__explain">{keepText(q.explanation[locale])}</span>
                </div>
              ) : null}
            </fieldset>
          );
        })}
      </div>
      <div className="sh-toolbar quiz__status">
        <span className="quiz__score" data-testid="quiz-score">
          {m.score(score.right, score.answered, score.total)}
        </span>
        <button
          type="button"
          className="sh-btn quiz__retry"
          disabled={score.answered === 0}
          onClick={() => setPicked(questions.map(() => null))}
        >
          {m.retry}
        </button>
      </div>
    </section>
  );
}
