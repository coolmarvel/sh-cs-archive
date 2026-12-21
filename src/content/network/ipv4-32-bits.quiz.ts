// "IP 주소는 32비트 수" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IPV4_32_BITS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주소의 한 바이트가 2진수 10101100 이다. 십진수로는?",
      en: "One byte of an address is 10101100 in binary. What is it in decimal?",
    },
    choices: [
      { ko: "168", en: "168" },
      { ko: "188", en: "188" },
      { ko: "172", en: "172" },
      { ko: "204", en: "204" },
    ],
    answer: 2,
    explanation: {
      ko: "켜진 자리의 값을 더한다. 128 + 32 + 8 + 4 = 172 다. 168 은 10101000 이라 4 의 자리가 꺼져 있다.",
      en: "Add the values of the places that are on: 128 + 32 + 8 + 4 = 172. 168 is 10101000, with the 4 place off.",
    },
  },
  {
    prompt: {
      ko: "같은 서브넷에 있는 두 기계의 주소에서 반드시 같은 것은?",
      en: "What must be equal in the addresses of two machines on the same subnet?",
    },
    choices: [
      { ko: "호스트 부분", en: "The host part" },
      { ko: "마지막 바이트", en: "The last byte" },
      { ko: "주소의 홀짝", en: "Whether the address is odd or even" },
      { ko: "네트워크 부분", en: "The network part" },
    ],
    answer: 3,
    explanation: {
      ko: "네트워크 부분이 같은 주소들의 덩어리가 서브넷이다. 호스트 부분은 그 안에서 기계를 구별하는 자리라 서로 달라야 한다.",
      en: "A subnet is the block of addresses that share the network part. The host part tells the machines inside it apart, so it has to differ.",
    },
  },
  {
    prompt: {
      ko: "점을 지운 192.168.0.10 을 16진수 수 하나로 쓰면?",
      en: "Remove the dots from 192.168.0.10 and write it as one hexadecimal number. Which is it?",
    },
    choices: [
      { ko: "0x0A00A8C0", en: "0x0A00A8C0" },
      { ko: "0xC0A8000A", en: "0xC0A8000A" },
      { ko: "0xC0A80010", en: "0xC0A80010" },
      { ko: "0xA8C00A00", en: "0xA8C00A00" },
    ],
    answer: 1,
    explanation: {
      ko: "바이트마다 16진수 두 자리를 앞에서부터 잇는다. 192 = C0, 168 = A8, 0 = 00, 10 = 0A 다. 0x0A00A8C0 은 바이트 차례를 거꾸로 놓은 값이고, 주소 표기와 줄은 높은 바이트가 먼저인 네트워크 바이트 순서를 쓴다.",
      en: "Join two hexadecimal digits per byte from the front: 192 = C0, 168 = A8, 0 = 00, 10 = 0A. 0x0A00A8C0 has the bytes in reverse, while the written address and the wire use network byte order, highest byte first.",
    },
  },
  {
    prompt: {
      ko: "200.1.2.3 과 10.0.0.1 을 32비트 수로 바꾼 뒤 부호 있는 수로 읽어 크기를 견주면?",
      en: "Turn 200.1.2.3 and 10.0.0.1 into 32-bit numbers, read them as signed numbers and compare them. What comes out?",
    },
    choices: [
      { ko: "200.1.2.3 이 더 작다고 나온다", en: "200.1.2.3 comes out as the smaller one" },
      { ko: "10.0.0.1 이 더 작다고 나온다", en: "10.0.0.1 comes out as the smaller one" },
      { ko: "둘이 같다고 나온다", en: "They come out equal" },
      {
        ko: "32비트에 담기지 않아 견줄 수 없다",
        en: "They cannot be compared because they do not fit in 32 bits",
      },
    ],
    answer: 0,
    explanation: {
      ko: "200 은 맨 앞 비트가 1 이라, 200.1.2.3(3,355,509,251) 을 부호 있는 수로 읽으면 2^32 를 뺀 -939,458,045 가 된다. 주소의 크기는 부호 없는 수로 견준다.",
      en: "The top bit of 200 is 1, so 200.1.2.3 (3,355,509,251) read as signed becomes 3,355,509,251 minus 2^32, which is -939,458,045. Addresses are compared as unsigned numbers.",
    },
  },
];
