// "작은 것부터 표 채우기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const BOTTOM_UP_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "계단의 표에 5칸은 8, 6칸은 13 이 적혀 있습니다. 7칸과 8칸을 차례로 채우면 무엇이 될까요?",
      en: "In the table for the stairs, stair 5 has an 8 and stair 6 a 13. What do stairs 7 and 8 get, one after the other?",
    },
    choices: [
      { ko: "14, 15", en: "14 and 15" },
      { ko: "21, 29", en: "21 and 29" },
      { ko: "21, 34", en: "21 and 34" },
      { ko: "26, 39", en: "26 and 39" },
    ],
    answer: 2,
    explanation: {
      ko: "7칸은 8 + 13 = 21 이다. 8칸은 방금 채운 21 까지 봐서 13 + 21 = 34 다.",
      en: "Stair 7 is 8 + 13 = 21. Stair 8 already looks at that 21: 13 + 21 = 34.",
    },
  },
  {
    prompt: {
      ko: "바둑판 길의 표를 맨 아랫줄부터 채우면 왜 틀릴까요?",
      en: "Why does it go wrong when we fill the grid starting from the bottom row?",
    },
    choices: [
      {
        ko: "더해야 할 위 칸이 아직 비어 있어서",
        en: "The cell above, which has to be added, is still empty",
      },
      { ko: "같은 칸을 두 번 채우게 되어서", en: "The same cell gets filled twice" },
      {
        ko: "맨 왼쪽 줄에 적어 둔 1 이 지워져서",
        en: "The 1s in the left column get erased",
      },
      {
        ko: "덧셈을 하는 횟수가 늘어나서",
        en: "It takes more additions",
      },
    ],
    answer: 0,
    explanation: {
      ko: "칸 하나는 위 칸과 왼쪽 칸의 답으로 셈한다. 위 칸이 비어 있는데 0 으로 읽으면 틀린 답이 나온다.",
      en: "A cell is worked out from the cells above and to the left. If the one above is empty and gets read as 0, the answer is wrong.",
    },
  },
  {
    prompt: {
      ko: "표를 모두 채우는 것보다 묻고 적어 두는 쪽이 셈을 덜 하는 때는 언제일까요?",
      en: "When does asking and noting work out less than filling the whole table?",
    },
    choices: [
      {
        ko: "기다리는 물음을 쌓을 자리가 적을 때",
        en: "When there is little room for waiting questions",
      },
      { ko: "모든 칸의 답을 다 알아야 할 때", en: "When we want the answers of all cells" },
      {
        ko: "지난 칸을 버려 가며 메모리를 아낄 때",
        en: "When we drop old cells to save memory",
      },
      {
        ko: "표의 칸 가운데 일부만 답에 필요할 때",
        en: "When the answer needs only some of the cells",
      },
    ],
    answer: 3,
    explanation: {
      ko: "묻고 적어 두면 닿은 칸만 셈한다. 나머지 셋은 표를 채우는 쪽이 낫거나 셈의 양과 상관이 없다.",
      en: "Asking and noting only works out the cells it gets to. In the other three cases the table is the better choice, or the amount of work is the same.",
    },
  },
  {
    prompt: {
      ko: "한 번에 한 칸, 두 칸, 세 칸씩 오를 수 있는 계단입니다. 표 없이 끝까지 가려면 앞의 답을 적어도 몇 개 들고 있어야 할까요?",
      en: "On these stairs we may take one, two or three at a time. Without a table, how many earlier answers must we hold at least?",
    },
    choices: [
      { ko: "둘", en: "Two" },
      { ko: "셋", en: "Three" },
      { ko: "여섯", en: "Six" },
      { ko: "계단의 칸 수만큼", en: "As many as there are stairs" },
    ],
    answer: 1,
    explanation: {
      ko: "칸 하나를 채울 때 바로 앞의 세 칸을 본다. 그보다 앞의 답은 다시 보지 않는다.",
      en: "Each cell looks at the three cells just before it. Anything earlier is never read again.",
    },
  },
];
