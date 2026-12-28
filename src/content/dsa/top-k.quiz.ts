// "가장 큰 k 개: 문지기 하나로 지킨다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const TOP_K_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "가장 큰 100개를 남기려고 합니다. 힙의 맨 위에는 어떤 값이 있어야 할까요?",
      en: "You want to keep the 100 largest values. Which value should be at the top of the heap?",
    },
    choices: [
      { ko: "담은 것 가운데 가장 큰 값", en: "The largest of those held" },
      { ko: "담은 것 가운데 가장 작은 값", en: "The smallest of those held" },
      { ko: "가장 먼저 들어온 값", en: "The one that came in first" },
      { ko: "평균에 가장 가까운 값", en: "The one closest to the average" },
    ],
    answer: 1,
    explanation: {
      ko: "새 값이 올 때마다 내보낼 후보와 견준다. 내보낼 값은 담은 것 가운데 가장 작은 값이니 그것이 맨 위에 있어야 한다.",
      en: "Every new value is compared with the one that may have to go. That is the smallest of those held, so it should be at the top.",
    },
  },
  {
    prompt: {
      ko: "가장 큰 셋을 남기는 중이고 힙에는 7, 9, 8 이 있습니다. 6 이 왔습니다. 어떻게 할까요?",
      en: "You are keeping the largest three, and the heap holds 7, 9 and 8. A 6 arrives. What happens?",
    },
    choices: [
      { ko: "9 를 내보내고 6 을 들인다", en: "The 9 goes and the 6 comes in" },
      { ko: "7 을 내보내고 6 을 들인다", en: "The 7 goes and the 6 comes in" },
      { ko: "힙을 네 칸으로 늘린다", en: "The heap grows to four cells" },
      {
        ko: "7 과 한 번 견주고 6 을 돌려보낸다",
        en: "One comparison with the 7, and the 6 is sent away",
      },
    ],
    answer: 3,
    explanation: {
      ko: "문지기 7 보다 크지 않으니 가장 큰 셋에 들 수 없다. 나머지 9 와 8 은 볼 필요도 없다.",
      en: "It is not larger than the gatekeeper 7, so it cannot be one of the largest three. There is no need to look at the 9 and the 8.",
    },
  },
  {
    prompt: {
      ko: "섞인 값 백만 개에서 가장 큰 10개를 고릅니다. 견준 횟수는 어느 쪽에 가까울까요?",
      en: "You pick the largest 10 out of a million shuffled values. How many comparisons does it take, roughly?",
    },
    choices: [
      { ko: "백만 번 남짓", en: "A little over a million" },
      { ko: "10번", en: "Ten" },
      { ko: "2천만 번", en: "Twenty million" },
      { ko: "1억 번", en: "A hundred million" },
    ],
    answer: 0,
    explanation: {
      ko: "거의 모든 값이 문지기와 한 번 견주고 끝난다. 모두 정렬한다면 2천만 번 가까이 든다.",
      en: "Nearly every value is done after one comparison with the gatekeeper. Sorting everything would take nearly twenty million.",
    },
  },
  {
    prompt: {
      ko: "크기를 k 로 제한한 힙이 가장 어울리는 때는 언제일까요?",
      en: "When is a heap limited to k values the best fit?",
    },
    choices: [
      {
        ko: "모든 값을 정렬된 차례로 적어야 할 때",
        en: "When all values must be listed in sorted order",
      },
      { ko: "가장 큰 값 하나만 필요할 때", en: "When only the single largest value is needed" },
      {
        ko: "값이 계속 들어와 모두 담아 둘 수 없을 때",
        en: "When values keep coming and cannot all be stored",
      },
      { ko: "k 가 전체 수와 거의 같을 때", en: "When k is almost the number of all values" },
    ],
    answer: 2,
    explanation: {
      ko: "k개만 기억하면 되고 언제 멈춰도 답이 있다. 하나만 필요하면 한 번 훑으면 되고, k 가 전체와 비슷하면 정렬하는 편이 간단하다.",
      en: "It remembers only k values, and there is an answer whenever you stop. For just one, a single pass will do, and if k is close to everything, sorting is simpler.",
    },
  },
];
