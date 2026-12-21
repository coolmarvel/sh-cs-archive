// "네이글과 지연 ACK" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAGLE_DELAYED_ACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "확인받지 못한 작은 조각이 하나 있는데 앱이 50바이트를 더 썼다. 네이글이 켜진 TCP 는 어떻게 할까?",
      en: "One small segment is unacknowledged and the app writes 50 more bytes. What does a TCP with Nagle on do?",
    },
    choices: [
      { ko: "ACK 가 올 때까지 모아 둔다", en: "It holds them until the ACK arrives" },
      { ko: "바로 보낸다", en: "It sends them at once" },
      { ko: "200 ms 를 재고 보낸다", en: "It waits 200 ms and sends them" },
      { ko: "write() 가 오류로 실패한다", en: "write() fails with an error" },
    ],
    answer: 0,
    explanation: {
      ko: "네이글에는 타이머가 없다. ACK 가 오거나 조각을 꽉 채울 만큼 모이면 보낸다. write() 자체는 멈추지 않고 돌아온다.",
      en: "Nagle has no timer. The data goes when the ACK arrives or when a full segment has been collected. The write() call itself returns as usual.",
    },
  },
  {
    prompt: {
      ko: "왕복 100 ms 인 길에서 작은 헤더와 본문을 따로 쓰고 응답을 기다린다. 지연 ACK 가 40 ms 라면 얼마나 걸릴까?",
      en: "On a 100 ms round trip an app writes a small header and a body separately and waits for the reply. With a delayed ACK of 40 ms, how long does it take?",
    },
    choices: [
      { ko: "100 ms", en: "100 ms" },
      { ko: "140 ms", en: "140 ms" },
      { ko: "240 ms", en: "240 ms" },
      { ko: "300 ms", en: "300 ms" },
    ],
    answer: 2,
    explanation: {
      ko: "헤더가 가는 50, ACK 를 미루는 40, ACK 가 오는 50, 본문이 가는 50, 응답이 오는 50 을 더하면 240 ms 다.",
      en: "50 for the header, 40 for the delayed ACK, 50 for the ACK to come back, 50 for the body and 50 for the reply make 240 ms.",
    },
  },
  {
    prompt: {
      ko: "요청 하나를 작은 write() 여러 번으로 나눠 쓰는 프로그램이 느리다. 먼저 해 볼 일은?",
      en: "A program writes each request in many small write() calls and is slow. What should you try first?",
    },
    choices: [
      { ko: "받는 버퍼를 키운다", en: "Enlarge the receive buffer" },
      {
        ko: "요청을 앱의 버퍼에 모아 write() 한 번으로 보낸다",
        en: "Collect the request in the app's buffer and send it with one write()",
      },
      { ko: "상대 서버에서 ACK 를 끈다", en: "Switch off ACKs on the other server" },
      {
        ko: "write() 사이에 sleep 으로 잠깐 쉰다",
        en: "Put a short sleep between the write() calls",
      },
    ],
    answer: 1,
    explanation: {
      ko: "한 번에 쓰면 기다릴 둘째 조각이 없고 패킷 수도 준다. TCP_NODELAY 만 켜면 지연은 없어지지만 작은 패킷이 그대로 여럿 나간다.",
      en: "Written at once, there is no second piece to hold, and fewer packets leave. TCP_NODELAY alone removes the delay but still sends many small packets.",
    },
  },
];
