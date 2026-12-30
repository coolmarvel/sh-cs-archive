// "길을 정하는 일과 넘기는 일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ROUTER_TWO_JOBS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "라우터의 전달 평면이 패킷 하나를 받았다. 어디로 보낼지 어떻게 아나?",
      en: "The forwarding plane of a router receives a packet. How does it know where to send it?",
    },
    choices: [
      { ko: "이웃 라우터에게 물어본다", en: "It asks a neighbor router" },
      { ko: "미리 내려 적어 둔 표를 본다", en: "It looks at a table written in advance" },
      {
        ko: "제어 평면에게 패킷마다 물어본다",
        en: "It asks the control plane about each packet",
      },
      { ko: "들은 길을 모두 견주어 고른다", en: "It compares every way that was heard" },
    ],
    answer: 1,
    explanation: {
      ko: "고르는 일은 위에서 미리 끝내고, 고른 줄만 아래의 표에 적어 둡니다. 그래서 아래는 패킷마다 표만 보면 됩니다.",
      en: "Choosing is done above, in advance, and only the chosen rows are written into the lower table. The lower part just reads it for each packet.",
    },
  },
  {
    prompt: {
      ko: "라우터 B 의 라우팅 프로그램이 멈췄다. 커널의 표는 그대로다. A 와 B 는 2초마다 인사하고 8초를 기다린다. 3초 뒤 A 가 B 를 거쳐 보낸 패킷은?",
      en: "The routing program on router B freezes, and the table in its kernel is intact. A and B greet every 2 seconds and wait 8. What happens to a packet that A sends through B 3 seconds later?",
    },
    choices: [
      { ko: "A 가 이미 길을 지워 떠나지 못한다", en: "It cannot leave, as A has deleted the way" },
      { ko: "B 가 받아서 버린다", en: "B receives it and drops it" },
      {
        ko: "프로그램이 다시 돌 때까지 B 에서 기다린다",
        en: "It waits in B until the program runs",
      },
      { ko: "평소처럼 넘어간다", en: "It goes through as usual" },
    ],
    answer: 3,
    explanation: {
      ko: "B 의 커널에 표가 남아 있고 A 는 아직 8초를 채우지 않았습니다. 8초가 되면 A 가 길을 지우고, 돌아갈 다른 길이 없으면 그때부터 가지 못합니다.",
      en: "The table is still in the kernel of B, and A has not waited its 8 seconds yet. Once it has, A deletes the way, and only then do packets stop, unless there is another way around.",
    },
  },
  {
    prompt: {
      ko: "경로를 추적했더니 셋째 라우터만 200ms 이고, 그 뒤의 라우터들과 목적지는 모두 20ms 안팎이다. 가장 그럴듯한 풀이는?",
      en: "A route trace shows 200 ms at the third router, while the routers after it and the destination all take about 20 ms. What is the most likely explanation?",
    },
    choices: [
      {
        ko: "셋째 라우터가 답장을 늦게 만들었을 뿐이다",
        en: "The third router was merely slow to write its reply",
      },
      {
        ko: "셋째 라우터를 지나는 패킷이 모두 180ms 씩 늦는다",
        en: "Every packet through the third router is delayed by 180 ms",
      },
      { ko: "셋째 라우터의 표가 비어 있다", en: "The table of the third router is empty" },
      { ko: "목적지가 다른 길로 옮겨 갔다", en: "The destination has moved to another way" },
    ],
    answer: 0,
    explanation: {
      ko: "뒤의 라우터에 닿은 패킷도 셋째 라우터를 지났습니다. 지나는 일이 늦었다면 뒤쪽도 모두 늦어야 합니다. 답장은 위의 프로그램이 만들어 늦을 수 있습니다.",
      en: "Packets that reached the later routers passed the third one too. Had passing been slow, everything after it would be slow. Replies are written above and may be late.",
    },
  },
  {
    prompt: {
      ko: "RIB 와 FIB 를 맞게 견준 것은?",
      en: "Which statement about the RIB and the FIB is right?",
    },
    choices: [
      {
        ko: "FIB 에는 들은 길이 모두 있고 RIB 에는 고른 길만 있다",
        en: "The FIB holds every way heard, the RIB only the chosen ones",
      },
      { ko: "둘은 같은 표의 두 이름이다", en: "They are two names for one table" },
      {
        ko: "RIB 에 들은 길을 모으고, 거기서 고른 줄로 FIB 를 만든다",
        en: "The RIB gathers the ways heard, and the FIB is made from the rows chosen there",
      },
      {
        ko: "FIB 는 이웃 라우터에게 보내 주는 표다",
        en: "The FIB is the table sent to neighbor routers",
      },
    ],
    answer: 2,
    explanation: {
      ko: "고르지 않은 길을 위에 남겨 두면, 고른 길이 끊겼을 때 바로 다음 것을 내려 적을 수 있습니다. 어디까지 남기는지는 프로토콜마다 다릅니다.",
      en: "If ways that were not chosen are kept above, the next one can be written below right away when the chosen one breaks. How many are kept depends on the protocol.",
    },
  },
];
