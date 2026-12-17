// "OSI 7계층이 하는 일" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const OSI_SEVEN_LAYERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "노트북을 케이블에서 Wi-Fi 로 바꿨다. 일곱 계층 가운데 바뀐 것은?",
      en: "You move a laptop from a cable to Wi-Fi. Which of the seven layers changed?",
    },
    choices: [
      { ko: "일곱 계층 모두", en: "All seven layers" },
      { ko: "7계층과 6계층", en: "Layers 7 and 6" },
      { ko: "4계층과 3계층", en: "Layers 4 and 3" },
      { ko: "2계층과 1계층", en: "Layers 2 and 1" },
    ],
    answer: 3,
    explanation: {
      ko: "바로 옆 장비까지 나르는 2계층과 신호를 보내는 1계층만 달라진다. 위층은 아래층이 해 주는 일만 쓰므로 무엇이 바뀌었는지 모른다.",
      en: "Only layer 2, which carries data to the next device, and layer 1, which sends the signals, are different. The layers above use only what the lower layer does for them, so they never notice.",
    },
  },
  {
    prompt: {
      ko: "한 컴퓨터까지가 아니라 그 안의 어느 프로그램까지 전달할지를 맡는 계층은?",
      en: "Which layer is responsible for delivery not just to a computer but to a particular program inside it?",
    },
    choices: [
      { ko: "2계층 데이터 링크", en: "Layer 2, data link" },
      { ko: "4계층 전송", en: "Layer 4, transport" },
      { ko: "3계층 네트워크", en: "Layer 3, network" },
      { ko: "1계층 물리", en: "Layer 1, physical" },
    ],
    answer: 1,
    explanation: {
      ko: "2계층은 바로 옆 장비까지, 3계층은 목적지 컴퓨터까지, 4계층은 상대 프로그램까지다.",
      en: "Layer 2 goes to the next device, layer 3 to the destination computer, and layer 4 to the program on the other side.",
    },
  },
  {
    prompt: {
      ko: "보내는 쪽 3계층이 적은 주소는 받는 쪽의 누가 읽나?",
      en: "Who on the receiving side reads the address written by the sender's layer 3?",
    },
    choices: [
      { ko: "7계층의 프로그램", en: "The program at layer 7" },
      { ko: "바로 위의 4계층", en: "Layer 4, right above it" },
      { ko: "받는 쪽의 3계층", en: "Layer 3 on the receiving side" },
      { ko: "일곱 계층이 차례로 모두", en: "All seven layers, one after another" },
    ],
    answer: 2,
    explanation: {
      ko: "각 층은 상대편의 같은 층과 직접 대화하는 것처럼 일한다. 같은 층끼리 지키는 이 규칙이 프로토콜이다.",
      en: "Each layer works as if it were talking directly to the same layer on the other side. The rules the same layers keep are a protocol.",
    },
  },
];
