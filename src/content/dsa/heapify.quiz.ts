// "한꺼번에 힙 만들기: 아래에서부터 내리면 O(n)" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const HEAPIFY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "값이 열 개인 배열을 아래에서부터 힙으로 만듭니다. 몇 번 칸부터 내리기 시작할까요? 번호는 0부터 셉니다.",
      en: "An array of ten values is made into a heap from the bottom. At which number, counting from 0, does it begin?",
    },
    choices: [
      { ko: "9번", en: "Number 9" },
      { ko: "4번", en: "Number 4" },
      { ko: "5번", en: "Number 5" },
      { ko: "0번", en: "Number 0" },
    ],
    answer: 1,
    explanation: {
      ko: "맨 끝은 9번이고 그 부모는 4번이다. 5번부터 9번까지는 자식이 없어 손댈 것이 없다.",
      en: "The last cell is number 9, and its parent is number 4. Numbers 5 to 9 have no children, so there is nothing to do for them.",
    },
  },
  {
    prompt: {
      ko: "위에서부터 차례로 내리면 안 되는 까닭은 무엇일까요?",
      en: "Why is it wrong to work from the top down, moving each value down?",
    },
    choices: [
      { ko: "배열의 칸이 모자라게 된다", en: "The array runs out of cells" },
      { ko: "맨 아래 칸에 자식이 생긴다", en: "The lowest cells get children" },
      {
        ko: "옮기는 횟수만 늘고 결과는 같다",
        en: "It takes more moves, but the result is the same",
      },
      {
        ko: "아래에 있던 작은 값이 끝까지 못 올라올 수 있다",
        en: "A small value from below may not get all the way up",
      },
    ],
    answer: 3,
    explanation: {
      ko: "내리기는 아래 양쪽이 이미 힙일 때만 맞다. 2, 3, 4, 1 을 위에서부터 내리면 1 이 한 층만 올라오고 끝난다.",
      en: "Moving down only works if both sides below are heaps already. With 2, 3, 4, 1 from the top, the 1 comes up just one level.",
    },
  },
  {
    prompt: {
      ko: "아래에서부터 하면 옮기는 횟수를 모두 더해도 값의 수보다 적습니다. 까닭은 무엇일까요?",
      en: "From the bottom, all the moves together are fewer than the number of values. Why?",
    },
    choices: [
      {
        ko: "멀리 내려갈 수 있는 칸일수록 수가 적기 때문",
        en: "The farther a cell can go, the fewer such cells there are",
      },
      { ko: "모든 칸이 한 층씩만 내려가기 때문", en: "Every cell goes down just one level" },
      { ko: "맨 아래 칸들이 가장 멀리 가기 때문", en: "The lowest cells go the farthest" },
      { ko: "값이 이미 정렬되어 있기 때문", en: "The values are sorted already" },
    ],
    answer: 0,
    explanation: {
      ko: "절반쯤은 0층, 4분의 1은 많아야 한 층, 8분의 1은 많아야 두 층이다. 맨 위 하나만 높이만큼 내려갈 수 있다.",
      en: "About half go no level, a quarter at most one, an eighth at most two. Only the one at the top can go the full height.",
    },
  },
  {
    prompt: {
      ko: "섞인 값 백만 개를 빈 힙에 하나씩 넣었습니다. 무슨 일이 있었을까요?",
      en: "A million shuffled values are added to an empty heap one by one. What happens?",
    },
    choices: [
      { ko: "하나하나가 거의 맨 위까지 올라갔다", en: "Nearly every one goes up to the top" },
      { ko: "한 번도 견주지 않고 끝났다", en: "It ends without a single comparison" },
      {
        ko: "하나에 평균 두세 번 견주고 멈췄다",
        en: "Each stops after two or three comparisons on average",
      },
      {
        ko: "아래에서부터 할 때의 열 배쯤 견줬다",
        en: "It takes about ten times the comparisons of building from the bottom",
      },
    ],
    answer: 2,
    explanation: {
      ko: "세어 보면 평균 2.3번이고, 아래에서부터 하면 1.9번이다. 하나씩 넣기가 O(n log n) 이 되는 것은 큰 값부터 오는 것처럼 나쁜 차례일 때다.",
      en: "Our count was 2.3 on average, against 1.9 from the bottom. One by one becomes O(n log n) with a bad order, such as largest first.",
    },
  },
];
