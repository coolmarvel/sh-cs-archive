// "짧은 길보다 먼저 보는 것" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ROUTING_POLICY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "같은 목적지로 가는 길이 둘이다. 고객 쪽은 번호 4개에 로컬 우선값 300, 상위 쪽은 번호 2개에 100 이다. BGP 가 고르는 것은?",
      en: "Two ways lead to the same destination. The customer's has 4 numbers and local preference 300, the provider's 2 numbers and 100. Which does BGP choose?",
    },
    choices: [
      { ko: "번호가 적은 상위 쪽", en: "The provider's, as it has fewer numbers" },
      { ko: "먼저 배운 쪽", en: "Whichever was learned first" },
      { ko: "둘을 번갈아 쓴다", en: "It alternates between the two" },
      { ko: "값이 큰 고객 쪽", en: "The customer's, as its value is larger" },
    ],
    answer: 3,
    explanation: {
      ko: "로컬 우선값을 먼저 보고, 이 값이 같을 때에야 번호 수를 셉니다. 여기서는 300 이 100 을 이기므로 번호는 세지도 않습니다.",
      en: "Local preference is looked at first, and numbers are counted only if it is equal. Here 300 beats 100, so the count never comes up.",
    },
  },
  {
    prompt: {
      ko: "피어에게서 배운 길이 있다. 이 레슨의 규칙대로라면 누구에게 알리나?",
      en: "I learned a way from a peer. By the rules in this lesson, whom do I tell?",
    },
    choices: [
      { ko: "고객에게만", en: "Customers only" },
      { ko: "고객과 상위 사업자에게", en: "Customers and providers" },
      { ko: "다른 피어에게만", en: "Other peers only" },
      { ko: "모두에게", en: "Everyone" },
    ],
    answer: 0,
    explanation: {
      ko: "상위나 다른 피어에게 알리면 그쪽 패킷까지 돈도 받지 못하고 날라 주게 됩니다. 고객은 닿게 해 달라고 돈을 내므로 알립니다.",
      en: "Telling a provider or another peer would mean carrying their packets for nothing. Customers pay to be reached and to reach others, so they are told.",
    },
  },
  {
    prompt: {
      ko: "작은 네트워크가 상위 사업자에게서 배운 길을 실수로 피어에게도 알렸다. 피어가 이 길을 골랐다면 무슨 일이 생기나?",
      en: "A small network mistakenly tells its peer about a way learned from its provider. If the peer chooses that way, what happens?",
    },
    choices: [
      {
        ko: "상위 사업자의 표에서 그 길이 지워진다",
        en: "The way disappears from the provider's table",
      },
      {
        ko: "작은 네트워크의 고객이 인터넷에 닿지 못하게 된다",
        en: "Customers of the small network are cut off from the internet",
      },
      {
        ko: "피어의 패킷이 작은 네트워크를 지나 상위 사업자로 간다",
        en: "The peer's packets go through the small network to the provider",
      },
      {
        ko: "피어의 패킷이 두 네트워크 사이를 맴돈다",
        en: "The peer's packets circle between the two networks",
      },
    ],
    answer: 2,
    explanation: {
      ko: "작은 네트워크가 남의 통로가 됩니다. 받는 돈은 없는데 상위에 낼 돈은 늘고, 선이 감당하지 못하면 패킷이 버려집니다.",
      en: "The small network becomes a passage for others. It earns nothing, pays its provider more, and drops packets if its links cannot cope.",
    },
  },
  {
    prompt: {
      ko: "내 네트워크에서 이웃 하나의 로컬 우선값을 크게 올렸다. 이 값이 정하는 것은?",
      en: "In my network, I raise the local preference of one neighbor. What does this value decide?",
    },
    choices: [
      {
        ko: "상대의 답이 나에게 들어오는 길",
        en: "The way by which answers come in to me",
      },
      {
        ko: "내 네트워크에서 패킷이 나가는 길",
        en: "The way by which packets leave my network",
      },
      {
        ko: "이웃의 라우터가 고르는 길",
        en: "The way that the neighbor's routers choose",
      },
      {
        ko: "길에 적힌 번호의 수",
        en: "How many numbers the path has",
      },
    ],
    answer: 1,
    explanation: {
      ko: "이 값은 이웃에게 보내지 않으므로 내 안에서만 쓰입니다. 돌아오는 길은 상대가 제 값으로 고릅니다.",
      en: "The value is not sent to neighbors, so it works only on the inside. The way back is chosen by the other side, by its own values.",
    },
  },
];
