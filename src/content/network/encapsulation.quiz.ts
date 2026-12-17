// "캡슐화: 싸고 풀기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ENCAPSULATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "앞쪽 헤더뿐 아니라 뒤쪽에 오류 검사용 트레일러까지 붙이는 계층은?",
      en: "Which layer adds not only a header but also an error-checking trailer at the end?",
    },
    choices: [
      { ko: "2계층 데이터 링크", en: "Layer 2, data link" },
      { ko: "3계층 네트워크", en: "Layer 3, network" },
      { ko: "4계층 전송", en: "Layer 4, transport" },
      { ko: "7계층 응용", en: "Layer 7, application" },
    ],
    answer: 0,
    explanation: {
      ko: "이더넷은 앞에 MAC 주소가 든 헤더, 뒤에 FCS 를 붙인다. 받는 쪽 2계층은 FCS 로 전송 중 손상을 찾아 망가진 프레임을 버린다.",
      en: "Ethernet puts a header with MAC addresses in front and an FCS at the end. The receiver's layer 2 uses the FCS to find damage and drops broken frames.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽에서 IP 헤더를 읽고 떼어 내는 계층은?",
      en: "On the receiving side, which layer reads and removes the IP header?",
    },
    choices: [
      { ko: "1계층 물리", en: "Layer 1, physical" },
      { ko: "2계층 데이터 링크", en: "Layer 2, data link" },
      { ko: "3계층 네트워크", en: "Layer 3, network" },
      { ko: "4계층 전송", en: "Layer 4, transport" },
    ],
    answer: 2,
    explanation: {
      ko: "헤더는 그것을 붙인 층과 같은 층이 읽는다. IP 헤더는 보내는 쪽 3계층이 붙였으므로 받는 쪽 3계층이 뗀다.",
      en: "A header is read by the same layer that added it. The sender's layer 3 added the IP header, so the receiver's layer 3 removes it.",
    },
  },
  {
    prompt: {
      ko: "4계층이 만든 묶음이 3계층으로 내려왔다. 3계층에게 이것은 무엇인가?",
      en: "A unit made by layer 4 has come down to layer 3. What is it to layer 3?",
    },
    choices: [
      { ko: "FCS", en: "An FCS" },
      { ko: "SDU, 곧 맡아서 나를 내용물", en: "An SDU, content to be carried" },
      { ko: "3계층의 헤더", en: "The layer 3 header" },
      { ko: "버려야 할 조각", en: "A piece to throw away" },
    ],
    answer: 1,
    explanation: {
      ko: "위층의 PDU 는 아래층에게 SDU 다. 3계층은 그 앞에 IP 헤더를 붙여 자기 PDU 를 만든다.",
      en: "The PDU of the upper layer is an SDU to the layer below. Layer 3 puts an IP header in front to make its own PDU.",
    },
  },
  {
    prompt: {
      ko: "받는 쪽 3계층이 IP 헤더를 뗀 뒤 TCP 에 넘길지 UDP 에 넘길지 어떻게 아나?",
      en: "After removing the IP header, how does the receiver's layer 3 know whether to hand the rest to TCP or UDP?",
    },
    choices: [
      { ko: "데이터를 열어 글자를 읽어 본다", en: "It opens the data and reads the text" },
      { ko: "도착 MAC 주소의 끝자리로 정한다", en: "By the last digit of the destination MAC" },
      { ko: "언제나 TCP 에 먼저 넘긴다", en: "It always tries TCP first" },
      {
        ko: "IP 헤더의 프로토콜 번호를 본다",
        en: "It looks at the protocol number in the IP header",
      },
    ],
    answer: 3,
    explanation: {
      ko: "번호 6 이면 TCP 다. 이더넷 헤더의 종류 칸, TCP 헤더의 도착 포트도 같은 식으로 다음에 넘길 곳을 알려 준다.",
      en: "The number 6 means TCP. The type field of the Ethernet header and the destination port of the TCP header name the next stop in the same way.",
    },
  },
];
