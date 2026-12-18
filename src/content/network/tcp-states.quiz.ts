// "TCP 상태 열한 가지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_STATES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 연결을 같은 순간에 양쪽에서 보니 한쪽은 FIN-WAIT-2, 다른 쪽은 CLOSE-WAIT 다. 맞는 해석은?",
      en: "At the same moment, one end of a connection shows FIN-WAIT-2 and the other CLOSE-WAIT. What is going on?",
    },
    choices: [
      { ko: "한쪽이 고장 났다", en: "One side is broken" },
      {
        ko: "한쪽은 닫았고, 다른 쪽 앱은 아직 닫지 않았다",
        en: "One side has closed, and the other side's app has not yet",
      },
      { ko: "둘 다 동시에 닫았다", en: "Both closed at once" },
      { ko: "아직 연결을 맺는 중이다", en: "The connection is still being set up" },
    ],
    answer: 1,
    explanation: {
      ko: "상태는 양 끝이 따로 가진다. 먼저 닫은 쪽은 상대의 FIN 을 기다리고(FIN-WAIT-2), 다른 쪽은 자기 앱의 close 를 기다린다(CLOSE-WAIT). 동시에 닫으면 CLOSING 을 거친다.",
      en: "Each end has its own state. The side that closed first waits for the peer's FIN (FIN-WAIT-2); the other waits for its app to close (CLOSE-WAIT). Closing at once goes through CLOSING.",
    },
  },
  {
    prompt: {
      ko: "상대의 FIN 이 왔다. 지금 ESTABLISHED 라면 다음 상태는?",
      en: "The peer's FIN arrives while you are in ESTABLISHED. What state comes next?",
    },
    choices: [
      { ko: "TIME-WAIT", en: "TIME-WAIT" },
      { ko: "CLOSING", en: "CLOSING" },
      { ko: "FIN-WAIT-1", en: "FIN-WAIT-1" },
      { ko: "CLOSE-WAIT", en: "CLOSE-WAIT" },
    ],
    answer: 3,
    explanation: {
      ko: "상대가 먼저 닫은 것이므로 CLOSE-WAIT 다. 내가 FIN 을 보내고 확인을 기다리던 중이라면 CLOSING, 확인까지 받은 뒤라면 TIME-WAIT 으로 간다.",
      en: "The peer closed first, so it is CLOSE-WAIT. Had you sent a FIN and were waiting for its ACK, it would be CLOSING; with the ACK already in, TIME-WAIT.",
    },
  },
  {
    prompt: {
      ko: "ss 에 SYN-SENT 가 여러 개 오래 남아 있다. 무엇을 뜻하나?",
      en: "ss shows several SYN-SENT sockets that stay for a long time. What does it mean?",
    },
    choices: [
      { ko: "접속하려는 상대가 답하지 않는다", en: "The peer being connected to does not answer" },
      { ko: "손님이 너무 많이 들어온다", en: "Too many clients are coming in" },
      { ko: "앱이 소켓을 닫지 않는다", en: "The app does not close its sockets" },
      { ko: "정상으로 닫히는 중이다", en: "Connections are closing normally" },
    ],
    answer: 0,
    explanation: {
      ko: "SYN-SENT 는 내가 연결을 청하고 답을 기다리는 상태다. 거절이라도 오면 바로 사라지므로, 오래 남는다면 답이 없는 것이다. 방화벽이나 주소를 본다.",
      en: "SYN-SENT means I asked to connect and am waiting for an answer. Even a refusal would end it at once, so staying long means no answer. Check the firewall and the address.",
    },
  },
];
