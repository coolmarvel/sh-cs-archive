// "원형 버퍼" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const CIRCULAR_BUFFER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "칸이 8개인 원형 버퍼에서 앞 번호가 6 이고 값이 4개 들어 있습니다. 다음 값을 넣을 칸은?",
      en: "A circular buffer has 8 cells. The front number is 6 and there are 4 values in it. Which cell does the next value go into?",
    },
    choices: [
      { ko: "10번", en: "Cell 10" },
      { ko: "1번", en: "Cell 1" },
      { ko: "2번", en: "Cell 2" },
      { ko: "3번", en: "Cell 3" },
    ],
    answer: 2,
    explanation: {
      ko: "값은 6, 7, 0, 1번에 있다. (6 + 4) % 8 = 2 이므로 다음 자리는 2번이다.",
      en: "The values are in cells 6, 7, 0 and 1. (6 + 4) % 8 = 2, so the next place is cell 2.",
    },
  },
  {
    prompt: {
      ko: "앞에서 꺼내고 나머지를 당기는 큐보다 원형 버퍼가 빨리 꺼내는 까닭은?",
      en: "Why does a circular buffer take values out faster than a queue that moves the rest up?",
    },
    choices: [
      {
        ko: "남은 값을 옮기지 않고 앞 번호만 바꿔서",
        en: "It changes only the front number and moves no value",
      },
      { ko: "마지막에 넣은 값부터 꺼내서", en: "It takes out the value that was put in last" },
      {
        ko: "값마다 다음 칸의 주소를 적어 두어서",
        en: "Every value holds the address of the next cell",
      },
      { ko: "값을 정렬해 두어서", en: "It keeps the values sorted" },
    ],
    answer: 0,
    explanation: {
      ko: "당기는 큐는 꺼낼 때마다 남은 개수만큼 옮긴다. 원형 버퍼는 번호 하나만 고치니 개수와 상관없다.",
      en: "Moving the rest up costs as many moves as there are values left. Changing one number costs the same however many there are.",
    },
  },
  {
    prompt: {
      ko: "한 칸을 늘 비워 두는 방법으로 값 100개를 담으려고 합니다. 칸은 적어도 몇 개가 있어야 할까요?",
      en: "One cell is always left free. How many cells does it take at least to hold 100 values?",
    },
    choices: [
      { ko: "99개", en: "99" },
      { ko: "100개", en: "100" },
      { ko: "200개", en: "200" },
      { ko: "101개", en: "101" },
    ],
    answer: 3,
    explanation: {
      ko: "칸이 100개면 99개를 담았을 때 이미 가득 찬 것으로 본다. 비워 둘 칸까지 101개가 필요하다.",
      en: "With 100 cells it counts as full at 99 values. Together with the free cell it takes 101.",
    },
  },
  {
    prompt: {
      ko: "칸이 6개이고 앞 번호가 4 인 원형 버퍼에 P, Q, R, S 가 차례로 들어 있습니다. 셋째로 나올 R 은 몇 번 칸에 있을까요?",
      en: "A circular buffer has 6 cells and front number 4. It holds P, Q, R, S in that order. In which cell is R, the third to come out?",
    },
    choices: [
      { ko: "2번", en: "Cell 2" },
      { ko: "0번", en: "Cell 0" },
      { ko: "5번", en: "Cell 5" },
      { ko: "6번", en: "Cell 6" },
    ],
    answer: 1,
    explanation: {
      ko: "P 는 4번, Q 는 5번이고 그 다음이 0번이다. (4 + 2) % 6 = 0 으로도 나온다.",
      en: "P is in cell 4 and Q in cell 5, and after that comes 0. The formula agrees: (4 + 2) % 6 = 0.",
    },
  },
];
