// "쌓는 곳을 직접 들고 돌기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_WITH_OWN_STACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "표시 없는 이웃을 모두 쌓고, 꺼낼 때 표시합니다. A 를 꺼내 이웃 B, C, D 를 이 차례로 쌓았습니다. 다음에 꺼내는 곳은 어디일까요?",
      en: "We push all neighbors without a mark, and mark a place when it is taken. A was taken, and its neighbors B, C, D were pushed in this order. Which one is taken next?",
    },
    choices: [
      { ko: "A", en: "A" },
      { ko: "B", en: "B" },
      { ko: "C", en: "C" },
      { ko: "D", en: "D" },
    ],
    answer: 3,
    explanation: {
      ko: "나중에 쌓은 것이 맨 위에 있어 먼저 나온다. B 부터 보고 싶으면 D, C, B 차례로 쌓는다.",
      en: "What was pushed last is on top and comes out first. To begin with B, push them as D, C, B.",
    },
  },
  {
    prompt: {
      ko: "이 방법에서 같은 곳이 여러 번 쌓일 수 있는 까닭은 무엇일까요?",
      en: "Why can the same place be pushed several times in this way of doing it?",
    },
    choices: [
      {
        ko: "되돌아올 때마다 한 번 더 쌓아서",
        en: "It is pushed once more each time we step back",
      },
      { ko: "이웃을 뒤에서부터 봐서", en: "Neighbors are looked at from the back" },
      { ko: "쌓을 때가 아니라 꺼낼 때 표시해서", en: "It is marked when taken, not when pushed" },
      { ko: "표시를 지우고 다시 돌아서", en: "Marks are erased and we go around again" },
    ],
    answer: 2,
    explanation: {
      ko: "꺼내기 전까지는 표시가 없으니 다른 이웃이 또 쌓는다. 나중에 나온 것은 표시가 있어 버린다.",
      en: "It has no mark until it is taken, so other neighbors push it again. Those that come out later have a mark and are thrown away.",
    },
  },
  {
    prompt: {
      ko: "곳마다 이웃을 몇째까지 봤는지 적으며 돕니다. 지금 쌓여 있는 것을 아래부터 읽으면 무엇일까요?",
      en: "We go around noting how many neighbors of each place we have looked at. What does the pile say, read from the bottom?",
    },
    choices: [
      { ko: "지금까지 표시한 모든 곳", en: "All places marked so far" },
      { ko: "출발점에서 지금 곳까지 온 길", en: "The way from the start to where we are" },
      { ko: "아직 안 가 본 이웃들", en: "The neighbors we have not been to" },
      { ko: "다 보고 나온 곳들", en: "The places we have finished and left" },
    ],
    answer: 1,
    explanation: {
      ko: "이웃을 다 본 곳은 빠지고, 남은 것은 아직 도는 중인 곳들이다. 부르기로 돌 때 쌓인 부름과 같다.",
      en: "Places that have seen all their neighbors are gone. What is left is still being worked on, just like the stacked calls.",
    },
  },
  {
    prompt: {
      ko: "방향 없이 모두 이어진 그래프에 곳이 1,000개, 선이 5,000개 있습니다. 저 자신과 잇는 선은 없습니다. 표시 없는 이웃을 모두 쌓고 꺼낼 때 표시하면, 끝까지 도는 동안 모두 몇 번 쌓을까요?",
      en: "A connected graph without directions has 1,000 places and 5,000 lines, none of them from a place to itself. If we push all neighbors without a mark and mark places when taken, how many pushes does the whole search make?",
    },
    choices: [
      { ko: "5,001번", en: "5,001" },
      { ko: "1,000번", en: "1,000" },
      { ko: "6,000번", en: "6,000" },
      { ko: "10,000번", en: "10,000" },
    ],
    answer: 0,
    explanation: {
      ko: "선마다 먼저 표시된 쪽이 다른 쪽을 한 번 쌓고, 출발점을 한 번 쌓는다. 어디까지 봤나 적는 방법이라면 1,000번이다.",
      en: "For each line, the end marked first pushes the other once, and the start is pushed once. When noting how far we have looked, it would be 1,000.",
    },
  },
];
