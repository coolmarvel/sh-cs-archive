// DHCP 메시지와 옵션 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DHCP_MESSAGE_AND_OPTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "DHCP 메시지 헤더의 ciaddr 와 yiaddr 칸을 바르게 짝지은 것은?",
      en: "Which correctly matches the ciaddr and yiaddr fields in a DHCP header?",
    },
    choices: [
      {
        ko: "ciaddr 는 클라이언트가 이미 쓰고 있는 주소, yiaddr 는 서버가 새로 주는 주소",
        en: "ciaddr is the address the client already uses, and yiaddr is the address the server assigns",
      },
      {
        ko: "ciaddr 는 서버 주소, yiaddr 는 릴레이 에이전트 주소",
        en: "ciaddr is the server's address, and yiaddr is the relay agent's address",
      },
      {
        ko: "ciaddr 는 서버가 새로 주는 주소, yiaddr 는 클라이언트가 이미 쓰고 있는 주소",
        en: "ciaddr is the address the server assigns, and yiaddr is the address the client already uses",
      },
      {
        ko: "ciaddr 와 yiaddr 는 둘 다 서브넷 마스크를 담는 칸이다",
        en: "Both ciaddr and yiaddr store the subnet mask",
      },
    ],
    answer: 0,
    explanation: {
      ko: "ciaddr 의 c 는 client 가 이미 가진 주소(없으면 0), yiaddr 의 y 는 your, 곧 서버가 클라이언트에게 네 것이라며 새로 건네주는 주소입니다.",
      en: "The c in ciaddr stands for client (the IP the client already uses, or 0), and the y in yiaddr stands for your (the IP the server hands out).",
    },
  },
  {
    prompt: {
      ko: "giaddr 와 ciaddr 가 모두 0 인 DISCOVER 에서 PC 가 flags 의 맨 앞 비트(0x8000)를 1 로 켜 보냈다. 서버는 OFFER 와 ACK 를 어떻게 보내는가?",
      en: "In a DISCOVER with both giaddr and ciaddr set to 0, the PC sets the top bit of flags (0x8000) to 1. How does the server send OFFER and ACK?",
    },
    choices: [
      {
        ko: "PC 의 MAC 주소와 yiaddr 로 유니캐스트한다",
        en: "Unicast to the PC's MAC address and yiaddr",
      },
      {
        ko: "255.255.255.255 와 ff:ff:ff:ff:ff:ff 로 브로드캐스트한다",
        en: "Broadcast to 255.255.255.255 and ff:ff:ff:ff:ff:ff",
      },
      {
        ko: "TCP 포트 68 로 연결을 열어 보낸다",
        en: "Opens a TCP connection to port 68",
      },
      {
        ko: "응답을 보내지 않고 침묵한다",
        en: "Stays silent and sends no reply",
      },
    ],
    answer: 1,
    explanation: {
      ko: "flags 의 첫 비트는 브로드캐스트 플래그입니다(RFC 2131 4.1절). 주소를 걸기 전에 유니캐스트를 받지 못하는 클라이언트가 이 비트를 1 로 켜면, 서버는 OFFER 와 ACK 를 255.255.255.255 로 브로드캐스트합니다.",
      en: "Bit 0 of flags is the broadcast flag (RFC 2131 section 4.1). When a client that cannot receive unicast before configuring an IP sets it to 1, the server broadcasts OFFER and ACK to 255.255.255.255.",
    },
  },
  {
    prompt: {
      ko: "DHCP 옵션 구역을 앞에서부터 읽다가 번호 0 을 만났다. 다음에 할 일은?",
      en: "Reading a DHCP options area from the start, you reach code 0. What comes next?",
    },
    choices: [
      {
        ko: "다음 바이트를 길이로 읽고 그만큼 건너뛴다",
        en: "Read the next byte as a length and skip that many bytes",
      },
      {
        ko: "옵션 구역이 끝났다고 보고 읽기를 멈춘다",
        en: "Treat it as the end of the options and stop reading",
      },
      {
        ko: "길이 칸이 없으니 그 1바이트만 넘기고 바로 다음 바이트를 번호로 읽는다",
        en: "It has no length byte, so skip just that byte and read the next byte as a code",
      },
      {
        ko: "메시지가 망가졌다고 보고 통째로 버린다",
        en: "Treat the message as corrupt and drop it",
      },
    ],
    answer: 2,
    explanation: {
      ko: "번호 0 은 채움 옵션이고, 255 와 함께 길이 칸 없이 번호 1바이트뿐인 두 옵션입니다(RFC 2132 2, 3.1절). 끝을 알리는 것은 255 이고, 나머지 옵션은 번호 뒤에 길이 1바이트가 옵니다.",
      en: "Code 0 is the pad option; together with 255 it is one of the only two options that are a single code byte with no length (RFC 2132 sections 2 and 3.1). The end marker is 255, and every other option has a length byte after its code.",
    },
  },
];
