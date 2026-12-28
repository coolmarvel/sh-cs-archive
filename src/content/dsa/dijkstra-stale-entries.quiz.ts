// "우선순위 큐에 남은 낡은 항목" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const DIJKSTRA_STALE_ENTRIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "큐에서 'B, 값 7' 을 꺼냈습니다. 그런데 B 는 이미 5 로 확정했습니다. 알맞은 일은 무엇일까요?",
      en: "We take 'B, 7' out of the queue. But B has already been settled at 5. What is the right thing to do?",
    },
    choices: [
      { ko: "B 의 값을 7 로 고친다", en: "Change the number at B to 7" },
      { ko: "B 의 확정을 풀고 다시 넣는다", en: "Unsettle B and push it again" },
      { ko: "큐를 비우고 처음부터 다시 한다", en: "Empty the queue and start over" },
      { ko: "버리고 다음 것을 꺼낸다", en: "Discard it and take the next one" },
    ],
    answer: 3,
    explanation: {
      ko: "값이 7 이던 때에 넣은 낡은 항목이다. 5 를 넣은 항목이 먼저 나와 B 를 확정했다.",
      en: "It is a stale entry from when the number was 7. The entry with the 5 came out first and settled B.",
    },
  },
  {
    prompt: {
      ko: "X 의 값이 10, 7, 4 로 줄 때마다 큐에 새로 넣었습니다. X 를 확정하게 되는 것은 어느 항목일까요?",
      en: "Each time the number at X went down, to 10, 7 and then 4, we pushed a new entry. Which of them settles X?",
    },
    choices: [
      { ko: "먼저 넣은 10", en: "The 10, which went in first" },
      { ko: "가장 작은 4", en: "The 4, which is the smallest" },
      { ko: "가운데의 7", en: "The 7 in the middle" },
      { ko: "셋이 모두 나온 뒤에 확정한다", en: "None; X is settled after all three are out" },
    ],
    answer: 1,
    explanation: {
      ko: "큐는 작은 것부터 내놓는다. 4 가 먼저 나와 확정하고, 나중에 나오는 7 과 10 은 버린다.",
      en: "The queue gives out the smallest first. The 4 settles X, and the 7 and the 10 are discarded later.",
    },
  },
  {
    prompt: {
      ko: "길의 값이 모두 0 이상일 때, 낡은 항목을 버리지 않고 똑같이 다루면 어떻게 될까요?",
      en: "If no road costs less than 0, what happens when we treat stale entries like all others instead of discarding them?",
    },
    choices: [
      {
        ko: "답은 같지만 길을 더 많이 본다",
        en: "The answers are the same, but we look at more roads",
      },
      {
        ko: "적힌 값이 도로 커져 답이 틀린다",
        en: "Numbers go back up, and the answers are wrong",
      },
      {
        ko: "같은 항목이 되풀이해서 나와 끝나지 않는다",
        en: "The same entry keeps coming, and it never ends",
      },
      { ko: "큐에 넣는 항목이 두 배로 늘어난다", en: "Twice as many entries are pushed" },
    ],
    answer: 0,
    explanation: {
      ko: "이미 본 길을 또 보지만 줄어드는 값이 없다. 줄어드는 값이 없으니 새로 넣는 것도 없다.",
      en: "We look at roads again, but no number goes down. And if none goes down, nothing new is pushed.",
    },
  },
  {
    prompt: {
      ko: "큐 속의 항목을 제자리에서 고치는 방법에 더 필요한 것은 무엇일까요?",
      en: "What else do we need in order to fix an entry where it sits in the queue?",
    },
    choices: [
      { ko: "길의 값이 모두 정수라는 조건", en: "The condition that all costs are whole numbers" },
      { ko: "버린 항목을 모아 두는 자리", en: "Room to collect the discarded entries" },
      {
        ko: "곳마다 큐의 몇째 칸에 있는지 적은 표",
        en: "A table saying in which cell of the queue each place is",
      },
      {
        ko: "고칠 때마다 큐 전체를 다시 정렬하는 일",
        en: "Sorting the whole queue after every fix",
      },
    ],
    answer: 2,
    explanation: {
      ko: "어디 있는지 알아야 바로 찾아가 고칠 수 있다. 고친 뒤에는 그 항목만 앞쪽으로 옮기면 된다.",
      en: "To get to it at once, we must know where it is. After the fix, only that entry has to move forward.",
    },
  },
];
