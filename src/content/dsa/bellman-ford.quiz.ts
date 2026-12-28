// "벨만-포드: 모든 길을 되풀이해서 본다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const BELLMAN_FORD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "곳이 여섯이고 돌수록 싸지는 고리는 없습니다. 길이 어떻게 이어져 있고 어떤 차례로 보더라도 모든 값이 맞는다고 장담하려면 적어도 몇 바퀴를 돌아야 할까요? 확인하는 바퀴는 빼고 셉니다.",
      en: "There are six places and no loop that gets ever cheaper. What is the smallest number of rounds that is always enough, however the roads run and in whatever order we look? Do not count the round that only confirms it.",
    },
    choices: [
      { ko: "세 바퀴", en: "Three" },
      { ko: "네 바퀴", en: "Four" },
      { ko: "다섯 바퀴", en: "Five" },
      { ko: "몇 바퀴를 돌아도 장담할 수 없다", en: "No number of rounds is always enough" },
    ],
    answer: 2,
    explanation: {
      ko: "여섯 곳을 한 번씩만 지나면 길을 많아야 다섯 개 건너고, 한 바퀴에 적어도 하나씩 나아간다. 한 줄로 이은 길을 뒤쪽부터 보면 정말로 다섯 바퀴가 든다.",
      en: "Visiting six places once each crosses at most five roads, and every round moves on by at least one. Six places in a row, looked at from the back, really take five.",
    },
  },
  {
    prompt: {
      ko: "A 에만 0 이 적혀 있습니다. 한쪽으로만 가는 길 셋을 'B 에서 C, A 에서 B, C 에서 D' 의 차례로 봅니다. 한 바퀴가 끝났을 때 새로 값이 적힌 곳은 어디일까요?",
      en: "Only A has a number, a 0. We look at three one-way roads in this order: B to C, A to B, C to D. Which places have a new number after one round?",
    },
    choices: [
      { ko: "B 뿐이다", en: "Only B" },
      { ko: "B 와 C", en: "B and C" },
      { ko: "B, C, D 모두", en: "B, C and D" },
      { ko: "한 곳도 없다", en: "None" },
    ],
    answer: 0,
    explanation: {
      ko: "B 에서 C 로 가는 길을 볼 때는 B 를 아직 몰랐다. 그 뒤에 B 를 적었지만 C 는 다음 바퀴에야 적는다.",
      en: "When we looked at the road from B to C, B was still unknown. B was written after that, so C has to wait for the next round.",
    },
  },
  {
    prompt: {
      ko: "모든 길을 한 바퀴 봤는데 바뀐 값이 하나도 없습니다. 무엇을 알 수 있을까요?",
      en: "We have gone over every road once, and not a single number changed. What does that tell us?",
    },
    choices: [
      { ko: "돌수록 싸지는 고리가 있다", en: "There is a loop that gets ever cheaper" },
      { ko: "음수인 길이 하나도 없다", en: "There is no negative road" },
      {
        ko: "V - 1 바퀴를 채워야 답을 알 수 있다",
        en: "We must complete V - 1 rounds to know the answers",
      },
      {
        ko: "더 돌아도 바뀌지 않으니 그만둬도 된다",
        en: "More rounds change nothing, so we may stop",
      },
    ],
    answer: 3,
    explanation: {
      ko: "다음 바퀴도 똑같은 값에서 시작해 똑같은 길을 본다. 그러니 결과도 같다.",
      en: "The next round starts from the same numbers and looks at the same roads. So it ends the same way.",
    },
  },
  {
    prompt: {
      ko: "확정하는 다익스트라는 음수인 길이 있으면 틀릴 수 있습니다. 벨만-포드는 왜 괜찮을까요? 돌수록 싸지는 고리는 없다고 합시다.",
      en: "Dijkstra's algorithm settles places and may go wrong with negative roads. Why is Bellman-Ford fine? Assume that no loop gets ever cheaper.",
    },
    choices: [
      { ko: "음수인 길을 맨 먼저 보기 때문에", en: "It looks at the negative roads first" },
      {
        ko: "어느 곳도 확정하지 않아 나중에 줄어도 고칠 수 있기 때문에",
        en: "It settles nothing, so a number can still be fixed if it goes down later",
      },
      {
        ko: "음수를 없앤 뒤에 시작하기 때문에",
        en: "It removes the negative numbers before it starts",
      },
      { ko: "값이 작은 곳부터 보기 때문에", en: "It looks at the places with low numbers first" },
    ],
    answer: 1,
    explanation: {
      ko: "길을 보는 차례는 아무래도 좋다. 늦게 알게 된 더 싼 값도 다음 바퀴들이 끝까지 전한다.",
      en: "The order of the roads does not matter. If a lower number turns up late, the following rounds carry it all the way on.",
    },
  },
];
