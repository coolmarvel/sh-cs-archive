// "소켓과 파일 디스크립터" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SOCKET_DESCRIPTOR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "0, 1, 2, 3, 4번을 쓰던 프로그램이 3번을 닫고 새 소켓을 열었다. 새 소켓의 번호는?",
      en: "A program using numbers 0 to 4 closes 3 and opens a new socket. Which number does the socket get?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "5", en: "5" },
      { ko: "0", en: "0" },
      { ko: "운영체제가 무작위로 고른다", en: "The OS picks one at random" },
    ],
    answer: 0,
    explanation: {
      ko: "새 번호는 그 프로세스에서 비어 있는 가장 작은 수다. 3번이 비었으니 3번을 받는다.",
      en: "A new number is the lowest one that is free in the process. 3 is free, so it gets 3.",
    },
  },
  {
    prompt: {
      ko: "프로그램 A 와 B 가 모두 3번 파일 디스크립터를 갖고 있다. 둘의 관계는?",
      en: "Programs A and B both have file descriptor 3. How are the two related?",
    },
    choices: [
      { ko: "같은 소켓을 나눠 쓴다", en: "They share one socket" },
      { ko: "둘 다 같은 포트를 쓴다", en: "Both use the same port" },
      { ko: "아무 상관이 없다", en: "They are unrelated" },
      { ko: "나중에 연 쪽이 앞의 것을 밀어낸다", en: "The later one pushes out the earlier one" },
    ],
    answer: 2,
    explanation: {
      ko: "번호표는 프로세스마다 따로다. 번호가 같아도 저마다 다른 물건을 가리킬 수 있다.",
      en: "Every process has its own table. The same number can point to different things in each.",
    },
  },
  {
    prompt: {
      ko: "자바에서 소켓을 try-with-resources 로 여는 까닭으로 가장 알맞은 것은?",
      en: "What is the best reason to open a socket with try-with-resources in Java?",
    },
    choices: [
      { ko: "닫지 않으면 데이터가 아예 전송되지 않는다", en: "Without it, no data is sent at all" },
      { ko: "JDK 가 버려진 소켓을 절대 닫지 않는다", en: "The JDK never closes abandoned sockets" },
      { ko: "try 블록 안에서만 소켓을 쓸 수 있다", en: "Sockets only work inside a try block" },
      {
        ko: "예외가 나도 제때 닫혀서 번호가 새지 않는다",
        en: "It is closed in time even after an exception, so no number leaks",
      },
    ],
    answer: 3,
    explanation: {
      ko: "JDK 도 버려진 소켓을 가비지 컬렉션 뒤에 닫아 주지만 그때를 알 수 없다. 그 사이에 열 수 있는 번호가 바닥날 수 있다.",
      en: "The JDK does close abandoned sockets after garbage collection, but nobody knows when. Until then the process can run out of numbers.",
    },
  },
];
