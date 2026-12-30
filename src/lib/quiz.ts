// 퀴즈 문항 데이터와 채점. 문항은 레슨 옆 TS 파일에 두고 두 언어 MDX 가 같은 데이터를 쓴다.
import type { Localized } from "@/lib/i18n/config";

export interface QuizQuestion {
  prompt: Localized;
  /** 보기 4개 */
  choices: readonly Localized[];
  /** 정답 보기의 위치 (0부터) */
  answer: number;
  /** 정답을 고른 뒤에도, 틀린 뒤에도 보여 주는 해설 */
  explanation: Localized;
}

export interface QuizScore {
  answered: number;
  right: number;
  total: number;
}

/** picked[i] 는 i 번 문항에서 고른 보기, 아직 안 풀었으면 null */
export function quizScore(
  questions: readonly QuizQuestion[],
  picked: readonly (number | null)[],
): QuizScore {
  let answered = 0;
  let right = 0;
  questions.forEach((q, i) => {
    const choice = picked[i];
    if (choice === null || choice === undefined) return;
    answered += 1;
    if (choice === q.answer) right += 1;
  });
  return { answered, right, total: questions.length };
}

/** 문항 데이터 검사: 보기 4개, 정답 위치가 범위 안, 두 언어 글자가 모두 있다, 역따옴표(인라인 코드)의 짝이 맞는다 */
export function validateQuiz(questions: readonly QuizQuestion[]): string[] {
  const problems: string[] = [];
  questions.forEach((q, i) => {
    if (q.choices.length !== 4) problems.push(`${i}: 보기가 4개가 아니다`);
    if (q.answer < 0 || q.answer >= q.choices.length) problems.push(`${i}: 정답 위치가 범위 밖`);
    const texts = [q.prompt, q.explanation, ...q.choices];
    if (texts.some((t) => !t.ko.trim() || !t.en.trim())) problems.push(`${i}: 빈 글자`);
    if (texts.some((t) => [t.ko, t.en].some((s) => s.split("`").length % 2 === 0)))
      problems.push(`${i}: 역따옴표의 짝이 맞지 않는다`);
    const ko = q.choices.map((c) => c.ko);
    if (new Set(ko).size !== ko.length) problems.push(`${i}: 보기가 겹친다`);
  });
  return problems;
}
