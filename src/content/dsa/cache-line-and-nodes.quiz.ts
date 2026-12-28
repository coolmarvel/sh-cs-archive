// "캐시 줄" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const CACHE_LINE_AND_NODES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "캐시 줄이 64바이트이고 값 하나가 8바이트입니다. 줄의 처음부터 놓인 배열에서 값 40개를 차례로 읽으려면 몇 줄을 가져와야 할까요?",
      en: "A cache line is 64 bytes and a value 8 bytes. An array begins at the start of a line. How many lines have to be fetched to read 40 values in order?",
    },
    choices: [
      { ko: "1줄", en: "1 line" },
      { ko: "8줄", en: "8 lines" },
      { ko: "5줄", en: "5 lines" },
      { ko: "40줄", en: "40 lines" },
    ],
    answer: 2,
    explanation: {
      ko: "한 줄에 여덟 개가 들어 있다. 40을 8로 나누면 다섯 줄이다.",
      en: "Eight values share a line, and 40 divided by 8 is 5.",
    },
  },
  {
    prompt: {
      ko: "16바이트 노드 40개가 모두 다른 캐시 줄에 놓여 있습니다. 캐시가 빈 채로 차례로 따라가면 몇 줄을 가져올까요?",
      en: "Forty nodes of 16 bytes all lie in different cache lines. Starting with an empty cache, how many lines are fetched to follow them?",
    },
    choices: [
      { ko: "40줄", en: "40 lines" },
      { ko: "10줄", en: "10 lines" },
      { ko: "5줄", en: "5 lines" },
      { ko: "20줄", en: "20 lines" },
    ],
    answer: 0,
    explanation: {
      ko: "한 줄에 노드 넷이 들어갈 수 있지만, 저마다 다른 줄에 있으니 노드마다 한 줄씩 가져온다.",
      en: "A line has room for four nodes. But as each lies in a line of its own, every node costs one line.",
    },
  },
  {
    prompt: {
      ko: "흩어진 노드 천 개를 훑는 시간은 차례로 놓인 노드와 거의 같은데, 백만 개에서는 크게 다릅니다. 까닭은?",
      en: "A thousand scattered nodes take about as long as a thousand laid out in order. With a million, the scattered ones take far longer than the ones in order. Why?",
    },
    choices: [
      { ko: "백만 개부터는 O(n²) 이 되어서", en: "From a million on, it becomes O(n²)" },
      { ko: "백만 개를 만들면 노드 하나가 더 커져서", en: "With a million, each node gets larger" },
      {
        ko: "천 개는 걸음 수가 백만 개보다 적어서",
        en: "A thousand nodes take fewer steps than a million",
      },
      {
        ko: "천 개는 가까운 캐시에 모두 들어가지만 백만 개는 들어가지 않아서",
        en: "A thousand fit into the nearby cache, a million do not",
      },
    ],
    answer: 3,
    explanation: {
      ko: "가까운 캐시에 다 들어 있으면 어디에 놓였든 금방 읽는다. 걸음 수는 두 목록이 똑같으니 까닭이 되지 못한다.",
      en: "Once everything is in the nearby cache, it is read quickly wherever it lies. Both lists take the same number of steps, so that is not the reason.",
    },
  },
  {
    prompt: {
      ko: "흩어진 노드를 따라갈 때 CPU 가 다음 노드를 미리 부르지 못하는 까닭은?",
      en: "Why can the CPU not fetch the next node early when it follows scattered nodes?",
    },
    choices: [
      { ko: "노드가 캐시 줄보다 커서", en: "Because a node is larger than a cache line" },
      {
        ko: "다음 노드의 주소가 지금 부르고 있는 노드 안에 있어서",
        en: "Because the address of the next node is inside the node still on its way",
      },
      {
        ko: "연결 리스트는 캐시에 담지 않아서",
        en: "Because linked lists are not kept in the cache",
      },
      { ko: "값을 더하느라 바빠서", en: "Because it is busy adding up the values" },
    ],
    answer: 1,
    explanation: {
      ko: "앞 노드가 와야 다음에 갈 곳을 안다. 배열은 다음 자리가 뻔해서 CPU 가 미리 불러 둘 수 있다.",
      en: "Only when a node has arrived is the next address known. In an array the next place is obvious, so the CPU can fetch it ahead of time.",
    },
  },
];
