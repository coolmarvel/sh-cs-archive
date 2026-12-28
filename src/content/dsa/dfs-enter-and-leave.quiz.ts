// "들어갈 때와 나올 때: 안쪽이 끝난 때를 안다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-002)
import type { QuizQuestion } from "@/lib/quiz";

export const DFS_ENTER_AND_LEAVE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "폴더마다 안쪽까지 모두 더한 크기를, 폴더들을 한 번만 돌며 구하려고 합니다. 폴더의 크기를 언제 적어야 할까요?",
      en: "We want the total size of every folder, with everything inside, in a single round. When should the size of a folder be written down?",
    },
    choices: [
      { ko: "폴더에 들어갈 때", en: "When we enter the folder" },
      { ko: "안쪽 폴더를 처음 만났을 때", en: "When we first meet a folder inside it" },
      { ko: "맨 안쪽 폴더에 처음 닿았을 때", en: "When we first get to an innermost folder" },
      { ko: "폴더에서 나올 때", en: "When we leave the folder" },
    ],
    answer: 3,
    explanation: {
      ko: "나올 때는 안쪽이 모두 끝나 있어 답을 바로 안다. 들어갈 때는 안쪽의 크기를 아직 모른다.",
      en: "On the way out, everything inside is finished, so the answer is known right there. On the way in, the sizes inside are still unknown.",
    },
  },
  {
    prompt: {
      ko: "나무를 돌며 적은 번호가 X 는 4 와 9, Y 는 5 와 6 입니다(들어간 번호, 나온 번호). 맞는 말은 무엇일까요?",
      en: "Going around a tree gave X the numbers 4 and 9, and Y the numbers 5 and 6 (entry, exit). What is true?",
    },
    choices: [
      { ko: "Y 는 X 안에 있다", en: "Y is inside X" },
      { ko: "X 는 Y 안에 있다", en: "X is inside Y" },
      { ko: "어느 쪽도 다른 쪽 안에 없다", en: "Neither is inside the other" },
      { ko: "번호만으로는 알 수 없다", en: "The numbers are not enough to tell" },
    ],
    answer: 0,
    explanation: {
      ko: "4 는 5 보다 작고 9 는 6 보다 크다. X 에 있는 동안 Y 에 들어갔다 나온 것이다.",
      en: "4 is smaller than 5, and 9 is larger than 6. We went in and out of Y while we were in X.",
    },
  },
  {
    prompt: {
      ko: "어떤 폴더의 들어간 번호가 2, 나온 번호가 11 입니다. 그 폴더와 안에 든 폴더는 모두 몇 개일까요?",
      en: "A folder has entry number 2 and exit number 11. How many folders are there, counting it and all those inside?",
    },
    choices: [
      { ko: "4개", en: "4" },
      { ko: "5개", en: "5" },
      { ko: "9개", en: "9" },
      { ko: "10개", en: "10" },
    ],
    answer: 1,
    explanation: {
      ko: "2 부터 11 까지 번호는 열이고, 폴더마다 번호를 둘씩 쓴다. 그래서 다섯이다.",
      en: "There are ten numbers from 2 to 11, and each folder uses two of them. That makes five.",
    },
  },
  {
    prompt: {
      ko: "한 번 돌며 적은 두 폴더의 번호로 나올 수 없는 짝은 무엇일까요? (들어간 번호 ~ 나온 번호)",
      en: "Which pair of numbers can two folders never get in the same round? (entry number to exit number)",
    },
    choices: [
      { ko: "3 ~ 8 과 5 ~ 6", en: "3 to 8 and 5 to 6" },
      { ko: "3 ~ 8 과 9 ~ 10", en: "3 to 8 and 9 to 10" },
      { ko: "3 ~ 8 과 5 ~ 10", en: "3 to 8 and 5 to 10" },
      { ko: "3 ~ 8 과 4 ~ 7", en: "3 to 8 and 4 to 7" },
    ],
    answer: 2,
    explanation: {
      ko: "5 에 들어간 폴더는 8 에 나오는 폴더의 안쪽이니 그보다 먼저 나와야 한다. 반쯤 걸치는 짝은 없다.",
      en: "The folder entered at 5 is inside the one left at 8, so it must be left before that. No pair overlaps by half.",
    },
  },
];
