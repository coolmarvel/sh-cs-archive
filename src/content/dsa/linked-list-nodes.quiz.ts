// "연결 리스트" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-010)
import type { QuizQuestion } from "@/lib/quiz";

export const LINKED_LIST_NODES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "다음 주소만 적힌 연결 리스트에서 6번 값을 읽으려고 합니다. 맨 앞 노드에서 몇 걸음을 걸을까요?",
      en: "You read node number 6 of a linked list whose nodes hold only the next address. How many steps from the first node?",
    },
    choices: [
      { ko: "0걸음", en: "0 steps" },
      { ko: "1걸음", en: "1 step" },
      { ko: "5걸음", en: "5 steps" },
      { ko: "6걸음", en: "6 steps" },
    ],
    answer: 3,
    explanation: {
      ko: "맨 앞 노드가 0번이라 한 걸음에 1번, 여섯 걸음에 6번에 닿는다.",
      en: "The first node is number 0, so one step leads to number 1 and six steps to number 6.",
    },
  },
  {
    prompt: {
      ko: "연결 리스트에서 2번 노드의 주소를 계산할 수 없는 까닭은?",
      en: "Why can the address of node 2 in a linked list not be computed?",
    },
    choices: [
      { ko: "노드의 크기가 저마다 달라서", en: "Because every node has a different size" },
      {
        ko: "노드가 놓인 자리에 규칙이 없어서",
        en: "Because there is no rule to where the nodes lie",
      },
      { ko: "번호를 1부터 세기 때문에", en: "Because counting starts at 1" },
      { ko: "주소가 노드보다 크기 때문에", en: "Because an address is larger than a node" },
    ],
    answer: 1,
    explanation: {
      ko: "크기가 같아도 붙어 있지 않으면 곱하기로 자리를 구할 수 없다. 2번의 주소는 1번 노드에만 적혀 있다.",
      en: "Even with nodes of one size, multiplication does not help if they are not side by side. The address of node 2 is written only in node 1.",
    },
  },
  {
    prompt: {
      ko: "값이 1,000개인 연결 리스트의 모든 값을 차례로 읽습니다. 가장 적게 걷는 방법은?",
      en: "You read all 1,000 values of a linked list in order. Which way takes the fewest steps?",
    },
    choices: [
      {
        ko: "노드를 쥔 채로 다음 주소를 따라간다",
        en: "Hold on to the node and follow its next address",
      },
      {
        ko: "0번부터 999번까지 번호로 하나씩 부른다",
        en: "Ask for number 0 to number 999 one by one",
      },
      {
        ko: "맨 뒤 번호부터 거꾸로 하나씩 부른다",
        en: "Ask for them one by one, starting with the last number",
      },
      { ko: "가운데 번호부터 부른다", en: "Start asking with the number in the middle" },
    ],
    answer: 0,
    explanation: {
      ko: "쥔 채로 따라가면 999걸음이다. 번호로 부르면 부를 때마다 맨 앞에서 새로 걸어 499,500걸음이 된다.",
      en: "Holding on takes 999 steps. Asking by number starts a new walk from the front each time, 499,500 steps in all.",
    },
  },
  {
    prompt: {
      ko: "맨 앞과 맨 뒤를 모두 기억하는 이중 연결 리스트에 값이 101개 있습니다. 가장 멀리 있는 값까지 몇 걸음일까요?",
      en: "A doubly linked list of 101 values remembers both of its ends. How many steps does the furthest value take?",
    },
    choices: [
      { ko: "100걸음", en: "100 steps" },
      { ko: "101걸음", en: "101 steps" },
      { ko: "50걸음", en: "50 steps" },
      { ko: "7걸음", en: "7 steps" },
    ],
    answer: 2,
    explanation: {
      ko: "가까운 끝에서 출발하니 한가운데인 50번이 가장 멀다. 어느 쪽에서 와도 50걸음이다.",
      en: "The walk starts at the nearer end, so number 50 in the middle is the furthest. It takes 50 steps from either side.",
    },
  },
];
