// "세그먼트, 패킷, 프레임" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PDU_NAMES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 헤더가 붙은 4계층 묶음을 흔히 무엇이라고 부르나?",
      en: "What is a layer 4 unit with a TCP header usually called?",
    },
    choices: [
      { ko: "프레임", en: "Frame" },
      { ko: "패킷", en: "Packet" },
      { ko: "세그먼트", en: "Segment" },
      { ko: "비트", en: "Bits" },
    ],
    answer: 2,
    explanation: {
      ko: "4계층은 세그먼트, 3계층은 패킷, 2계층은 프레임, 1계층은 비트라고 부르는 것이 일반적이다. UDP 라면 4계층에서도 데이터그램이라 부른다.",
      en: "By common convention it is a segment at layer 4, a packet at layer 3, a frame at layer 2 and bits at layer 1. With UDP the layer 4 unit is called a datagram.",
    },
  },
  {
    prompt: {
      ko: "프레임에 들어 있지 않은 것은?",
      en: "Which of these is not part of a frame?",
    },
    choices: [
      { ko: "이더넷 헤더", en: "The Ethernet header" },
      { ko: "IP 패킷 전체", en: "The whole IP packet" },
      { ko: "맨 뒤의 FCS", en: "The FCS at the end" },
      { ko: "받는 프로그램의 이름", en: "The name of the receiving program" },
    ],
    answer: 3,
    explanation: {
      ko: "프레임 = 이더넷 헤더 + 패킷 + FCS 다. 어느 프로그램인지는 이름이 아니라 TCP 나 UDP 헤더의 포트 번호로 가린다.",
      en: "A frame is the Ethernet header, the packet and the FCS. Which program it is for is given by the port number in the TCP or UDP header, not by a name.",
    },
  },
  {
    prompt: {
      ko: "데이터 5바이트를 TCP 로 보냈다. 두 헤더에 옵션이 없을 때 IP 패킷의 크기는?",
      en: "Five bytes of data go out over TCP. With no options in either header, how big is the IP packet?",
    },
    choices: [
      { ko: "45바이트", en: "45 bytes" },
      { ko: "25바이트", en: "25 bytes" },
      { ko: "64바이트", en: "64 bytes" },
      { ko: "5바이트", en: "5 bytes" },
    ],
    answer: 0,
    explanation: {
      ko: "IP 헤더 20 + TCP 헤더 20 + 데이터 5 = 45 다. 25 는 세그먼트, 64 는 이더넷 헤더와 1바이트 채움과 FCS 까지 든 프레임의 크기다.",
      en: "IP header 20 + TCP header 20 + data 5 = 45. 25 is the segment, and 64 is the frame, which adds the Ethernet header, one byte of padding and the FCS.",
    },
  },
  {
    prompt: {
      ko: '문서에서 "데이터그램"이라는 말을 만났다. 먼저 확인할 것은?',
      en: 'You meet the word "datagram" in a document. What should you check first?',
    },
    choices: [
      { ko: "데이터가 글자인지 숫자인지", en: "Whether the data is text or numbers" },
      { ko: "UDP 이야기인지 IP 이야기인지", en: "Whether it is about UDP or about IP" },
      { ko: "프레임이 몇 개인지", en: "How many frames there are" },
      { ko: "케이블인지 무선인지", en: "Whether it is a cable or wireless" },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 의 단위도, IP 표준 문서가 말하는 IP 의 단위도 데이터그램이다. IP 쪽은 흔히 패킷이라 부른다.",
      en: "UDP's unit is a datagram, and the IP standard calls IP's unit a datagram as well. The IP one is usually called a packet.",
    },
  },
];
