// "순서 번호와 확인 응답" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SEQUENCE_AND_ACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 받는 쪽이 1, 2번 바이트를 받은 뒤 3은 빠진 채 5를 받았다. 이때 보내는 ACK 번호는?",
      en: "A TCP receiver got bytes 1 and 2, then byte 5 while byte 3 is missing. Which ACK number does it send?",
    },
    choices: [
      { ko: "6", en: "6" },
      { ko: "5", en: "5" },
      { ko: "4", en: "4" },
      { ko: "3", en: "3" },
    ],
    answer: 3,
    explanation: {
      ko: "ACK 는 다음에 받기를 기다리는 번호이고 누적이다. 3이 빠져 있으면 5를 받아도 3에 멈춘다. 5는 버리지 않고 보관한다.",
      en: "The ACK is the next number expected, and it is cumulative. With 3 missing it stays at 3 even after 5 arrives. Byte 5 is kept, not thrown away.",
    },
  },
  {
    prompt: {
      ko: "바이트 1, 2, 4, 5를 받은 쪽에 3번이 도착했다. 돌려보내는 ACK 는?",
      en: "The receiver has bytes 1, 2, 4 and 5, and now byte 3 arrives. Which ACK goes back?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "6", en: "6" },
      { ko: "4, 5, 6 을 하나씩", en: "4, 5 and 6, one by one" },
    ],
    answer: 2,
    explanation: {
      ko: "보관해 둔 4와 5가 바로 이어지므로 5까지 모두 받은 셈이다. 다음에 기다리는 번호인 6 하나로 전부 확인한다.",
      en: "The held bytes 4 and 5 join on at once, so everything up to 5 is here. A single ACK with the next number, 6, confirms it all.",
    },
  },
  {
    prompt: {
      ko: "보낸 쪽이 ACK 4 를 받지 못했는데 곧이어 ACK 6 이 왔다. 어떻게 될까?",
      en: "ACK 4 got lost, but shortly after the sender receives ACK 6. What follows?",
    },
    choices: [
      { ko: "4번 바이트를 다시 보낸다", en: "It sends byte 4 again" },
      {
        ko: "5번 바이트까지 모두 확인된 것으로 본다",
        en: "It takes every byte up to 5 as confirmed",
      },
      { ko: "ACK 4 를 다시 달라고 한다", en: "It asks for ACK 4 again" },
      { ko: "연결을 끊는다", en: "It closes the connection" },
    ],
    answer: 1,
    explanation: {
      ko: "확인은 누적이다. ACK 6 은 6 앞의 모든 바이트를 확인하므로 사라진 ACK 4 가 할 일까지 해 준다.",
      en: "Acknowledgments are cumulative. ACK 6 confirms every byte before 6, so it also does the job of the lost ACK 4.",
    },
  },
];
