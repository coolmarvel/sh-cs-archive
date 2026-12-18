// "받는 창과 혼잡 창" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_WINDOWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "받는 창은 8, 혼잡 창은 4 이고 확인받지 못한 조각이 3 개 나가 있다. 지금 더 보낼 수 있는 조각은?",
      en: "The receive window is 8, the congestion window is 4, and 3 segments are out without an ACK. How many more may go now?",
    },
    choices: [
      { ko: "5개", en: "5" },
      { ko: "1개", en: "1" },
      { ko: "4개", en: "4" },
      { ko: "0개", en: "0" },
    ],
    answer: 1,
    explanation: {
      ko: "작은 쪽인 4 가 한도이고 이미 3 이 나가 있으니 1 개가 남는다. 창은 새로 보낼 양이 아니라 확인 없이 나가 있어도 되는 양이다.",
      en: "The smaller one, 4, is the limit, and 3 are already out, so 1 is left. A window is not how much to send anew but how much may be out without an ACK.",
    },
  },
  {
    prompt: {
      ko: "받는 서버의 버퍼는 텅 비어 있는데 가운데 라우터가 패킷을 버리고 있다. 이때 받는 창은?",
      en: "The receiving server's buffer is empty, but a router on the way is dropping packets. What does the receive window do?",
    },
    choices: [
      { ko: "버려진 만큼 줄어든다", en: "It shrinks by the number of dropped packets" },
      { ko: "0 이 되어 보내기를 멈춘다", en: "It becomes 0 and stops the sender" },
      { ko: "라우터가 새 값을 적어 넣는다", en: "The router writes a new value into it" },
      {
        ko: "큰 값 그대로다. 받는 쪽은 길의 사정을 모른다",
        en: "It stays large, since the receiver does not know about the road",
      },
    ],
    answer: 3,
    explanation: {
      ko: "받는 창은 받는 버퍼의 빈자리만 말한다. 길이 붐빌 때 속도를 줄이는 일은 보내는 쪽이 정하는 혼잡 창이 맡는다.",
      en: "The receive window speaks only of free space in the receive buffer. Slowing down for a crowded road is the job of the congestion window, which the sender sets.",
    },
  },
  {
    prompt: {
      ko: "혼잡 창의 값은 어디에서 볼 수 있을까?",
      en: "Where can you see the value of the congestion window?",
    },
    choices: [
      {
        ko: "보내는 쪽 운영체제 안에만 있다",
        en: "Only inside the sender's operating system",
      },
      { ko: "모든 TCP 헤더의 Window 칸", en: "In the Window field of every TCP header" },
      { ko: "받는 쪽이 보내는 ACK", en: "In the ACKs from the receiver" },
      { ko: "길 위 라우터의 라우팅 표", en: "In the routing table of a router on the way" },
    ],
    answer: 0,
    explanation: {
      ko: "혼잡 창은 보내는 쪽이 혼자 어림하는 변수라 패킷에 실리지 않는다. 패킷을 잡아 봐도 보이는 것은 받는 창뿐이고, 리눅스에서는 ss -ti 로 읽는다.",
      en: "It is a variable that the sender estimates alone, so no packet carries it. A packet capture shows only the receive window. On Linux you read the congestion window with ss -ti.",
    },
  },
];
