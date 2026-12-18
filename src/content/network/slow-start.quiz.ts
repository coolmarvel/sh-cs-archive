// "느린 시작과 혼잡 회피" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SLOW_START_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "혼잡 창 10, ssthresh 는 아직 없다. 잃은 조각 없이 왕복 세 번이 지나면 혼잡 창은?",
      en: "The congestion window is 10 and there is no ssthresh yet. What is it after three round trips without a loss?",
    },
    choices: [
      { ko: "13", en: "13" },
      { ko: "30", en: "30" },
      { ko: "40", en: "40" },
      { ko: "80", en: "80" },
    ],
    answer: 3,
    explanation: {
      ko: "느린 시작에서는 왕복마다 두 배다. 10, 20, 40, 80. 13 은 왕복마다 하나씩 느는 혼잡 회피로 셈한 값이다.",
      en: "Slow start doubles every round trip: 10, 20, 40, 80. 13 would be congestion avoidance, one per round trip.",
    },
  },
  {
    prompt: {
      ko: "혼잡 창 20, ssthresh 16 인 연결이 조각 20 개를 보내 모두 확인받았다. 다음 혼잡 창은?",
      en: "A connection with a congestion window of 20 and ssthresh 16 sends 20 segments and all are acknowledged. What is the next window?",
    },
    choices: [
      { ko: "21", en: "21" },
      { ko: "40", en: "40" },
      { ko: "16", en: "16" },
      { ko: "10", en: "10" },
    ],
    answer: 0,
    explanation: {
      ko: "창이 이미 문턱을 넘었으니 혼잡 회피다. 왕복 한 번에 조각 하나만 는다.",
      en: "The window is above the threshold, so this is congestion avoidance: one segment per round trip.",
    },
  },
  {
    prompt: {
      ko: "왕복 100 ms 인 서버에서 40 KB 응답을 새 연결로 받는다. 1460바이트 조각, 처음 창 10 이면 자료를 다 보내는 데 왕복이 몇 번 들까?",
      en: "A new connection fetches a 40 KB reply. With 1460-byte segments and a first window of 10, how many round trips does sending the data take?",
    },
    choices: [
      { ko: "1번", en: "1" },
      { ko: "2번", en: "2" },
      { ko: "4번", en: "4" },
      { ko: "28번", en: "28" },
    ],
    answer: 1,
    explanation: {
      ko: "첫 왕복에 14.6 KB, 둘째 왕복에 29.2 KB 로 모두 43.8 KB 까지 간다. 그래서 두 번이면 된다. 이미 창이 자란 연결이라면 한 번에 간다.",
      en: "14.6 KB in the first round trip and 29.2 KB in the second make 43.8 KB, so two are enough. A connection whose window has already grown does it in one.",
    },
  },
];
