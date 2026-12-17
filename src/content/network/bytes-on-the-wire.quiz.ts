// "글자에서 바이트, 비트로" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BYTES_ON_THE_WIRE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "채팅 프로그램이 Hello 를 보낼 때, 2계층 프레임 안에 실제로 들어 있는 데이터는?",
      en: "When a chat program sends Hello, what data is actually inside the layer 2 frame?",
    },
    choices: [
      { ko: "글자 Hello 그대로", en: "The text Hello as is" },
      {
        ko: "Hello 를 UTF-8 로 바꾼 5바이트 (48 65 6C 6C 6F)",
        en: "The 5 UTF-8 bytes of Hello (48 65 6C 6C 6F)",
      },
      { ko: "받는 쪽 MAC 주소만", en: "Only the receiver's MAC address" },
      { ko: "아무것도 없다. 헤더만 간다", en: "Nothing. Only headers travel" },
    ],
    answer: 1,
    explanation: {
      ko: "네트워크로 나가는 것은 글자가 아니라 바이트다. 영문자는 UTF-8 값이 ASCII 값과 같아 H 는 48 이다. 그 바이트가 세그먼트, 패킷, 프레임 안에 그대로 실려 간다.",
      en: "What goes onto the network is bytes, not text. English letters keep their ASCII values in UTF-8, so H is 48. Those bytes ride inside the segment, packet and frame unchanged.",
    },
  },
  {
    prompt: {
      ko: "바이트 48 을 비트로 펼치면?",
      en: "What is byte 48 when you open it up into bits?",
    },
    choices: [
      { ko: "0048", en: "0048" },
      { ko: "110000", en: "110000" },
      { ko: "00110000", en: "00110000" },
      { ko: "01001000", en: "01001000" },
    ],
    answer: 3,
    explanation: {
      ko: "48 은 16진수다. 한 자리가 비트 4개이므로 4 는 0100, 8 은 1000 이고 이어 쓰면 01001000 이다. 00110000 은 10진수 48 이다.",
      en: "48 is hexadecimal. Each digit is four bits: 4 is 0100 and 8 is 1000, which gives 01001000. 00110000 is decimal 48.",
    },
  },
  {
    prompt: {
      ko: "서버가 UTF-8 로 보낸 한글이 화면에 엉뚱한 글자로 나온다. 바이트는 온전히 도착했다. 가장 그럴듯한 까닭은?",
      en: "A server sent Korean text in UTF-8, but the screen shows the wrong characters. The bytes arrived intact. What is the most likely cause?",
    },
    choices: [
      {
        ko: "받는 쪽이 다른 문자 집합으로 읽었다",
        en: "The receiver read it with another charset",
      },
      { ko: "케이블에서 비트가 뒤집혔다", en: "Bits were flipped on the cable" },
      { ko: "라우터가 TTL 을 줄였다", en: "A router lowered the TTL" },
      { ko: "한글은 네트워크로 보낼 수 없다", en: "Korean cannot be sent over a network" },
    ],
    answer: 0,
    explanation: {
      ko: "바이트가 온전하면 전송은 성공한 것이다. 같은 바이트를 다른 표로 읽으면 다른 글자가 나온다. 양쪽이 같은 문자 집합을 쓰면 풀린다.",
      en: "If the bytes are intact, the delivery worked. The same bytes read with another table give other characters. Using the same charset on both sides fixes it.",
    },
  },
  {
    prompt: {
      ko: '자바에서 "가".getBytes(StandardCharsets.UTF_8).length 의 값은?',
      en: 'In Java, what is "가".getBytes(StandardCharsets.UTF_8).length?',
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "3", en: "3" },
      { ko: "8", en: "8" },
    ],
    answer: 2,
    explanation: {
      ko: "글자는 하나지만 UTF-8 로는 EA B0 80, 세 바이트다. 보낼 길이는 글자 수가 아니라 바이트 수로 센다.",
      en: "It is one character, but in UTF-8 it is EA B0 80, three bytes. The length to send is counted in bytes, not in characters.",
    },
  },
];
