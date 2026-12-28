// "이웃과 구간: 없는 값을 물어도 답한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const TREE_NEIGHBORS_AND_RANGES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위가 50, 그 아래가 30 과 70, 30 아래가 20 과 40, 70 아래가 60 과 80 인 나무에서 65 의 양쪽 이웃은 무엇일까요?",
      en: "50 is at the top with 30 and 70 below it. Below 30 are 20 and 40, and below 70 are 60 and 80. What are the two neighbors of 65?",
    },
    choices: [
      { ko: "60 과 70", en: "60 and 70" },
      { ko: "50 과 70", en: "50 and 70" },
      { ko: "60 과 80", en: "60 and 80" },
      { ko: "65 가 없으니 알 수 없다", en: "No telling, since 65 is missing" },
    ],
    answer: 0,
    explanation: {
      ko: "50, 70, 60 을 지나며 작은 쪽 후보는 50 에서 60 으로 바뀌고, 큰 쪽 후보는 70 이다.",
      en: "The way goes through 50, 70 and 60. The candidate below changes from 50 to 60, and the one above is 70.",
    },
  },
  {
    prompt: {
      ko: "등급이 시작하는 점수 0, 60, 70, 80, 90 을 나무에 넣어 두었습니다. 72 점의 등급은 어떻게 물어야 할까요?",
      en: "The scores where grades begin, 0, 60, 70, 80 and 90, are in a tree. What should you ask to grade a score of 72?",
    },
    choices: [
      { ko: "72 가 있는지", en: "Whether 72 is there" },
      { ko: "72 이상에서 가장 작은 값", en: "The smallest value from 72 on" },
      { ko: "72 이하에서 가장 큰 값", en: "The largest value up to 72" },
      { ko: "가장 큰 값", en: "The largest value of all" },
    ],
    answer: 2,
    explanation: {
      ko: "72 점은 이미 지난 경계 가운데 가장 높은 70 에 든다. 80 은 아직 닿지 못한 경계다.",
      en: "A score of 72 belongs to the highest limit it has passed, which is 70. It has not reached 80 yet.",
    },
  },
  {
    prompt: {
      ko: "35 이상 65 이하를 묻는데 노드 30 을 만났습니다. 어디를 건너뛰어도 될까요?",
      en: "You ask for all from 35 to 65 and come to the node 30. Which side can you skip?",
    },
    choices: [
      { ko: "양쪽 모두", en: "Both sides" },
      { ko: "30 의 오른쪽", en: "The right of 30" },
      { ko: "건너뛸 곳이 없다", en: "Neither" },
      { ko: "30 의 왼쪽", en: "The left of 30" },
    ],
    answer: 3,
    explanation: {
      ko: "왼쪽 아래는 모두 30 보다 작으니 35 에 못 미친다. 오른쪽에는 구간에 드는 값이 있을 수 있다.",
      en: "Everything on the left is less than 30, so it cannot reach 35. The right may hold values in the range.",
    },
  },
  {
    prompt: {
      ko: '해시 테이블은 왜 "45 이상에서 가장 작은 값" 에 약할까요?',
      en: 'Why is a hash table poor at "the smallest value from 45 on"?',
    },
    choices: [
      { ko: "수는 담을 수 없어서", en: "It cannot hold numbers" },
      {
        ko: "값을 크기 차례로 두지 않아 모두 훑어야 해서",
        en: "It does not keep values in order, so it has to read them all",
      },
      { ko: "값이 45 개를 넘으면 느려져서", en: "It slows down beyond 45 values" },
      { ko: "값 하나를 찾는 데 오래 걸려서", en: "Finding a single value takes long" },
    ],
    answer: 1,
    explanation: {
      ko: "해시 함수는 값을 흩어 놓는다. 이웃한 값이 어디에 있는지 알려 주는 것이 없다.",
      en: "The hash function scatters the values. Nothing tells you where a neighboring value is.",
    },
  },
];
