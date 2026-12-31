// "우선순위 큐: 급한 것부터 꺼내는 줄" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const PRIORITY_QUEUE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "기다리는 것이 3, 5, 2, 4 이고 작은 수가 앞섭니다. 둘을 꺼낸 뒤 1 이 들어왔습니다. 이어서 모두 꺼내면 나온 차례는 어떻게 될까요?",
      en: "3, 5, 2 and 4 are waiting, and smaller numbers go first. After two have been taken out, a 1 comes in. If all the rest are taken out too, in what order did they come out?",
    },
    choices: [
      { ko: "3, 5, 2, 4, 1", en: "3, 5, 2, 4, 1" },
      { ko: "1, 2, 3, 4, 5", en: "1, 2, 3, 4, 5" },
      { ko: "2, 3, 1, 4, 5", en: "2, 3, 1, 4, 5" },
      { ko: "2, 3, 4, 5, 1", en: "2, 3, 4, 5, 1" },
    ],
    answer: 2,
    explanation: {
      ko: "처음 둘은 그때 있던 것 가운데 가장 앞선 2 와 3 이다. 그다음에 온 1 은 남은 4 와 5 보다 앞선다. 나중에 올 것까지 미리 알 수는 없으니 정렬된 차례와 다를 수 있다.",
      en: "The first two are the 2 and the 3, first in rank at that time. The 1 comes in after that and goes ahead of the 4 and the 5. What comes later cannot be known in advance, so the order may differ from the sorted one.",
    },
  },
  {
    prompt: {
      ko: "기다리는 것을 늘 순위대로 정렬해 두는 방법은 무엇이 약점일까요?",
      en: "What is the weak point of always keeping the waiting items sorted by priority?",
    },
    choices: [
      {
        ko: "새로 온 것을 끼울 때 여럿을 밀어야 할 수 있다",
        en: "Fitting in a new item may mean moving many others",
      },
      { ko: "꺼낼 때마다 모두 훑어야 한다", en: "Every removal means looking through all of them" },
      {
        ko: "가장 앞선 것이 어디 있는지 알 수 없다",
        en: "You cannot tell where the first in rank is",
      },
      {
        ko: "순위가 같은 것을 함께 담을 수 없다",
        en: "Items of equal priority cannot be kept together",
      },
    ],
    answer: 0,
    explanation: {
      ko: "정렬해 두면 꺼내기는 쉽지만 넣기가 비싸다. 아무렇게나 두면 반대가 된다. 힙은 그 사이에서 둘 다 싸게 한다.",
      en: "Sorted, taking out is easy but adding is expensive. In any order, it is the other way around. A heap lies in between and keeps both cheap.",
    },
  },
  {
    prompt: {
      ko: "순위가 같은 것끼리 먼저 온 쪽이 먼저 나오게 하려면 어떻게 할까요?",
      en: "How do you make sure that, among items of equal priority, the one that came first comes out first?",
    },
    choices: [
      {
        ko: "아무것도 하지 않아도 늘 그렇게 나온다",
        en: "Do nothing, since they always come out that way",
      },
      { ko: "순위가 같은 것은 하나만 받는다", en: "Accept only one item of each priority" },
      { ko: "꺼낼 때마다 두 개씩 꺼낸다", en: "Always take out two at a time" },
      {
        ko: "넣은 차례를 함께 적어 둘째 기준으로 견준다",
        en: "Store the order of arrival and compare it second",
      },
    ],
    answer: 3,
    explanation: {
      ko: "우선순위 큐는 대개 같은 순위끼리의 차례를 약속하지 않는다. 넣을 때마다 커지는 번호를 함께 적으면 순위가 같아도 견줄 것이 있다.",
      en: "A priority queue usually promises nothing about items of equal priority. A number that goes up with every new item gives them something to be compared by.",
    },
  },
  {
    prompt: {
      ko: "급한 것이 끊이지 않고 들어올 때 걱정해야 할 일은 무엇일까요?",
      en: "What should you worry about if urgent items never stop coming?",
    },
    choices: [
      { ko: "급한 것이 나오지 못한다", en: "The urgent items cannot come out" },
      {
        ko: "급하지 않은 것이 끝내 나오지 못할 수 있다",
        en: "The less urgent items may never come out",
      },
      {
        ko: "꺼내는 차례가 온 차례로 바뀐다",
        en: "Items start to come out in the order they arrived",
      },
      { ko: "넣은 것의 순위가 저절로 바뀐다", en: "The priorities change by themselves" },
    ],
    answer: 1,
    explanation: {
      ko: "꺼낼 때마다 더 앞선 것이 있으면 뒤처진 것은 계속 기다린다. 기다린 만큼 순위를 올려 주는 에이징이 한 가지 답이다.",
      en: "As long as something ranks ahead at every removal, the others keep waiting. One answer is aging, which raises the priority of those who have waited long.",
    },
  },
];
