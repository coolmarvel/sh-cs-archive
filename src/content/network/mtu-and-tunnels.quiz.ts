// MTU 와 터널 오버헤드 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const MTU_AND_TUNNELS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이더넷 링크의 MTU 1500 에 포함되는 헤더와 제외되는 헤더는 무엇인가?",
      en: "Which headers are counted inside Ethernet's 1500-byte MTU and which are left out?",
    },
    choices: [
      {
        ko: "이더넷 헤더 14바이트와 FCS 4바이트까지 모두 포함한다",
        en: "The 14-byte Ethernet header and 4-byte FCS are both included",
      },
      {
        ko: "IP 헤더는 포함하고 이더넷 같은 링크 계층 헤더는 제외한다",
        en: "The IP header is included and link-layer headers like Ethernet are excluded",
      },
      {
        ko: "IP 헤더와 TCP 헤더를 모두 제외한 순수 애플리케이션 데이터만 센다",
        en: "Only application data is counted, excluding both IP and TCP headers",
      },
      {
        ko: "링크 헤더만 포함하고 IP 헤더는 따로 센다",
        en: "Only the link header is counted while the IP header is separate",
      },
    ],
    answer: 1,
    explanation: {
      ko: "MTU 는 한 링크가 한 번에 실어 나를 수 있는 IP 데이터그램의 최대 크기다. 따라서 IP 헤더는 포함하고 이더넷 헤더 14바이트나 FCS 같은 링크 계층 헤더는 뺀다. TCP 데이터만 세는 값은 MSS 이다.",
      en: "MTU is the largest IP datagram a link can carry at once. It includes the IP header and excludes link-layer framing such as the 14-byte Ethernet header and FCS. Counting only TCP payload is MSS.",
    },
  },
  {
    prompt: {
      ko: "MTU 1500 이더넷 위에 만든 VXLAN 장치의 기본 MTU 가 1450 인 까닭은?",
      en: "Why does a Linux VXLAN device created on an MTU 1500 Ethernet link default to MTU 1450?",
    },
    choices: [
      {
        ko: "VXLAN 표준이 항상 50바이트의 여유 공간을 예약하도록 정했기 때문이다",
        en: "The VXLAN standard always reserves 50 bytes of unused padding",
      },
      {
        ko: "바깥 IPv4 헤더 20, UDP 8, VXLAN 8, 안쪽 이더넷 헤더 14 를 합한 50바이트를 1500 에서 뺐기 때문이다",
        en: "Outer IPv4 (20), UDP (8), VXLAN (8) and inner Ethernet (14) add up to 50 bytes subtracted from 1500",
      },
      {
        ko: "이더넷의 프리앰블과 FCS 를 합한 50바이트를 뺐기 때문이다",
        en: "Ethernet preamble and FCS total 50 bytes and are subtracted",
      },
      {
        ko: "리눅스 커널이 모든 터널 장치의 기본 MTU 를 1450 으로 고정하기 때문이다",
        en: "The Linux kernel hardcodes 1450 as the default MTU for every tunnel device",
      },
    ],
    answer: 1,
    explanation: {
      ko: "VXLAN 은 안쪽 이더넷 프레임 전체를 UDP 와 IPv4 로 감싼다. 바깥 IPv4 헤더 20, UDP 헤더 8, VXLAN 헤더 8(RFC 7348), 안쪽 이더넷 헤더 14 를 더하면 50바이트이므로 1500 에서 50 을 뺀 1450 이 남는다.",
      en: "VXLAN wraps an entire inner Ethernet frame inside UDP and IPv4. Outer IPv4 (20), UDP (8), VXLAN (8, RFC 7348) and inner Ethernet (14) total 50 bytes, leaving 1500 minus 50 equals 1450.",
    },
  },
  {
    prompt: {
      ko: "RFC 791 이 정한 IPv4 의 두 바닥 크기 68바이트와 576바이트의 뜻으로 맞는 것은?",
      en: "What do RFC 791's two IPv4 size floors, 68 bytes and 576 bytes, require?",
    },
    choices: [
      {
        ko: "모든 라우터는 576바이트 미만 패킷을 거절하고 68바이트까지만 재조립한다",
        en: "Every router rejects packets under 576 bytes and reassembles up to 68 bytes",
      },
      {
        ko: "모든 인터넷 모듈은 68바이트를 더 쪼개지 않고 넘길 수 있어야 하고, 모든 목적지는 576바이트를 한 번에든 조각으로든 받을 수 있어야 한다",
        en: "Every internet module must forward 68 bytes without further fragmentation, and every destination must be able to receive 576 bytes in one piece or in fragments",
      },
      {
        ko: "68바이트는 IPv6 최소 MTU 이고 576바이트는 이더넷 최소 프레임 크기다",
        en: "68 bytes is the IPv6 minimum MTU and 576 bytes is Ethernet's minimum frame size",
      },
      {
        ko: "68바이트는 TCP 기본 MSS 이고 576바이트는 PPPoE 최대 MTU 다",
        en: "68 bytes is the default TCP MSS and 576 bytes is the maximum PPPoE MTU",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 791 에서 68바이트는 IPv4 최대 헤더 60바이트에 가장 작은 조각 8바이트를 더한 값으로, 모든 인터넷 모듈이 더 쪼개지 않고 넘길 수 있어야 한다. 리눅스도 veth 에 mtu 67 을 주면 거절하고 68 부터 허용한다. 576바이트는 모든 목적지가 받을 수 있어야 하는 바닥 크기다.",
      en: "In RFC 791, 68 bytes is the 60-byte maximum IPv4 header plus the 8-byte minimum fragment, which every module must forward without further splitting (Linux rejects mtu 67 and accepts 68). 576 bytes is the floor every destination must be able to receive.",
    },
  },
];
