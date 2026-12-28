// "경계 찾기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-007)
import type { QuizQuestion } from "@/lib/quiz";

export const LOWER_AND_UPPER_BOUND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "배열 5, 5, 5, 8, 8, 9 에서 '8 이상인가?' 의 답이 처음 '예' 가 되는 번호는?",
      en: "In the array 5, 5, 5, 8, 8, 9, at which number does 'is it 8 or more?' first turn to yes?",
    },
    choices: [
      { ko: "0번", en: "Number 0" },
      { ko: "2번", en: "Number 2" },
      { ko: "4번", en: "Number 4" },
      { ko: "3번", en: "Number 3" },
    ],
    answer: 3,
    explanation: {
      ko: "0번부터 2번까지는 5 라 아니오다. 3번이 첫 8 이다.",
      en: "Numbers 0 to 2 hold 5 and are a no. The first 8 is number 3.",
    },
  },
  {
    prompt: {
      ko: "첫 20 을 찾는 중에 20 을 만났는데도 멈추지 않는 까닭은?",
      en: "Why does the search for the first 20 not stop when it meets a 20?",
    },
    choices: [
      { ko: "배열이 정렬되어 있는지 확인하려고", en: "To check that the array is sorted" },
      { ko: "앞쪽에 20 이 더 있을 수 있어서", en: "There may be another 20 before it" },
      { ko: "뒤쪽의 20 을 세려고", en: "To count the 20s behind it" },
      { ko: "모든 칸을 한 번씩은 봐야 해서", en: "Every cell has to be looked at once" },
    ],
    answer: 1,
    explanation: {
      ko: "그 칸은 '예' 이지만 첫 '예' 인지는 아직 모른다. 앞쪽에 모르는 칸이 없어져야 답이다.",
      en: "That cell is a yes, but it may not be the first one. It is the answer only when no cell before it is unknown.",
    },
  },
  {
    prompt: {
      ko: "'x 이상' 의 자리와 'x 초과' 의 자리가 둘 다 7 로 나왔습니다. 무슨 뜻일까요?",
      en: "The place for 'x or more' and the place for 'more than x' both come out as 7. What does that mean?",
    },
    choices: [
      { ko: "x 가 7개 있다", en: "There are seven x" },
      { ko: "7번 칸에 x 가 있다", en: "Cell 7 holds x" },
      { ko: "x 는 없고, 넣는다면 7번 자리다", en: "There is no x, and it would go in at number 7" },
      { ko: "배열이 정렬되어 있지 않다", en: "The array is not sorted" },
    ],
    answer: 2,
    explanation: {
      ko: "두 자리의 차이가 개수이니 0개다. 7번 앞은 모두 x 보다 작고, 7번부터는 모두 크다.",
      en: "The difference is the count, and it is 0. All before number 7 are less than x, all from 7 on are greater.",
    },
  },
  {
    prompt: {
      ko: "정렬된 점수 배열에서 70점 이상 80점 미만인 사람의 수를 구하려면?",
      en: "From a sorted array of scores you want the number of people with 70 or more but less than 80. How?",
    },
    choices: [
      {
        ko: "'80 이상' 의 자리에서 '70 이상' 의 자리를 뺀다",
        en: "Take the place for '80 or more' and subtract the place for '70 or more'",
      },
      {
        ko: "'80 초과' 의 자리에서 '70 초과' 의 자리를 뺀다",
        en: "Take the place for 'more than 80' and subtract the place for 'more than 70'",
      },
      { ko: "80 의 자리에 10 을 더한다", en: "Add 10 to the place of 80" },
      {
        ko: "70 을 하나 찾고 거기부터 끝까지 센다",
        en: "Find one 70 and count from there to the end",
      },
    ],
    answer: 0,
    explanation: {
      ko: "'80 이상' 의 자리 앞에는 80 미만이, '70 이상' 의 자리 앞에는 70 미만이 있다. 빼면 70 이상 80 미만만 남는다.",
      en: "Before the place for '80 or more' lies everything below 80, before the place for '70 or more' everything below 70. The difference is what we want.",
    },
  },
];
