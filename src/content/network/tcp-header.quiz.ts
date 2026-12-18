// "TCP 헤더: 20바이트" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_HEADER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "옵션이 없는 TCP 헤더의 크기는?",
      en: "How large is a TCP header without options?",
    },
    choices: [
      { ko: "20바이트", en: "20 bytes" },
      { ko: "8바이트", en: "8 bytes" },
      { ko: "16바이트", en: "16 bytes" },
      { ko: "40바이트", en: "40 bytes" },
    ],
    answer: 0,
    explanation: {
      ko: "Data Offset 은 헤더 길이를 4바이트 단위로 적고, 옵션이 없으면 5다. 5 x 4 = 20바이트. 8바이트는 UDP 헤더다.",
      en: "Data Offset gives the header length in units of 4 bytes, and it is 5 without options. 5 x 4 = 20 bytes. 8 bytes is the UDP header.",
    },
  },
  {
    prompt: {
      ko: "잡은 세그먼트의 Data Offset 이 8이다. 데이터는 세그먼트의 몇 번째 바이트 뒤에서 시작하나?",
      en: "A captured segment has a Data Offset of 8. After how many bytes does the data begin?",
    },
    choices: [
      { ko: "8바이트 뒤", en: "After 8 bytes" },
      { ko: "20바이트 뒤", en: "After 20 bytes" },
      { ko: "32바이트 뒤", en: "After 32 bytes" },
      { ko: "64바이트 뒤", en: "After 64 bytes" },
    ],
    answer: 2,
    explanation: {
      ko: "8 x 4 = 32바이트가 헤더다. 기본 20바이트 뒤에 옵션 12바이트가 붙어 있다. 늘 20이라고 짐작하면 옵션을 데이터로 읽게 된다.",
      en: "The header is 8 x 4 = 32 bytes: the basic 20 plus 12 bytes of options. Assuming it is always 20 would read the options as data.",
    },
  },
  {
    prompt: {
      ko: "UDP 헤더에는 있지만 TCP 헤더에는 없는 칸은?",
      en: "Which field is in the UDP header but not in the TCP header?",
    },
    choices: [
      { ko: "출발 포트", en: "Source port" },
      { ko: "도착 포트", en: "Destination port" },
      { ko: "체크섬", en: "Checksum" },
      { ko: "헤더와 데이터를 합친 길이", en: "The length of header plus data" },
    ],
    answer: 3,
    explanation: {
      ko: "TCP 는 헤더 길이만 적는다. 데이터 길이는 IP 헤더가 알려 주는 전체 길이에서 헤더를 빼서 구한다. 포트 둘과 체크섬은 양쪽에 다 있다.",
      en: "TCP states only the header length. The data length is the total from the IP header minus the headers. Both ports and the checksum exist in both.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽이 앞으로 몇 바이트를 더 받을 수 있는지 알리는 칸은?",
      en: "Which field tells how many more bytes the receiver can take?",
    },
    choices: [
      { ko: "Sequence Number", en: "Sequence Number" },
      { ko: "Window", en: "Window" },
      { ko: "Urgent Pointer", en: "Urgent Pointer" },
      { ko: "Data Offset", en: "Data Offset" },
    ],
    answer: 1,
    explanation: {
      ko: "Window 는 확인 번호부터 몇 바이트를 더 받을 수 있는지 알린다. 보내는 쪽은 그만큼만 보낸다. 이것이 흐름 제어다.",
      en: "Window says how many bytes, counted from the acknowledgment number, can still be accepted. The sender stays within it. That is flow control.",
    },
  },
];
