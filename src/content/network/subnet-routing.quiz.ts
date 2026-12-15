// 서브넷과 라우팅 표 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SUBNET_ROUTING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "호스트 주소 192.168.5.130/25 가 속한 서브넷의 브로드캐스트 주소는?",
      en: "What is the broadcast address of the subnet that the host address 192.168.5.130/25 belongs to?",
    },
    choices: [
      { ko: "192.168.5.127", en: "192.168.5.127" },
      { ko: "192.168.5.128", en: "192.168.5.128" },
      { ko: "192.168.5.255", en: "192.168.5.255" },
      { ko: "192.168.5.254", en: "192.168.5.254" },
    ],
    answer: 2,
    explanation: {
      ko: "/25 의 마지막 바이트 마스크는 10000000, 곧 128 이다. 130 은 10000010 이라 AND 하면 10000000, 곧 네트워크 주소 192.168.5.128 이고, 호스트 비트 7개를 모두 1 로 채우면 11111111, 곧 192.168.5.255 다. 127 은 반대쪽 조각 192.168.5.0/25 의 브로드캐스트, 128 은 네트워크 주소, 254 는 이 조각에서 기계에 줄 수 있는 마지막 주소다.",
      en: "The last-byte mask of /25 is 10000000 (128). 130 is 10000010, so the AND gives 10000000, the network address 192.168.5.128; setting all 7 host bits to 1 gives 11111111, so 192.168.5.255. 127 is the broadcast of the other half, 192.168.5.0/25; 128 is the network address; 254 is the last address you can give to a machine in this subnet.",
    },
  },
  {
    prompt: {
      ko: "RFC 3021 을 따르는 점대점 링크 198.51.100.6/31 에서 양 끝 라우터에 줄 수 있는 주소는?",
      en: "On a point-to-point link 198.51.100.6/31 that follows RFC 3021, which addresses can the two routers at the ends use?",
    },
    choices: [
      { ko: "198.51.100.6 과 198.51.100.7", en: "198.51.100.6 and 198.51.100.7" },
      {
        ko: "없다: .6 은 네트워크 주소, .7 은 브로드캐스트 주소다",
        en: "None: .6 is the network address and .7 the broadcast address",
      },
      { ko: "198.51.100.7 하나", en: "Only 198.51.100.7" },
      { ko: "198.51.100.5 와 198.51.100.6", en: "198.51.100.5 and 198.51.100.6" },
    ],
    answer: 0,
    explanation: {
      ko: "/31 은 호스트 비트가 1개라 주소가 .6 과 .7 둘뿐이다. RFC 3021 은 /31 링크에서 이 두 주소를 네트워크와 브로드캐스트가 아니라 호스트 주소로 읽어야 한다고 정한다(MUST). 그래서 링크 하나에 주소 2개면 된다. .5 와 .6 은 /30 인 198.51.100.4/30 에서 쓰는 두 주소다.",
      en: "/31 leaves one host bit, so the block holds only .6 and .7. RFC 3021 says that on a /31 link these two addresses MUST be read as host addresses rather than network and broadcast, so a link needs just two addresses. .5 and .6 are the two usable addresses of the /30 block 198.51.100.4/30.",
    },
  },
  {
    prompt: {
      ko: "192.0.2.10/26 으로 설정된 기계가 같은 스위치에 꽂힌 192.0.2.70 에게 IP 패킷을 보낸다. 이 기계가 ARP 로 MAC 을 묻는 주소는?",
      en: "A machine configured as 192.0.2.10/26 sends an IP packet to 192.0.2.70, plugged into the same switch. Whose MAC address does it ask for with ARP?",
    },
    choices: [
      { ko: "192.0.2.70", en: "192.0.2.70" },
      { ko: "기본 게이트웨이의 주소", en: "The default gateway's address" },
      { ko: "192.0.2.63", en: "192.0.2.63" },
      {
        ko: "아무것도 묻지 않고 브로드캐스트 MAC 으로 보낸다",
        en: "It asks nothing and sends to the broadcast MAC",
      },
    ],
    answer: 1,
    explanation: {
      ko: "/26 마스크로 뽑으면 .10 은 192.0.2.0, .70 은 192.0.2.64 로 서로 다른 서브넷이다. RFC 1122 3.3.1.1절대로 다른 서브넷이면 게이트웨이를 거치므로, 묻는 것은 기본 게이트웨이의 MAC 이다. 같은 케이블에 있어도 마스크가 정한 서브넷이 다르면 라우터를 거친다. 192.0.2.63 은 192.0.2.0/26 의 브로드캐스트 주소다.",
      en: "Masked with /26, .10 gives 192.0.2.0 and .70 gives 192.0.2.64: different subnets. Under RFC 1122 section 3.3.1.1 a destination in another subnet goes through a gateway, so the machine asks for the default gateway's MAC. Sharing a cable does not matter when the mask puts the hosts in different subnets. 192.0.2.63 is the broadcast address of 192.0.2.0/26.",
    },
  },
  {
    prompt: {
      ko: "라우팅 표에 0.0.0.0/0 (다음 홉 A), 172.16.0.0/12 (B), 172.16.4.0/22 (C), 172.16.4.0/24 (D) 네 줄이 있다. 목적지가 172.16.6.9 인 패킷은 어디로 가는가?",
      en: "A routing table has four rows: 0.0.0.0/0 (next hop A), 172.16.0.0/12 (B), 172.16.4.0/22 (C) and 172.16.4.0/24 (D). Where does a packet for 172.16.6.9 go?",
    },
    choices: [
      { ko: "A", en: "A" },
      { ko: "B", en: "B" },
      { ko: "C", en: "C" },
      { ko: "D", en: "D" },
    ],
    answer: 2,
    explanation: {
      ko: "먼저 맞는 줄만 남긴다. 셋째 바이트 6 은 00000110 이다. /22 마스크의 셋째 바이트 252, 곧 11111100 으로 AND 하면 4 라서 172.16.4.0/22 와 맞고, /24 는 셋째 바이트가 정확히 4 여야 하므로 안 맞는다. 맞는 줄 /0, /12, /22 가운데 가장 긴 /22 가 이겨 C 로 간다. D 는 더 길지만 맞지 않으므로 후보가 아니다.",
      en: "First keep only the rows that match. The third byte, 6, is 00000110. ANDed with the /22 mask's third byte 252 (11111100) it gives 4, so 172.16.4.0/22 matches; /24 needs the third byte to be exactly 4, so it does not. Among the matching /0, /12 and /22, the longest, /22, wins and the packet goes to C. D is longer but does not match, so it is not a candidate.",
    },
  },
  {
    prompt: {
      ko: "자바에서 넷마스크를 `int mask = -1 << (32 - prefix);` 로 만든다. prefix 가 0 이면 mask 는?",
      en: "In Java a netmask is built as `int mask = -1 << (32 - prefix);`. What is mask when prefix is 0?",
    },
    choices: [
      { ko: "0, 곧 0.0.0.0", en: "0, that is 0.0.0.0" },
      { ko: "-1, 곧 255.255.255.255", en: "-1, that is 255.255.255.255" },
      { ko: "ArithmeticException 이 난다", en: "An ArithmeticException is thrown" },
      { ko: "컴파일 오류", en: "A compile error" },
    ],
    answer: 1,
    explanation: {
      ko: "JLS 15.19절에 따르면 왼쪽이 int 인 시프트는 거리의 아래 5비트만 쓴다. 32 는 2진수 100000 이라 아래 5비트가 0 이고, -1 << 32 는 -1 << 0 과 같은 -1 이다. 이 마스크로는 기본 경로 0.0.0.0/0 이 0.0.0.0 하나에만 맞으므로 prefix 0 은 따로 0 으로 처리해야 한다.",
      en: "Per JLS section 15.19, a shift whose left operand is an int uses only the low 5 bits of the distance. 32 is 100000 in binary, so the low 5 bits are 0 and -1 << 32 equals -1 << 0, which is -1. With that mask the default route 0.0.0.0/0 would match only 0.0.0.0, so prefix 0 has to be handled separately as 0.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 RFC 1918 사설 주소가 아닌 것은?",
      en: "Which of these is not an RFC 1918 private address?",
    },
    choices: [
      { ko: "10.255.0.1", en: "10.255.0.1" },
      { ko: "172.31.255.254", en: "172.31.255.254" },
      { ko: "192.168.255.1", en: "192.168.255.1" },
      { ko: "172.32.0.1", en: "172.32.0.1" },
    ],
    answer: 3,
    explanation: {
      ko: "사설 블록은 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 이다. 172.16.0.0/12 는 앞 12비트만 고정이라 둘째 바이트의 앞 4비트가 0001 인 16 ~ 31 이 범위다. 172.31.255.254 는 안에 들고, 둘째 바이트 32 는 00100000 이라 172.32.0.1 은 범위 밖의 공인 주소다.",
      en: "The private blocks are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. 172.16.0.0/12 fixes only the first 12 bits, so the second byte's top 4 bits are 0001 and the range is 16 to 31. 172.31.255.254 is inside; a second byte of 32 is 00100000, so 172.32.0.1 is a public address outside the range.",
    },
  },
];
