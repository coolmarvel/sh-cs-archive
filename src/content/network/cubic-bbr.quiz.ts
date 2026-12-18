// "CUBIC 과 BBR" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CUBIC_BBR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Reno 로 보내다 창 600 에서 조각을 잃었다. 왕복이 100 ms 라면 600 으로 돌아가는 데 얼마나 걸릴까?",
      en: "Reno loses a segment at a window of 600. With a 100 ms round trip, how long does it take to get back to 600?",
    },
    choices: [
      { ko: "3초", en: "3 s" },
      { ko: "6초", en: "6 s" },
      { ko: "30초", en: "30 s" },
      { ko: "60초", en: "60 s" },
    ],
    answer: 2,
    explanation: {
      ko: "절반인 300 에서 왕복마다 1 씩 300 을 채운다. 왕복 300번에 0.1초를 곱하면 30초다.",
      en: "It starts at half, 300, and adds 1 per round trip. 300 round trips of 0.1 s make 30 s.",
    },
  },
  {
    prompt: {
      ko: "CUBIC 의 곡선이 지난번 창 가까이에서 거의 평평해지는 까닭은?",
      en: "Why does CUBIC's curve get almost flat near the last window?",
    },
    choices: [
      {
        ko: "지난번에 넘친 자리라 조심히 살피려고",
        en: "It overflowed there last time, so it looks around with care",
      },
      { ko: "받는 창이 거기까지라서", en: "The receive window ends there" },
      { ko: "타이머가 다시 시작되어서", en: "The timer starts again" },
      { ko: "BBR 로 바뀌어서", en: "It switches over to BBR" },
    ],
    answer: 0,
    explanation: {
      ko: "그 근처에서 넘칠 가능성이 크다. 천천히 지나가 보고, 괜찮으면 길이 넓어졌다고 보아 다시 빨라진다.",
      en: "An overflow is most likely around there. It passes slowly, and if all is well it assumes a wider road and speeds up again.",
    },
  },
  {
    prompt: {
      ko: "가장 높은 전달 속도가 초당 1000 조각, 가장 짧은 왕복이 50 ms 로 재졌다. 줄을 세우지 않고 길을 꽉 채우는 양은?",
      en: "The highest delivery rate is measured as 1000 segments per second, the shortest round trip as 50 ms. How much fills the road without forming a queue?",
    },
    choices: [
      { ko: "20개", en: "20" },
      { ko: "50개", en: "50" },
      { ko: "100개", en: "100" },
      { ko: "1000개", en: "1000" },
    ],
    answer: 1,
    explanation: {
      ko: "속도와 왕복의 곱, 1000 × 0.05 = 50 이다. 더 보내도 빨라지지 않고 줄만 길어진다.",
      en: "Rate times round trip: 1000 × 0.05 = 50. Sending more is no faster and only makes a queue.",
    },
  },
  {
    prompt: {
      ko: "노트북에서 먼 서버의 큰 파일을 내려받는다. 속도를 좌우하는 혼잡 제어는 어느 쪽의 것일까?",
      en: "A laptop downloads a large file from a distant server. Whose congestion control decides the speed?",
    },
    choices: [
      { ko: "노트북", en: "The laptop's" },
      { ko: "길에 있는 라우터", en: "The one in the routers on the way" },
      { ko: "둘 중 창이 큰 쪽", en: "Whichever side has the larger window" },
      { ko: "서버", en: "The server's" },
    ],
    answer: 3,
    explanation: {
      ko: "혼잡 제어는 자료를 보내는 쪽이 한다. 내려받을 때 보내는 쪽은 서버다. 노트북의 설정은 올릴 때 쓰인다.",
      en: "Congestion control runs at the sender, which is the server during a download. The laptop's setting matters when it uploads.",
    },
  },
];
