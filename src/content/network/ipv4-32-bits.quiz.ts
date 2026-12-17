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
      ko: "자바에서 byte b = (byte) 200; int x = b; 를 실행하면 x 는?",
      en: "In Java, what is x after byte b = (byte) 200; int x = b;?",
    },
    choices: [
      { ko: "200", en: "200" },
      { ko: "-56", en: "-56" },
      { ko: "56", en: "56" },
      { ko: "0", en: "0" },
    ],
    answer: 1,
    explanation: {
      ko: "byte 는 -128 부터 127 까지라 200 은 -56 이 되고, int 로 넓힐 때 부호가 늘어나 그대로 -56 이다. 200 을 얻으려면 b & 0xFF 로 아래 8비트만 남긴다.",
      en: "A byte runs from -128 to 127, so 200 becomes -56, and widening to int extends the sign and keeps -56. To get 200, keep only the low 8 bits with b & 0xFF.",
    },
  },
  {
    prompt: {
      ko: "200.1.2.3 과 10.0.0.1 을 자바 int 로 바꿔 < 로 비교하면?",
      en: "What happens if you turn 200.1.2.3 and 10.0.0.1 into Java ints and compare them with <?",
    },
    choices: [
      { ko: "200.1.2.3 이 더 작다고 나온다", en: "200.1.2.3 comes out as the smaller one" },
      { ko: "10.0.0.1 이 더 작다고 나온다", en: "10.0.0.1 comes out as the smaller one" },
      { ko: "둘이 같다고 나온다", en: "They come out equal" },
      { ko: "ArithmeticException 이 난다", en: "An ArithmeticException is thrown" },
    ],
    answer: 0,
    explanation: {
      ko: "200 은 맨 앞 비트가 1 이라 200.1.2.3 은 음수인 int 가 된다. 주소의 크기를 견줄 때는 부호를 무시하는 Integer.compareUnsigned 를 쓴다.",
      en: "The top bit of 200 is 1, so 200.1.2.3 becomes a negative int. To compare addresses by size, use Integer.compareUnsigned, which ignores the sign.",
    },
  },
];
