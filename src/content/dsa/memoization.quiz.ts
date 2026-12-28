// "답을 적어 두기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const MEMOIZATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "장면처럼 답을 적어 두면서 계단 7칸을 묻습니다(1칸과 2칸의 답은 처음부터 적혀 있습니다). 모두 몇 번 묻게 될까요? 맨 처음의 물음도 셉니다.",
      en: "As in the scene, we ask about 7 stairs while keeping notes (the answers for 1 and 2 are there from the start). How many questions are asked in all? The very first one counts too.",
    },
    choices: [
      { ko: "7번", en: "7" },
      { ko: "11번", en: "11" },
      { ko: "14번", en: "14" },
      { ko: "25번", en: "25" },
    ],
    answer: 1,
    explanation: {
      ko: "셈하는 것은 3칸부터 7칸까지 다섯이고 하나마다 둘씩 묻는다. 맨 처음을 더해 5 x 2 + 1 = 11 번이다.",
      en: "We work out the five answers for 3 to 7, and each asks two questions. With the first one, 5 x 2 + 1 = 11.",
    },
  },
  {
    prompt: {
      ko: "한 번 셈한 답을 적어 두었다가 언제든 다시 써도 되는 물음은 어느 것일까요?",
      en: "Which question may be answered once, noted, and then read from the notes at any time?",
    },
    choices: [
      { ko: "지금 서울의 기온은 몇 도인가?", en: "What is the temperature in Seoul now?" },
      { ko: "이 가게에 사과가 몇 개 남았나?", en: "How many apples are left in this shop?" },
      { ko: "주사위를 던지면 무엇이 나오나?", en: "What comes up when I roll this die?" },
      { ko: "120 의 약수는 모두 몇 개인가?", en: "How many divisors does 120 have?" },
    ],
    answer: 3,
    explanation: {
      ko: "120 의 약수는 언제 물어도 16개다. 나머지는 물을 때마다 답이 달라질 수 있다.",
      en: "120 has 16 divisors whenever you ask. The answers to the others can change from one time to the next.",
    },
  },
  {
    prompt: {
      ko: "가게가 '사과 몇 개에 얼마' 의 답을 적어 두려고 합니다. 값은 평일과 주말이 다르고, 손님이 누구인지는 상관없습니다. 답과 함께 꼭 적어야 하는 것만 고르면 무엇일까요?",
      en: "A shop wants to note the answers to 'how much are so many apples'. The price differs between weekdays and weekends, but not between customers. What has to be noted with the answer, and nothing more?",
    },
    choices: [
      {
        ko: "사과의 수, 평일인지 주말인지",
        en: "The number of apples, and whether it is a weekday or the weekend",
      },
      { ko: "사과의 수", en: "The number of apples" },
      { ko: "사과의 수, 손님의 이름", en: "The number of apples and the customer's name" },
      {
        ko: "사과의 수, 평일인지 주말인지, 손님의 이름",
        en: "The number of apples, weekday or weekend, and the customer's name",
      },
    ],
    answer: 0,
    explanation: {
      ko: "답을 정하는 것은 이 둘이다. 요일을 빠뜨리면 주말에 평일 값을 꺼내게 되고, 이름까지 적으면 같은 답을 손님마다 다시 셈한다.",
      en: "These two decide the answer. Leave out the day, and we read a weekday price at the weekend. Add the name, and we work out the same answer again for every customer.",
    },
  },
  {
    prompt: {
      ko: "장면처럼 한 칸 적은 쪽부터 물으며 계단 40칸을 셀 때, 답을 적어 두어도 줄지 않는 것은 무엇일까요?",
      en: "Asking about one stair fewer first, as in the scene, we count the ways up 40 stairs. What do notes not reduce?",
    },
    choices: [
      { ko: "모두 몇 번 묻는지", en: "How many questions are asked in all" },
      { ko: "걸리는 시간", en: "How long it takes" },
      {
        ko: "기다리는 물음이 가장 높이 쌓인 때의 높이",
        en: "How high the waiting questions pile up at most",
      },
      { ko: "덧셈을 하는 횟수", en: "How many additions are made" },
    ],
    answer: 2,
    explanation: {
      ko: "한 칸씩 줄여 가며 바로 아는 답에 닿을 때까지 한 번은 끝까지 내려가야 한다. 적어 두든 아니든 가장 높을 때 39개가 쌓인다.",
      en: "Going one stair fewer each time, we still have to get down to an answer we know. With or without notes, the pile is 39 high at its highest.",
    },
  },
];
