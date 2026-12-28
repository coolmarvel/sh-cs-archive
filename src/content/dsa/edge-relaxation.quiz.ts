// "완화: 더 싼 경로를 찾으면 고쳐 적는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-003)
import type { QuizQuestion } from "@/lib/quiz";

export const EDGE_RELAXATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "떠나는 곳에 적힌 값, 길의 값, 가는 곳에 적힌 값을 차례로 적었습니다. 이 길을 보고 고쳐 적게 되는 것은 무엇일까요?",
      en: "Each choice lists the number where a road leaves, the cost of the road, and the number where it arrives. Which one leads to a fix?",
    },
    choices: [
      { ko: "3, 6, 8", en: "3, 6, 8" },
      { ko: "3, 5, 8", en: "3, 5, 8" },
      { ko: "3, 4, 8", en: "3, 4, 8" },
      { ko: "8, 4, 3", en: "8, 4, 3" },
    ],
    answer: 2,
    explanation: {
      ko: "3 + 4 = 7 은 8 보다 작다. 나머지는 9, 8, 12 라서 더 작아지지 않는다.",
      en: "3 + 4 = 7 is less than 8. The others make 9, 8 and 12, which bring nothing down.",
    },
  },
  {
    prompt: {
      ko: "B 에 적힌 4 를 써서 D 에 4 + 5 = 9 를 적었습니다. 그 뒤에 B 가 3 으로 줄었습니다. D 의 값은 어떻게 될까요?",
      en: "Using the 4 at B, we wrote 4 + 5 = 9 at D. Later, B goes down to 3. What about the number at D?",
    },
    choices: [
      {
        ko: "B 에서 D 로 가는 길을 다시 봐야 8 로 준다",
        en: "We must look at the road from B to D again to bring it down to 8",
      },
      { ko: "B 를 고칠 때 저절로 8 이 된다", en: "It turns into 8 by itself when B is fixed" },
      { ko: "한 번 적은 값이니 9 가 맞다", en: "It has been written once, so 9 is right" },
      { ko: "지우고 모른다고 적어야 한다", en: "We must erase it and call it unknown" },
    ],
    answer: 0,
    explanation: {
      ko: "적힌 값은 길을 볼 때만 바뀐다. 셈에 쓴 값이 나중에 줄면 그 길을 다시 봐야 한다.",
      en: "Numbers change only when we look at a road. If one we used goes down later, that road needs another look.",
    },
  },
  {
    prompt: {
      ko: "길의 값은 모두 0 이상입니다. 출발점에서 시작해 고쳐 적기를 되풀이했더니, 이제 어느 길을 봐도 줄어드는 값이 없습니다. 맞는 말은 무엇일까요?",
      en: "No road costs less than 0. Starting from one place, we kept fixing numbers until no road brings any of them down. What is true?",
    },
    choices: [
      { ko: "모든 길을 한 바퀴 더 봐야 답이 나온다", en: "We need one more round over all roads" },
      {
        ko: "출발점과 바로 이어진 곳의 값만 맞다",
        en: "Only the places next to the start are right",
      },
      {
        ko: "길을 본 차례에 따라 틀린 값이 있을 수 있다",
        en: "Some may be wrong, depending on the order of the looks",
      },
      { ko: "적힌 값이 모두 가장 작은 값이다", en: "All numbers are the lowest there are" },
    ],
    answer: 3,
    explanation: {
      ko: "더 줄지 않으면 가장 싼 경로를 따라 한 곳씩 모두 참값이다. 길을 본 차례와는 상관이 없다.",
      en: "If nothing goes down, every place along a cheapest path is right, one after the other. The order of the looks does not matter.",
    },
  },
  {
    prompt: {
      ko: "값을 고칠 때 바로 앞의 곳도 함께 적는 까닭은 무엇일까요?",
      en: "Why do we also write down the place before whenever we fix a number?",
    },
    choices: [
      { ko: "적힌 값이 맞는지 검산하려고", en: "To double-check the number" },
      { ko: "어디를 지나야 하는지 되짚으려고", en: "To trace which way to go" },
      { ko: "같은 길을 두 번 보지 않으려고", en: "To avoid looking at a road twice" },
      { ko: "값이 0 보다 작아지지 않게 하려고", en: "To keep the number from going below 0" },
    ],
    answer: 1,
    explanation: {
      ko: "값은 얼마가 드는지만 알려 준다. 도착에서 바로 앞의 곳을 거꾸로 따라가면 경로가 나온다.",
      en: "The number only tells how much it costs. Following the places before, back from the end, gives the path.",
    },
  },
];
