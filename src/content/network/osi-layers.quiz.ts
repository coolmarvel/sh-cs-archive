// OSI 7계층과 캡슐화 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const OSI_LAYERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 헤더가 붙은 4계층(전송) PDU 를 흔히 무엇이라고 부르나?",
      en: "What is a layer 4 (transport) PDU with a TCP header usually called?",
    },
    choices: [
      { ko: "프레임", en: "Frame" },
      { ko: "패킷", en: "Packet" },
      { ko: "세그먼트", en: "Segment" },
      { ko: "비트", en: "Bits" },
    ],
    answer: 2,
    explanation: {
      ko: "4계층 PDU 는 세그먼트, 3계층은 패킷, 2계층은 프레임, 1계층은 비트라고 부르는 것이 일반적이다.",
      en: "By common convention the layer 4 PDU is a segment, layer 3 a packet, layer 2 a frame and layer 1 bits.",
    },
  },
  {
    prompt: {
      ko: "앞쪽 헤더뿐 아니라 뒤쪽에 오류 검사용 트레일러(이더넷의 FCS)까지 붙이는 계층은?",
      en: "Which layer adds not only a header but also an error-checking trailer at the end (the Ethernet FCS)?",
    },
    choices: [
      { ko: "2계층 데이터 링크", en: "Layer 2, data link" },
      { ko: "3계층 네트워크", en: "Layer 3, network" },
      { ko: "4계층 전송", en: "Layer 4, transport" },
      { ko: "7계층 응용", en: "Layer 7, application" },
    ],
    answer: 0,
    explanation: {
      ko: "이더넷 프레임은 MAC 주소가 든 헤더와 끝의 FCS(프레임 검사 순서)로 감싼다. 받는 쪽 2계층은 FCS 로 전송 중 손상을 찾는다.",
      en: "An Ethernet frame wraps the data with a header holding MAC addresses and an FCS (frame check sequence) at the end. The receiver's layer 2 uses the FCS to detect damage in transit.",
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
      ko: "헤더는 그것을 붙인 계층과 같은 계층이 받는 쪽에서 읽는다. IP 헤더는 보내는 쪽 3계층이 붙였으므로 받는 쪽 3계층이 뗀다.",
      en: "A header is read on the receiving side by the same layer that added it. The sender's layer 3 added the IP header, so the receiver's layer 3 removes it.",
    },
  },
  {
    prompt: {
      ko: "위층 PDU 가 아래층으로 내려왔을 때, 아래층 입장에서 그 내용물을 부르는 이름은?",
      en: "When an upper layer's PDU is passed down, what does the lower layer call that content?",
    },
    choices: [
      { ko: "SDU (서비스 데이터 단위)", en: "SDU (service data unit)" },
      { ko: "FCS", en: "FCS" },
      { ko: "MTU", en: "MTU" },
      { ko: "MAC", en: "MAC" },
    ],
    answer: 0,
    explanation: {
      ko: "N 계층 PDU 는 N-1 계층에게 SDU 다. N-1 계층은 SDU 에 자기 헤더(와 트레일러)를 붙여 자기 PDU 를 만든다. 이것이 캡슐화다.",
      en: "A layer N PDU is an SDU to layer N-1, which adds its own header (and trailer) to make its own PDU. That is encapsulation.",
    },
  },
  {
    prompt: {
      ko: "라우터가 패킷을 어디로 보낼지 정할 때 주로 보는 것은?",
      en: "What does a router mainly look at to decide where to forward a packet?",
    },
    choices: [
      { ko: "이더넷 헤더의 MAC 주소", en: "The MAC address in the Ethernet header" },
      { ko: "IP 헤더의 도착 주소", en: "The destination address in the IP header" },
      { ko: "TCP 헤더의 포트 번호", en: "The port number in the TCP header" },
      { ko: "HTTP 요청의 주소창 경로", en: "The path in the HTTP request" },
    ],
    answer: 1,
    explanation: {
      ko: "라우터는 3계층 장비로 IP 도착 주소를 보고 다음 경로를 고른다. 2계층 스위치는 MAC 주소를, 4계층 장비는 포트 번호까지 본다.",
      en: "A router is a layer 3 device that picks the next hop from the destination IP address. A layer 2 switch looks at MAC addresses, and a layer 4 device also looks at port numbers.",
    },
  },
];
