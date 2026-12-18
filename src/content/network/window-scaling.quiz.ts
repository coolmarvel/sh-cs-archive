// "64 KiB 를 넘는 창" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOW_SCALING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "SYN 에서 배율 7 을 알린 쪽이 나중에 창 값 1000 을 보냈다. 실제 창은?",
      en: "A side that announced scale 7 in its SYN later sends a window value of 1000. How large is the window really?",
    },
    choices: [
      { ko: "1,000 바이트", en: "1,000 bytes" },
      { ko: "7,000 바이트", en: "7,000 bytes" },
      { ko: "128,000 바이트", en: "128,000 bytes" },
      { ko: "65,535 바이트", en: "65,535 bytes" },
    ],
    answer: 2,
    explanation: {
      ko: "배율은 곱하는 수가 아니라 왼쪽으로 미는 칸 수다. 7칸이면 2를 일곱 번 곱한 128배이니 1000 × 128 이다.",
      en: "The scale is not a factor but a number of places to shift left. 7 places mean 128 times as much, so 1000 × 128.",
    },
  },
  {
    prompt: {
      ko: "왕복 200 ms 인 길에서 창이 65535 바이트를 넘지 못한다. 회선이 10 Gbit/s 라면 속도는 얼마쯤일까?",
      en: "On a road with a 200 ms round trip the window cannot exceed 65535 bytes. With a 10 Gbit/s line, roughly how fast does it get?",
    },
    choices: [
      { ko: "10 Gbit/s", en: "10 Gbit/s" },
      { ko: "2.6 Mbit/s", en: "2.6 Mbit/s" },
      { ko: "65 Mbit/s", en: "65 Mbit/s" },
      { ko: "500 Mbit/s", en: "500 Mbit/s" },
    ],
    answer: 1,
    explanation: {
      ko: "한 왕복에 창 하나, 곧 0.2초에 65535 바이트다. 초당 약 328 KB, 비트로 2.6 Mbit 이다. 회선을 더 빠르게 바꿔도 그대로다.",
      en: "One window per round trip means 65535 bytes every 0.2 s, about 328 KB or 2.6 Mbit per second. A faster line would not change that.",
    },
  },
  {
    prompt: {
      ko: "이미 연결된 소켓의 받는 버퍼를 크게 늘렸는데 배율이 0 이라 빨라지지 않는다. 배율을 바꾸려면?",
      en: "The receive buffer of a connected socket was raised, but the scale is 0 and nothing gets faster. How can the scale be changed?",
    },
    choices: [
      { ko: "다음 ACK 에 새 배율을 적어 보낸다", en: "Write a new scale into the next ACK" },
      { ko: "보내는 쪽이 배율을 고쳐 준다", en: "The sender corrects the scale" },
      { ko: "잠시 쉬면 자동으로 다시 정해진다", en: "It is set again automatically after a pause" },
      {
        ko: "버퍼를 먼저 키워 놓고 연결을 새로 맺는다",
        en: "Raise the buffer first, then open a new connection",
      },
    ],
    answer: 3,
    explanation: {
      ko: "배율은 SYN 에만 실리고 연결이 열릴 때 고정된다. SYN 이 아닌 조각에 적힌 배율은 무시된다.",
      en: "The scale travels only in SYNs and is fixed when the connection opens. In any other segment the option is ignored.",
    },
  },
];
