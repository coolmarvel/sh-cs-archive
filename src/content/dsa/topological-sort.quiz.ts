// "위상 정렬: 먼저 할 것부터 한 줄로" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const TOPOLOGICAL_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "화살표가 A 에서 C, B 에서 C, C 에서 D 로 갑니다. 위상 정렬로 맞는 줄은 무엇일까요?",
      en: "Arrows go from A to C, from B to C, and from C to D. Which line is a right topological order?",
    },
    choices: [
      { ko: "A C B D", en: "A C B D" },
      { ko: "C A B D", en: "C A B D" },
      { ko: "B A C D", en: "B A C D" },
      { ko: "D C B A", en: "D C B A" },
    ],
    answer: 2,
    explanation: {
      ko: "C 는 A 와 B 가 모두 앞에 있어야 하고 D 는 C 뒤에 와야 한다. A 와 B 는 어느 쪽이 먼저여도 된다.",
      en: "Both A and B must come before C, and D after it. Either A or B may come first.",
    },
  },
  {
    prompt: {
      ko: "기다릴 것 없는 일부터 꺼내는 방법에서, 어떤 일의 숫자가 0 이 됐습니다. 무슨 뜻일까요?",
      en: "In the method that begins with what waits for nothing, the number of a job has got to 0. What does that mean?",
    },
    choices: [
      { ko: "그 일을 기다리는 일이 없다", en: "No other job waits for it" },
      { ko: "먼저 끝나야 할 일이 모두 끝났다", en: "All jobs that had to come first are done" },
      { ko: "그 일은 줄의 맨 끝에 온다", en: "It goes to the very end of the line" },
      { ko: "그 일이 사이클 위에 있다", en: "It is on a cycle" },
    ],
    answer: 1,
    explanation: {
      ko: "숫자는 들어오는 화살표 가운데 아직 끝나지 않은 일의 수다. 0 이면 지금 바로 할 수 있다.",
      en: "The number counts the arrows coming in from jobs not done yet. At 0, the job can be done right away.",
    },
  },
  {
    prompt: {
      ko: "사이클이 없는 그래프를 깊이 우선으로 돌며 나온 차례를 적고, 그것을 뒤집어 줄을 세웁니다. 맨 먼저 나온 일은 줄의 어디에 놓일까요?",
      en: "We go around a graph without cycles depth-first, note the order of leaving, and reverse it to get the line. Where in the line is the job we left first?",
    },
    choices: [
      { ko: "맨 앞", en: "At the very front" },
      { ko: "한가운데", en: "In the middle" },
      { ko: "출발한 일의 바로 뒤", en: "Right after the job where we started" },
      { ko: "맨 끝", en: "At the very end" },
    ],
    answer: 3,
    explanation: {
      ko: "뒤집으면 맨 먼저가 맨 끝이 된다. 맨 먼저 나온 일에서는 나가는 화살표가 없으니 뒤에 와야 할 일도 없다.",
      en: "Reversed, the first becomes the last. The first job we leave has no arrows going out, so nothing has to come after it.",
    },
  },
  {
    prompt: {
      ko: "일 10개를 기다릴 것 없는 것부터 꺼냈더니 6개만 나오고, 숫자가 0 인 일이 더 없습니다. 언제나 맞는 말은 무엇일까요?",
      en: "Taking jobs that wait for nothing, we got 6 out of 10, and no job with 0 is left. What is always true?",
    },
    choices: [
      { ko: "어딘가에 사이클이 있다", en: "There is a cycle somewhere" },
      { ko: "남은 4개가 모두 사이클 위에 있다", en: "All 4 remaining jobs are on a cycle" },
      {
        ko: "꺼내는 차례를 바꾸면 10개가 다 나온다",
        en: "In another order, all 10 would come out",
      },
      { ko: "남은 4개는 아무 때나 해도 된다", en: "The remaining 4 can be done at any time" },
    ],
    answer: 0,
    explanation: {
      ko: "남은 일은 저마다 남은 일 가운데 적어도 하나를 기다린다. 그 화살표를 거슬러 가면 언젠가 이미 지나온 일을 다시 만난다. 사이클 뒤에서 기다리기만 하는 일도 있을 수 있다.",
      en: "Each remaining job waits for at least one other. Follow those arrows backwards, and you are bound to meet a job you have passed before. Some may just be waiting behind the cycle.",
    },
  },
];
