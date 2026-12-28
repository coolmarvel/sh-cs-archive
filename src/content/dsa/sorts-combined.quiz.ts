// "실제로 쓰는 정렬: 여러 정렬을 섞는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const SORTS_COMBINED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "1 3 5 4 2 0 6 7 을 앞에서부터, 계속 커지거나 계속 작아지는 만큼씩 한 줄로 묶습니다. 한 카드는 한 줄에만 듭니다. 두 번째 줄은 무엇일까요?",
      en: "1 3 5 4 2 0 6 7 is cut into lines from the front. A line goes on as long as the cards keep going up, or keep going down. Each card belongs to only one line. What is the second line?",
    },
    choices: [
      { ko: "4 2", en: "4 2" },
      { ko: "5 4 2 0", en: "5 4 2 0" },
      { ko: "4 2 0", en: "4 2 0" },
      { ko: "0 6 7", en: "0 6 7" },
    ],
    answer: 2,
    explanation: {
      ko: "첫 줄은 1 3 5 다. 4 부터는 0 까지 계속 작아지고, 6 에서 다시 커지니 거기서 끝난다. 5 는 이미 첫 줄에 들었다.",
      en: "The first line is 1 3 5. From the 4 on, the cards keep getting smaller down to the 0, and the 6 is larger again, so the line ends there. The 5 already belongs to the first line.",
    },
  },
  {
    prompt: {
      ko: "5 5 3 처럼 같은 값이 든 내려가는 줄은 왜 통째로 뒤집지 않을까요?",
      en: "Why is a line like 5 5 3, which goes down but contains equal values, not turned around as a whole?",
    },
    choices: [
      {
        ko: "같은 값끼리의 처음 차례가 바뀌어서",
        en: "Equal values would change their original order",
      },
      { ko: "뒤집어도 작은 것부터 놓이지 않아서", en: "It would still not go from small to large" },
      { ko: "뒤집는 데 O(n²) 이 들어서", en: "Turning it around takes O(n²)" },
      { ko: "줄이 세 장보다 길어야 해서", en: "A line has to be longer than three cards" },
    ],
    answer: 0,
    explanation: {
      ko: "뒤집으면 3 5 5 로 값은 맞게 놓이지만, 앞에 있던 5 가 뒤로 간다. 안정 정렬이 되려면 이런 일이 없어야 한다.",
      en: "Turned around it is 3 5 5, so the values are right, but the 5 that was in front is now behind. A stable sort must not do that.",
    },
  },
  {
    prompt: {
      ko: "인트로 정렬은 왜 정해 둔 깊이에 닿으면 힙 정렬로 갈아탈까요?",
      en: "Why does introsort switch to heapsort when it reaches a set depth?",
    },
    choices: [
      { ko: "섞인 줄에서는 힙 정렬이 더 빨라서", en: "Heapsort is faster on shuffled lines" },
      { ko: "힙 정렬이 안정 정렬이라서", en: "Heapsort is stable" },
      {
        ko: "더 깊이 가르면 결과가 틀려져서",
        en: "Splitting any deeper would give a wrong result",
      },
      {
        ko: "기준이 계속 나쁠 때 O(n²) 이 되는 것을 막으려고",
        en: "To avoid O(n²) when the pivots keep being bad",
      },
    ],
    answer: 3,
    explanation: {
      ko: "힙 정렬은 보통 더 느리지만 어떤 줄이든 O(n log n) 이다. 깊이가 한도에 닿으면 퀵 정렬을 더 믿지 않는다.",
      en: "Heapsort is usually slower, but it is O(n log n) for any line. Once the depth reaches the limit, quicksort is no longer trusted.",
    },
  },
  {
    prompt: {
      ko: "이미 작은 것부터 놓인 백만 장을, 있는 줄을 찾아 합치는 정렬에 넣습니다. 무슨 일을 할까요?",
      en: "A million cards that are already in order go into a sort that finds existing lines and merges them. What does it do?",
    },
    choices: [
      { ko: "모든 짝을 견준다", en: "It compares every pair" },
      {
        ko: "한 번 훑어 줄이 하나뿐인 것을 알고 끝낸다",
        en: "It goes through once, sees that there is just one line, and stops",
      },
      {
        ko: "한 장짜리 줄로 나눈 뒤 스무 층을 합친다",
        en: "It splits them into single cards and merges twenty levels",
      },
      { ko: "백만 장을 통째로 뒤집는다", en: "It turns all of them around" },
    ],
    answer: 1,
    explanation: {
      ko: "이웃끼리 백만 번 조금 안 되게 견주면 끝까지 이어진 줄 하나다. 합칠 것이 없다.",
      en: "After just under a million comparisons between neighbors, it has one line from start to end. There is nothing to merge.",
    },
  },
];
