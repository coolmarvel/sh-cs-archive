// "이더넷 프레임" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ETHERNET_FRAME_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Total Length 가 45바이트인 IP 패킷을 이더넷 프레임에 담을 때 일어나는 일은?",
      en: "What happens when an IP packet with a Total Length of 45 bytes is put in an Ethernet frame?",
    },
    choices: [
      {
        ko: "0 이 1바이트 붙고, Total Length 도 46 으로 고친다",
        en: "One zero byte is added, and Total Length is changed to 46 as well",
      },
      {
        ko: "0 이 1바이트 붙고, Total Length 는 45 그대로다",
        en: "One zero byte is added, and Total Length stays 45",
      },
      {
        ko: "너무 짧아서 보낼 수 없다",
        en: "It is too short to be sent",
      },
      {
        ko: "아무것도 붙지 않고 그대로 간다",
        en: "Nothing is added and it goes as it is",
      },
    ],
    answer: 1,
    explanation: {
      ko: "데이터 칸은 최소 46바이트라 모자란 1바이트를 0 으로 채운다. RFC 894 는 이 패딩이 IP 패킷의 일부가 아니고 Total Length 에 들어가지 않는다고 정한다. 그래서 받는 쪽이 패딩을 가려낼 수 있다.",
      en: "The data field is at least 46 bytes, so the missing byte is filled with zero. RFC 894 says this padding is not part of the IP packet and is not counted in Total Length, which is how the receiver can tell it apart.",
    },
  },
  {
    prompt: {
      ko: "받은 프레임의 타입 칸이 0x0806 이다. 데이터는 누구에게 넘기나?",
      en: "The type field of a received frame is 0x0806. Who gets the data?",
    },
    choices: [
      { ko: "IPv4", en: "IPv4" },
      { ko: "IPv6", en: "IPv6" },
      { ko: "TCP", en: "TCP" },
      { ko: "ARP", en: "ARP" },
    ],
    answer: 3,
    explanation: {
      ko: "0x0806 은 ARP 다. IPv4 는 0x0800, IPv6 은 0x86DD 다. TCP 는 IP 패킷 안에 들어 있어서 이더넷의 타입이 아니라 IP 헤더의 Protocol 칸으로 고른다.",
      en: "0x0806 is ARP. IPv4 is 0x0800 and IPv6 is 0x86DD. TCP sits inside an IP packet, so it is chosen by the Protocol field of the IP header, not by the Ethernet type.",
    },
  },
  {
    prompt: {
      ko: "FCS 로 할 수 있는 일은?",
      en: "What can the FCS do?",
    },
    choices: [
      {
        ko: "오는 길에 실수로 바뀐 비트가 있는지 찾는다",
        en: "Find out whether bits were changed by accident on the way",
      },
      {
        ko: "바뀐 비트를 찾아 원래대로 고친다",
        en: "Locate the changed bits and repair them",
      },
      {
        ko: "누군가 일부러 내용을 고쳤는지 알아낸다",
        en: "Find out whether someone changed the contents on purpose",
      },
      {
        ko: "보낸 사람이 진짜인지 확인한다",
        en: "Confirm that the sender is genuine",
      },
    ],
    answer: 0,
    explanation: {
      ko: "받는 쪽은 같은 계산을 해서 값이 다르면 프레임을 버릴 뿐이고 고치지는 않는다. 계산 방법은 누구나 알므로 내용을 고친 뒤 FCS 도 새로 적을 수 있다. 그래서 일부러 고친 것이나 보낸 사람은 확인하지 못한다.",
      en: "The receiver repeats the calculation and drops the frame if the values differ. It does not repair anything. Anyone can do the calculation, so a person who changes the contents can write a new FCS too, which is why it proves nothing about intent or about the sender.",
    },
  },
  {
    prompt: {
      ko: "이더넷 헤더에서 목적지 MAC 이 맨 앞에 있어서 좋은 점은?",
      en: "What is the advantage of having the destination MAC at the very front of the header?",
    },
    choices: [
      { ko: "프레임의 길이가 짧아진다", en: "Frames become shorter" },
      { ko: "출발지 MAC 을 적지 않아도 된다", en: "The source MAC can be left out" },
      {
        ko: "처음 6바이트만 읽고도 내 것인지 안다",
        en: "The first 6 bytes already tell whether the frame is mine",
      },
      { ko: "오류가 생기지 않는다", en: "Errors cannot happen" },
    ],
    answer: 2,
    explanation: {
      ko: "목적지 MAC 이 6바이트라서 그만큼만 읽어도 자기에게 온 프레임인지 판단할 수 있다. 칸의 순서는 길이나 오류와는 상관이 없다.",
      en: "The destination MAC is 6 bytes long, so reading just those is enough to decide. The order of the fields has nothing to do with the length or with errors.",
    },
  },
];
