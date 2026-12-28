// "같은 문제를 몇 번이나 푸나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const REPEATED_SUBPROBLEMS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 번에 한 칸이나 두 칸씩 오를 때, 5칸은 8가지, 6칸은 13가지입니다. 7칸은 몇 가지일까요?",
      en: "Taking one or two stairs at a time, there are 8 ways to climb 5 stairs and 13 to climb 6. How many are there for 7?",
    },
    choices: [
      { ko: "14가지", en: "14" },
      { ko: "18가지", en: "18" },
      { ko: "21가지", en: "21" },
      { ko: "26가지", en: "26" },
    ],
    answer: 2,
    explanation: {
      ko: "마지막 걸음은 6칸에서 한 칸이거나 5칸에서 두 칸이다. 13 + 8 = 21 이다.",
      en: "The last step is a single one from stair 6 or a double one from stair 5. 13 + 8 = 21.",
    },
  },
  {
    prompt: {
      ko: "이번에는 한 번에 한 칸, 두 칸, 세 칸씩 오를 수 있습니다. n칸(n 은 4 이상)의 답은 어떻게 셈할까요?",
      en: "Now we may take one, two or three stairs at a time. How do we work out the answer for n stairs, with n at least 4?",
    },
    choices: [
      {
        ko: "n - 1칸, n - 2칸, n - 3칸의 답을 더한다",
        en: "Add up the answers for n - 1, n - 2 and n - 3",
      },
      { ko: "n - 3칸의 답에 3 을 곱한다", en: "Multiply the answer for n - 3 by 3" },
      {
        ko: "n - 1칸과 n - 2칸의 답을 더하고 1 을 더한다",
        en: "Add up the answers for n - 1 and n - 2, plus 1",
      },
      {
        ko: "셋 가운데 가장 큰 답을 고른다",
        en: "Take the largest of the three answers",
      },
    ],
    answer: 0,
    explanation: {
      ko: "마지막 걸음이 셋 가운데 하나다. 경우마다 온 곳이 다르고 서로 겹치지 않으니 더한다.",
      en: "The last step is one of three. Each comes from a different stair and they never overlap, so we add.",
    },
  },
  {
    prompt: {
      ko: "답을 적어 두지 않고 장면처럼 5칸을 물으면 모두 몇 번 묻게 될까요? 맨 처음의 물음도 셉니다.",
      en: "If we ask about 5 stairs as in the scene, without writing answers down, how many questions are asked in all? The very first one counts too.",
    },
    choices: [
      { ko: "5번", en: "5" },
      { ko: "7번", en: "7" },
      { ko: "15번", en: "15" },
      { ko: "9번", en: "9" },
    ],
    answer: 3,
    explanation: {
      ko: "4칸을 물으면 다섯 번(4, 3, 2, 1, 2), 3칸을 물으면 세 번(3, 2, 1)이다. 맨 처음을 더해 1 + 5 + 3 = 9 번이다.",
      en: "Asking about 4 takes five questions (4, 3, 2, 1, 2), and about 3 takes three (3, 2, 1). With the first one, 1 + 5 + 3 = 9.",
    },
  },
  {
    prompt: {
      ko: "병합 정렬에서 반쪽마다 정렬한 답을 적어 두어도 빨라지지 않는 까닭은 무엇일까요?",
      en: "Why would it not speed up merge sort to write down the answer for every half we sort?",
    },
    choices: [
      {
        ko: "반으로 나눈 문제가 너무 작아서",
        en: "The halves are too small to be worth it",
      },
      {
        ko: "반쪽끼리 겹치지 않아 같은 문제가 다시 나오지 않아서",
        en: "The halves do not overlap, so the same problem never comes back",
      },
      {
        ko: "합치는 일이 나누는 일보다 먼저라서",
        en: "Merging comes before splitting",
      },
      {
        ko: "작은 답으로 큰 답을 만들 수 없어서",
        en: "Small answers cannot be combined into the big one",
      },
    ],
    answer: 1,
    explanation: {
      ko: "적어 둔 답은 같은 물음이 또 나올 때만 쓸모가 있다. 병합 정렬은 작은 답을 합쳐 큰 답을 만들지만, 겹치는 문제가 없다.",
      en: "A written answer is only useful when the same question comes back. Merge sort does combine small answers, but none of its problems overlap.",
    },
  },
];
