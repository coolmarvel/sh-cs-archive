// "다음 손님은 누구에게" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NEXT_SERVER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버 셋에 손님을 차례대로 준다. 셋째 손님마다 오래 걸리는 일을 들고 온다. 무슨 일이 생기나?",
      en: "Three servers get customers in turn, and every third customer brings a long job. What happens?",
    },
    choices: [
      {
        ko: "긴 일이 오면 장비가 다른 서버로 옮겨 준다",
        en: "The balancer moves long jobs to another server when they come.",
      },
      {
        ko: "긴 일이 모두 한 서버로 가서 그 앞에만 줄이 선다",
        en: "All the long jobs go to one server, and only that one gets a line.",
      },
      {
        ko: "손님 수가 같으니 셋이 똑같이 바쁘다",
        en: "All three are equally busy, since they get the same number of customers.",
      },
      {
        ko: "긴 일을 든 손님은 거절당한다",
        en: "Customers with long jobs are turned away.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "차례대로 주기는 일의 길이를 보지 않습니다. 받은 손님의 수는 같아도 긴 일이 한 서버에만 쌓일 수 있습니다.",
      en: "Taking turns ignores how long a job is. The number of customers is the same, yet long jobs can pile up on a single server.",
    },
  },
  {
    prompt: {
      ko: "장비가 연결이 적은 쪽에 새 연결을 준다. 장비는 무엇을 보고 고르나?",
      en: "A balancer gives a new connection to the server with the fewest. What does it look at?",
    },
    choices: [
      {
        ko: "새 손님이 들고 온 일의 길이",
        en: "How long the new customer's job will take",
      },
      {
        ko: "서버마다 지금까지 맡은 손님의 수",
        en: "How many customers each server has had so far",
      },
      {
        ko: "서버마다 맡고 있는 일의 남은 시간",
        en: "How much time the jobs on each server still need",
      },
      {
        ko: "서버마다 아직 끝나지 않은 연결의 수",
        en: "How many connections on each server have not finished yet",
      },
    ],
    answer: 3,
    explanation: {
      ko: "일의 길이나 남은 시간은 장비가 알 수 없습니다. 긴 일을 맡은 서버는 연결이 늦게 줄어드니, 열린 연결의 수만 세어도 바쁜 서버를 피하게 됩니다.",
      en: "It cannot know how long a job is or how much is left. But a server with long jobs sheds connections slowly, so counting open ones is enough to avoid it.",
    },
  },
  {
    prompt: {
      ko: "서버 셋이 연결을 열 개씩 들고 있다. 빈 서버를 하나 넣고, 연결이 적은 쪽에 준다. 이어서 오는 새 연결 다섯은 어디로 가나? (그동안 끝나는 연결은 없다)",
      en: "Three servers hold ten connections each. An empty one is added, and the server with the fewest gets each new connection. Where do the next five go? (No connection finishes meanwhile.)",
    },
    choices: [
      {
        ko: "다섯 모두 새 서버",
        en: "All five to the new server",
      },
      {
        ko: "네 서버에 하나씩, 다섯째는 첫 서버",
        en: "One to each of the four, and the fifth to the first server",
      },
      {
        ko: "다섯 모두 원래 있던 세 서버",
        en: "All five to the three servers that were already there",
      },
      {
        ko: "둘은 새 서버, 셋은 원래 있던 서버",
        en: "Two to the new server and three to the old ones",
      },
    ],
    answer: 0,
    explanation: {
      ko: "새 서버는 다섯을 받아도 열보다 적어서 줄곧 가장 한가해 보입니다. 갓 켠 서버에 한꺼번에 몰리는 까닭입니다.",
      en: "Even after five, the new server holds fewer than ten, so it keeps looking the least busy. That is why a freshly started server gets swamped.",
    },
  },
  {
    prompt: {
      ko: "새로 넣은 서버의 몫을 10초에 걸쳐 조금씩 늘리면 무엇이 좋아지나?",
      en: "What improves when the share of a newly added server grows over 10 seconds?",
    },
    choices: [
      {
        ko: "새 서버가 결국 맡는 연결이 훨씬 적어진다",
        en: "The new server ends up with far fewer connections.",
      },
      {
        ko: "이미 열린 연결이 새 서버로 옮겨 온다",
        en: "Connections that are already open move over to it.",
      },
      {
        ko: "갓 켜져 아직 느린 동안 받는 일이 줄어든다",
        en: "It gets less work while it has just started and is still slow.",
      },
      {
        ko: "장비가 일의 길이를 미리 알게 된다",
        en: "The balancer learns the length of each job in advance.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "실험에서 새 서버가 받은 연결은 천천히 늘릴 때나 아닐 때나 스물 가운데 열둘로 같았습니다. 달라지는 것은 받는 빠르기입니다.",
      en: "In the experiment the new server got twelve of twenty either way. What changes is how fast they come.",
    },
  },
];
