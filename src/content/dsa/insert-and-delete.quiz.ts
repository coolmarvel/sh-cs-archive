// "넣기와 빼기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const INSERT_AND_DELETE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 칸이 넉넉한 배열에 값이 100개 들어 있습니다. 30번에 하나를 넣으면 몇 개를 옮길까요?",
      en: "An array with free cells to spare holds 100 values. How many of them move when one is inserted at place 30?",
    },
    choices: [
      { ko: "30개", en: "30" },
      { ko: "70개", en: "70" },
      { ko: "1개", en: "1" },
      { ko: "100개", en: "100" },
    ],
    answer: 1,
    explanation: {
      ko: "30번부터 99번까지 70개를 한 칸씩 민다. 0번부터 29번까지는 그대로다.",
      en: "Places 30 to 99 shift by one cell, which is 70 values. Places 0 to 29 stay where they are.",
    },
  },
  {
    prompt: {
      ko: "연결 리스트의 B 와 C 사이에 X 를 넣습니다. 알맞은 차례는?",
      en: "X is to go between B and C in a linked list. What is the right order?",
    },
    choices: [
      {
        ko: "B 의 다음을 X 로 바꾸고, B 의 다음을 X 의 다음에 적는다",
        en: "Make X the next of B, then copy the next of B into X",
      },
      {
        ko: "C 의 다음을 X 로 바꾸고, X 의 다음을 B 로 적는다",
        en: "Make X the next of C, then make B the next of X",
      },
      {
        ko: "C 부터 뒤의 노드를 한 자리씩 민다",
        en: "Shift C and all nodes behind it by one place",
      },
      {
        ko: "X 의 다음에 C 를 적고, B 의 다음을 X 로 바꾼다",
        en: "Make C the next of X, then make X the next of B",
      },
    ],
    answer: 3,
    explanation: {
      ko: "C 의 주소는 B 에만 적혀 있다. B 를 먼저 고치면 그 주소가 사라져 C 부터 뒤를 모두 잃는다.",
      en: "The address of C is written only in B. Changing B first wipes it out, and everything from C on is lost.",
    },
  },
  {
    prompt: {
      ko: "연결 리스트에 넣는 일이 정말로 O(1) 인 때는?",
      en: "When is inserting into a linked list really O(1)?",
    },
    choices: [
      {
        ko: "넣을 자리의 앞 노드를 이미 쥐고 있을 때",
        en: "When you already hold the node it goes behind",
      },
      { ko: "넣을 자리의 번호를 알 때", en: "When you know the number of the place" },
      { ko: "언제나", en: "Always" },
      { ko: "노드가 메모리에 붙어 있을 때", en: "When the nodes lie next to each other in memory" },
    ],
    answer: 0,
    explanation: {
      ko: "주소를 적는 일은 두 번뿐이지만, 번호만 알면 그 자리까지 걸어야 한다. 쥐고 있으면 걸을 일이 없다.",
      en: "Only two addresses are written, but with nothing more than a number you have to walk there. Holding the node saves the walk.",
    },
  },
  {
    prompt: {
      ko: "차례가 바뀌어도 되는 배열에서 값 하나를 빨리 빼려고 합니다. 어떻게 할까요?",
      en: "The order in an array does not matter, and one value has to go quickly. What do you do?",
    },
    choices: [
      { ko: "뒤의 값을 모두 한 칸씩 당긴다", en: "Move every value behind it up by one cell" },
      { ko: "남은 값을 새 배열에 옮겨 적는다", en: "Copy the remaining values into a new array" },
      {
        ko: "맨 뒤의 값을 그 칸에 옮겨 적고 개수를 줄인다",
        en: "Copy the last value into its cell and reduce the count",
      },
      { ko: "앞의 값을 모두 한 칸씩 민다", en: "Move every value before it back by one cell" },
    ],
    answer: 2,
    explanation: {
      ko: "값 하나만 옮기면 되니 개수와 상관없이 O(1) 이다. 나머지 방법은 개수에 비례해서 든다.",
      en: "Only one value moves, so it is O(1) whatever the count. The other ways grow with the number of values.",
    },
  },
];
