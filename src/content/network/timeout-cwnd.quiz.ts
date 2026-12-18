// "시간 초과와 혼잡 창" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TIMEOUT_CWND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "조각 20 개가 길에 있을 때 재전송 타이머가 처음으로 끝났다. ssthresh 와 혼잡 창은?",
      en: "The retransmission timer runs out for the first time while 20 segments are out. What are ssthresh and the congestion window?",
    },
    choices: [
      { ko: "ssthresh 10, 창 10", en: "ssthresh 10, window 10" },
      { ko: "ssthresh 10, 창 1", en: "ssthresh 10, window 1" },
      { ko: "ssthresh 1, 창 10", en: "ssthresh 1, window 10" },
      { ko: "ssthresh 20, 창 1", en: "ssthresh 20, window 1" },
    ],
    answer: 1,
    explanation: {
      ko: "ssthresh 는 중복 ACK 때와 같이 절반이다. 창은 1 로 내려가 느린 시작을 다시 한다.",
      en: "ssthresh is half, just as with duplicate ACKs. The window drops to 1, and slow start begins again.",
    },
  },
  {
    prompt: {
      ko: "왕복이 5 ms 로 안정된 리눅스 연결에서 조각을 잃고 중복 ACK 도 없다. TLP 를 빼고 생각하면 RTO 는 얼마쯤일까?",
      en: "On a Linux connection with a steady 5 ms round trip a segment is lost, and there are no duplicate ACKs. Leaving TLP aside, how long is the RTO, roughly?",
    },
    choices: [
      { ko: "10 ms", en: "10 ms" },
      { ko: "20 ms", en: "20 ms" },
      { ko: "1초", en: "1 s" },
      { ko: "205 ms", en: "205 ms" },
    ],
    answer: 3,
    explanation: {
      ko: "리눅스는 여유를 적어도 200 ms 로 둔다. 5 + 200 이다. 1초는 RFC 6298 이 권하는 바닥값이다.",
      en: "Linux keeps the margin at 200 ms or more: 5 + 200. One second is the minimum that RFC 6298 recommends.",
    },
  },
  {
    prompt: {
      ko: "RTO 300 ms 에서 시작해 같은 조각이 세 번 내리 시간을 넘겼다. 세 번째로 넘긴 때는 처음 보낸 때로부터 얼마 뒤일까?",
      en: "Starting from an RTO of 300 ms, the same segment times out three times in a row. How long after the first send does the third timeout come?",
    },
    choices: [
      { ko: "2100 ms", en: "2100 ms" },
      { ko: "900 ms", en: "900 ms" },
      { ko: "1200 ms", en: "1200 ms" },
      { ko: "2400 ms", en: "2400 ms" },
    ],
    answer: 0,
    explanation: {
      ko: "기다림은 300, 600, 1200 으로 두 배씩 늘고, 모두 더하면 2100 ms 다.",
      en: "The waits double, 300, 600 and 1200 ms, and add up to 2100 ms.",
    },
  },
  {
    prompt: {
      ko: "다시 보낸 조각의 ACK 로 왕복 시간을 재지 않는 까닭은?",
      en: "Why is the ACK of a resent segment not used to measure the round trip?",
    },
    choices: [
      { ko: "다시 보낸 조각은 더 빨리 가기 때문이다", en: "Because resent segments travel faster" },
      { ko: "ACK 에는 번호가 없기 때문이다", en: "Because an ACK has no number" },
      {
        ko: "어느 때 보낸 것의 답인지 알 수 없기 때문이다",
        en: "Because nobody can tell which copy it answers",
      },
      {
        ko: "창이 1 이라 잴 것이 없기 때문이다",
        en: "Because with a window of 1 there is nothing to measure",
      },
    ],
    answer: 2,
    explanation: {
      ko: "첫 것이 늦게 도착한 것일 수도, 다시 보낸 것이 도착한 것일 수도 있다. 잘못 재면 RTO 가 엉뚱해진다. 타임스탬프 옵션이 있으면 구별된다.",
      en: "The first copy may have arrived late, or the second one on time. A wrong sample would spoil the RTO. The timestamp option tells them apart.",
    },
  },
];
