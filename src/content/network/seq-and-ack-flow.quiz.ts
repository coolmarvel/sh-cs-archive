// "seq 와 ack 따라가기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SEQ_AND_ACK_FLOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "클라이언트가 seq 1001 로 100바이트를 보냈다. 모두 받은 서버가 적는 ack 는?",
      en: "The client sends 100 bytes with seq 1001. Having received all of it, what ack does the server write?",
    },
    choices: [
      { ko: "1100", en: "1100" },
      { ko: "1002", en: "1002" },
      { ko: "1101", en: "1101" },
      { ko: "1001", en: "1001" },
    ],
    answer: 2,
    explanation: {
      ko: "받은 바이트는 1001 ~ 1100 이다. ack 는 마지막 번호가 아니라 다음에 받을 번호라서 1101 이다.",
      en: "The bytes received are 1001 to 1100. ack is not the last number but the next one expected, so it is 1101.",
    },
  },
  {
    prompt: {
      ko: "클라이언트가 데이터 없이 seq 1101 로 FIN 을 보냈다. 서버가 적는 ack 는?",
      en: "The client sends a FIN with seq 1101 and no data. What ack does the server write?",
    },
    choices: [
      { ko: "1102", en: "1102" },
      { ko: "1101", en: "1101" },
      { ko: "5302", en: "5302" },
      { ko: "5301", en: "5301" },
    ],
    answer: 0,
    explanation: {
      ko: "FIN 은 데이터가 없어도 번호 하나를 쓴다. 1101 을 받았으니 다음은 1102 다. 1101 이라고 적으면 FIN 을 못 받았다는 뜻이 된다.",
      en: "A FIN uses one number even without data. 1101 has arrived, so next is 1102. Writing 1101 would mean the FIN did not arrive.",
    },
  },
  {
    prompt: {
      ko: "ACK 만 담은 조각이 번호를 쓰지 않는 까닭은?",
      en: "Why does a segment with only an ACK use no number?",
    },
    choices: [
      { ko: "ACK 는 늘 잘 도착해서", en: "Because ACKs always arrive" },
      {
        ko: "확인에 또 확인이 필요해지면 끝이 없어서",
        en: "Because acknowledging acknowledgments would never end",
      },
      { ko: "ACK 는 앱이 보내는 것이라서", en: "Because ACKs are sent by the app" },
      { ko: "번호가 모자라서", en: "Because numbers would run out" },
    ],
    answer: 1,
    explanation: {
      ko: "번호를 쓴 것은 확인받아야 한다. 확인이 번호를 쓰면 그 확인을 또 확인해야 한다. ACK 가 사라지면 상대가 데이터를 다시 보내고, 그때 다시 확인하면 된다.",
      en: "Whatever uses a number has to be acknowledged. If ACKs used numbers, they would need ACKs too. If an ACK is lost, the peer resends its data and gets acknowledged then.",
    },
  },
  {
    prompt: {
      ko: "요청을 받은 서버가 곧바로 응답을 보냈다. 요청에 대한 확인은 어디에 있나?",
      en: "A server answers a request right away. Where is the acknowledgment of the request?",
    },
    choices: [
      { ko: "보내지 않아도 된다", en: "None is needed" },
      {
        ko: "응답보다 먼저 따로 꼭 보내야 한다",
        en: "It must always be sent separately before the response",
      },
      {
        ko: "응답을 모두 보낸 뒤 따로 보낸다",
        en: "It is sent separately after the whole response",
      },
      { ko: "응답 조각의 ack 칸에 얹혀 있다", en: "It rides in the ack field of the response" },
    ],
    answer: 3,
    explanation: {
      ko: "연결된 뒤에는 모든 조각에 ack 칸이 있다. 보낼 데이터가 있으면 확인을 거기에 적어 조각 하나를 아낀다. 응답이 늦어지면 확인만 담은 조각이 먼저 나갈 수 있다.",
      en: "Once connected, every segment has an ack field. If there is data to send, the acknowledgment goes there and saves a segment. If the response is slow, an ACK-only segment may go first.",
    },
  },
];
