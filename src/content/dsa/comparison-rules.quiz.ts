// "견주는 규칙: 가위바위보로는 줄을 세울 수 없다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const COMPARISON_RULES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "차이가 10 이하면 같은 값으로 보고, 아니면 작은 쪽을 앞에 두는 규칙이 있습니다. 어느 셋에서 약속이 깨질까요?",
      en: "A rule treats two values as equal if they differ by 10 or less. Otherwise the smaller one goes in front. Which three values break a promise?",
    },
    choices: [
      { ko: "1, 2, 3", en: "1, 2, 3" },
      { ko: "0, 50, 100", en: "0, 50, 100" },
      { ko: "0, 8, 16", en: "0, 8, 16" },
      { ko: "5, 5, 5", en: "5, 5, 5" },
    ],
    answer: 2,
    explanation: {
      ko: "0 과 8, 8 과 16 은 같다고 하면서 0 은 16 의 앞이라고 한다. 같다는 답이 이어지지 않는다.",
      en: 'The rule calls 0 equal to 8 and 8 equal to 16, yet it puts 0 in front of 16. So "equal" does not carry over.',
    },
  },
  {
    prompt: {
      ko: "앞에서 뒤를 빼 음수면 맞는 차례로 보는 규칙이 있습니다. 음수도 담는 8비트 수에서 이 규칙이 틀리는 짝은 어느 것일까요?",
      en: "A rule subtracts the back one from the front one and takes a negative result to mean the order is right. With 8-bit numbers that can be negative, for which pair is it wrong?",
    },
    choices: [
      { ko: "-90 과 60", en: "-90 and 60" },
      { ko: "10 과 100", en: "10 and 100" },
      { ko: "-50 과 50", en: "-50 and 50" },
      { ko: "-1 과 1", en: "-1 and 1" },
    ],
    answer: 0,
    explanation: {
      ko: "-90 - 60 은 -150 이라 -128 보다 작아 담기지 않는다. 남은 값은 106 이고, 양수라서 차례가 틀렸다고 답한다.",
      en: "-90 - 60 is -150, which is below -128 and does not fit. What is left is 106, a positive number, so the rule says the order is wrong.",
    },
  },
  {
    prompt: {
      ko: "빠른 정렬이 모든 짝을 견주지 않고도 줄을 세울 수 있는 까닭은 무엇일까요?",
      en: "How can a fast sort build its line without comparing every pair?",
    },
    choices: [
      {
        ko: "견주지 않은 짝은 값이 같다고 보아서",
        en: "It treats pairs it did not compare as equal",
      },
      {
        ko: "A 가 B 의 앞, B 가 C 의 앞이면 A 가 C 의 앞이라고 믿어서",
        en: "If A is before B and B before C, it trusts that A is before C",
      },
      { ko: "처음에 놓인 차례가 대개 맞아서", en: "The order at the start is usually right" },
      {
        ko: "끝난 뒤에 한 번 더 훑어 고쳐서",
        en: "It goes through the line again at the end to fix it",
      },
    ],
    answer: 1,
    explanation: {
      ko: "앞이라는 답이 이어진다는 약속 덕분에 견주지 않은 짝의 차례도 안다. 가위바위보처럼 이 약속이 깨지면 결과를 믿을 수 없다.",
      en: 'Because "in front" carries over, it knows the order of pairs it never compared. If that promise is broken, as in rock, paper, scissors, the result cannot be trusted.',
    },
  },
  {
    prompt: {
      ko: "세 장을 고르게 섞으려고, 견줄 때마다 동전을 던져 답하며 삽입 정렬했습니다. 셋째 카드가 맨 뒤에 남을 확률은 얼마일까요?",
      en: "To shuffle three cards evenly, someone runs insertion sort and tosses a coin for every comparison. What is the chance that the third card stays at the end?",
    },
    choices: [
      { ko: "6분의 1", en: "1 in 6" },
      { ko: "4분의 1", en: "1 in 4" },
      { ko: "3분의 1", en: "1 in 3" },
      { ko: "2분의 1", en: "1 in 2" },
    ],
    answer: 3,
    explanation: {
      ko: "셋째 카드는 첫 동전에서 멈추라고 나오면 그대로 맨 뒤다. 고르게 섞였다면 3분의 1 이어야 한다.",
      en: "If the first toss tells the third card to stop, it stays at the end. In an even shuffle, that chance should be 1 in 3.",
    },
  },
];
