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
      ko: "자바 ByteBuffer 로 DHCP 옵션 구역을 읽을 때 m.get() 뒤에 & 255 를 붙이지 않으면 어떤 문제가 생기는가?",
      en: "When parsing DHCP options with a Java ByteBuffer, what goes wrong if you omit & 255 after m.get()?",
    },
    choices: [
      {
        ko: "옵션 끝 표지인 255(0xff)가 부호 있는 byte 로 -1 로 읽혀 끝 조건을 못 찾는다",
        en: "The end-of-options marker 255 (0xff) is read as -1 as a signed byte, so the loop misses the end",
      },
      {
        ko: "ByteBuffer 의 바이트 순서가 리틀 엔디언으로 바뀐다",
        en: "The ByteBuffer switches from big-endian to little-endian",
      },
      {
        ko: "고정 칸 236바이트가 자동으로 300바이트로 늘어난다",
        en: "The 236 fixed bytes grow to 300 bytes automatically",
      },
      {
        ko: "매직 쿠키 99, 130, 83, 99 가 0 으로 지워진다",
        en: "The magic cookie 99, 130, 83, 99 is zeroed out",
      },
    ],
    answer: 0,
    explanation: {
      ko: "자바의 byte 는 -128 ~ 127 부호 있는 정수이므로 0xff(255)를 그대로 읽으면 -1 이 됩니다. & 255 로 부호 없는 0 ~ 255 정수로 바꿔야 옵션 끝(255)과 128 이상 길이를 바르게 읽습니다.",
      en: "Java's byte is signed (-128 to 127), so 0xff (255) reads as -1. Masking with & 255 converts it to an unsigned 0..255 int so both the end marker (255) and lengths >= 128 work properly.",
    },
  },
];
