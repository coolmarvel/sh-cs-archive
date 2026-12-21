// "바이트 흐름과 메시지" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BYTE_STREAM_AND_MESSAGES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: '연결한 TCP 소켓에 write(fd, "HEL", 3) 과 write(fd, "LO", 2) 를 차례로 했다. 받는 쪽의 read 한 번은 무엇을 돌려줄 수 있나?',
      en: 'A program calls write(fd, "HEL", 3) and then write(fd, "LO", 2) on a connected TCP socket. What can a single read on the other side return?',
    },
    choices: [
      { ko: "HELLO 를 한 번에 돌려줄 수도 있다", en: "It may return HELLO in one go" },
      { ko: "언제나 HEL 만 돌려준다", en: "Always just HEL" },
      { ko: "LO 를 HEL 보다 먼저 돌려줄 수 있다", en: "It may return LO before HEL" },
      { ko: "두 번째 write 는 버려진다", en: "The second write is discarded" },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 는 메시지 경계가 없는 바이트 흐름이다. 두 번 쓴 바이트가 한 번에 읽힐 수도, 다르게 나뉠 수도 있지만 순서는 바뀌지 않는다.",
      en: "TCP is a byte stream without message boundaries. Bytes written in two calls may be read in one, or split differently, but their order never changes.",
    },
  },
  {
    prompt: {
      ko: "UDP 로 HEL 과 LO 를 데이터그램 둘로 보냈고 둘 다 도착했다. 받는 쪽이 recv 를 한 번 하면?",
      en: "HEL and LO were sent as two UDP datagrams, and both arrived. What does one recv call return?",
    },
    choices: [
      { ko: "HELLO", en: "HELLO" },
      { ko: "데이터그램 하나의 내용만", en: "The contents of exactly one datagram" },
      { ko: "버퍼가 찰 때까지 모은 바이트", en: "Bytes gathered until the buffer is full" },
      { ko: "첫 글자 H", en: "The first letter, H" },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 는 데이터그램 하나가 한 단위다. 받기 한 번은 데이터그램 하나만 돌려주므로(udp(7)) 두 개를 다 받으려면 recv 도 두 번 해야 한다.",
      en: "In UDP one datagram is one unit. Each receive returns only one datagram (udp(7)), so getting both takes two recv calls.",
    },
  },
  {
    prompt: {
      ko: "TCP 흐름에서 3HEL2LO 가 들어온다. 숫자는 뒤따르는 글자 수다. 3을 읽은 다음 할 일은?",
      en: "3HEL2LO comes in on a TCP stream, where each digit is the number of letters that follow. The 3 has been read. What next?",
    },
    choices: [
      {
        ko: "read 를 한 번 부르고 돌아온 것을 메시지로 쓴다",
        en: "Call read once and take whatever it returns as the message",
      },
      { ko: "2가 나올 때까지 읽는다", en: "Read until a 2 shows up" },
      { ko: "연결이 닫힐 때까지 읽는다", en: "Read until the connection is closed" },
      { ko: "글자 셋이 다 모일 때까지 읽는다", en: "Read until all three letters are here" },
    ],
    answer: 3,
    explanation: {
      ko: "read 한 번은 셋보다 적게 돌려줄 수 있다(read(2)). 돌아온 수를 세어 모자라면 남은 만큼 다시 읽고, 셋이 다 모여야 메시지 하나다.",
      en: "One read may return fewer than three (read(2)). Count what comes back and read again for the rest; only when all three are in is it one message.",
    },
  },
];
