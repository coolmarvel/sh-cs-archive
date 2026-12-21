// "UDP 헤더: 8바이트" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const UDP_HEADER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "HELLO 5바이트를 UDP 데이터그램 하나로 보낸다. UDP 헤더의 Length 값은?",
      en: "HELLO (5 bytes) is sent as one UDP datagram. What is the Length field in the UDP header?",
    },
    choices: [
      { ko: "5", en: "5" },
      { ko: "8", en: "8" },
      { ko: "13", en: "13" },
      { ko: "25", en: "25" },
    ],
    answer: 2,
    explanation: {
      ko: "Length 는 UDP 헤더와 데이터를 합친 길이다. 헤더 8 + 데이터 5 = 13. 헤더만 있어도 8이라 최솟값은 8이다.",
      en: "Length covers the UDP header plus the data. Header 8 + data 5 = 13. The header alone is 8, so the minimum is 8.",
    },
  },
  {
    prompt: {
      ko: "UDP 헤더에 없는 칸은?",
      en: "Which field is not in the UDP header?",
    },
    choices: [
      { ko: "순서 번호", en: "Sequence number" },
      { ko: "출발 포트", en: "Source port" },
      { ko: "체크섬", en: "Checksum" },
      { ko: "길이", en: "Length" },
    ],
    answer: 0,
    explanation: {
      ko: "UDP 헤더는 출발 포트, 도착 포트, 길이, 체크섬뿐이다. 순서 번호가 없어서 하나가 빠지거나 차례가 바뀌어도 알 수 없다.",
      en: "A UDP header holds only source port, destination port, length and checksum. With no sequence number, a missing or swapped datagram goes unnoticed.",
    },
  },
  {
    prompt: {
      ko: "IPv4 에서 받은 UDP 헤더의 체크섬이 모두 0이다. 무슨 뜻인가?",
      en: "A UDP header received over IPv4 has a checksum of all zeros. What does that mean?",
    },
    choices: [
      { ko: "데이터가 망가졌다", en: "The data is damaged" },
      { ko: "데이터가 비어 있다", en: "The data is empty" },
      { ko: "받는 쪽이 채워 넣어야 한다", en: "The receiver has to fill it in" },
      { ko: "보낸 쪽이 체크섬을 계산하지 않았다", en: "The sender did not compute a checksum" },
    ],
    answer: 3,
    explanation: {
      ko: "IPv4 에서 0은 계산하지 않았다는 표시로 쓴다. 그래서 계산 결과가 마침 0이면 모든 비트를 1로 채워 보낸다.",
      en: "Over IPv4, zero is the mark for not computed. That is why a computed value that happens to be zero is sent as all ones instead.",
    },
  },
  {
    prompt: {
      ko: "출발 포트의 두 바이트 c3 50 을 16비트 수로 읽었더니 -15536 이 나왔다. 까닭은?",
      en: "Reading the two source port bytes c3 50 as a 16-bit number gives -15536. Why?",
    },
    choices: [
      { ko: "바이트 순서가 뒤집혔다", en: "The byte order is reversed" },
      {
        ko: "부호 있는 수로 읽어 32767보다 큰 값이 음수가 되었다",
        en: "It was read as a signed number, so a value above 32767 turned negative",
      },
      { ko: "포트는 4바이트라 반만 읽었다", en: "A port is 4 bytes and only half was read" },
      { ko: "체크섬이 틀렸다", en: "The checksum is wrong" },
    ],
    answer: 1,
    explanation: {
      ko: "바이트 c350 은 50000이지만 부호 있는 16비트로는 50000 - 65536 = -15536 이다. 포트는 부호 없는 수로 읽어야 50000이 나온다.",
      en: "The bytes c350 are 50000, but as a signed 16-bit number they read 50000 - 65536 = -15536. Read the port as unsigned to get 50000.",
    },
  },
];
