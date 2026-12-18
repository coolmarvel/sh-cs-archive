// "잃은 조각 다시 보내기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RETRANSMISSION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 보내는 쪽이 같은 번호의 중복 ACK 를 2개 받았다. 다음에 일어나는 일은?",
      en: "A TCP sender has received 2 duplicate ACKs with the same number. What happens next?",
    },
    choices: [
      { ko: "바로 빠른 재전송을 한다", en: "It fast-retransmits right away" },
      { ko: "연결을 끊는다", en: "It closes the connection" },
      {
        ko: "중복 ACK 가 하나 더 오거나 타이머가 끝나야 다시 보낸다",
        en: "It resends only after one more duplicate ACK or when the timer expires",
      },
      {
        ko: "남은 데이터를 모두 처음부터 다시 보낸다",
        en: "It resends all remaining data from the start",
      },
    ],
    answer: 2,
    explanation: {
      ko: "빠른 재전송은 중복 ACK 셋에서 일어난다. 둘뿐이면 타이머를 기다린다. 애니메이션의 첫째 이야기가 이 경우다.",
      en: "Fast retransmit needs three duplicate ACKs. With only two, the sender waits for the timer. That is the first story in the animation.",
    },
  },
  {
    prompt: {
      ko: "재전송 타이머가 끝났다. 보낸 쪽이 하는 일은?",
      en: "The retransmission timer has expired. What does the sender do?",
    },
    choices: [
      {
        ko: "가장 이른 미확인 조각을 다시 보내고 RTO 를 두 배로 늘린다",
        en: "Resends the earliest unconfirmed piece and doubles the RTO",
      },
      {
        ko: "마지막 조각을 다시 보내고 RTO 를 반으로 줄인다",
        en: "Resends the last piece and halves the RTO",
      },
      {
        ko: "확인받지 못한 조각을 모두 다시 보내고 RTO 는 그대로 둔다",
        en: "Resends every unconfirmed piece and keeps the RTO",
      },
      {
        ko: "받는 쪽에게 무엇이 빠졌는지 물어본다",
        en: "Asks the receiver what is missing",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 6298 의 5.4와 5.5다. 재전송 큐의 맨 앞 하나만 다시 보내고, 또 잃을 때를 생각해 더 오래 기다리도록 두 배로 늘린다.",
      en: "Rules 5.4 and 5.5 of RFC 6298. Only the front of the retransmission queue is sent again, and the timer is doubled to wait longer in case it is lost once more.",
    },
  },
  {
    prompt: {
      ko: "보낸 조각 다섯 가운데 마지막 5번이 사라졌다. 무엇이 이 손실을 알려 주나?",
      en: "Of five pieces sent, the last one, number 5, is lost. What reveals the loss?",
    },
    choices: [
      { ko: "중복 ACK 셋", en: "Three duplicate ACKs" },
      { ko: "받는 쪽의 오류 메시지", en: "An error message from the receiver" },
      { ko: "체크섬", en: "The checksum" },
      { ko: "재전송 타이머", en: "The retransmission timer" },
    ],
    answer: 3,
    explanation: {
      ko: "뒤따라 도착하는 조각이 없으니 중복 ACK 가 생기지 않는다. 확인이 오지 않은 채 시간이 다 되는 것으로만 알 수 있다.",
      en: "Nothing arrives after it, so there are no duplicate ACKs. Only the time running out without an acknowledgment reveals it.",
    },
  },
  {
    prompt: {
      ko: "중복 ACK 하나만 보고 다시 보내지 않는 까닭은?",
      en: "Why does the sender not resend after a single duplicate ACK?",
    },
    choices: [
      { ko: "중복 ACK 에는 번호가 없어서", en: "A duplicate ACK carries no number" },
      {
        ko: "조각의 순서가 바뀌기만 해도 중복 ACK 가 생겨서",
        en: "Pieces that merely change order cause duplicate ACKs too",
      },
      { ko: "사본을 이미 지워서", en: "The copy has already been deleted" },
      { ko: "받는 쪽이 셋씩 모아 보내서", en: "The receiver sends them in groups of three" },
    ],
    answer: 1,
    explanation: {
      ko: "하나는 늦게 오고 있을 뿐일 수 있다. 뒤의 조각 셋이 올 때까지도 안 왔다면 잃은 것으로 본다.",
      en: "The piece may just be late. If it is still missing after three later pieces have come, it is taken to be lost.",
    },
  },
];
