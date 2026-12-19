import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_BLACKHOLE_AND_V6_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버 B 의 링크는 MTU 1500, 경로 가운데 링크는 1400 이다. 그 앞 라우터가 ICMP 가운데 Frag Needed 만 버리면, 클라이언트가 B 에서 200,000바이트 파일을 HTTP 로 받을 때 어떤 일이 생길까요?",
      en: "Server B has MTU 1500 and a bottleneck link has MTU 1400. If the router drops only Frag Needed, what happens during a 200,000-byte HTTP download from B?",
    },
    choices: [
      {
        ko: "라우터가 큰 세그먼트를 쪼개 넘겨 조금 느리게 끝난다",
        en: "The router fragments large segments so it finishes slightly slower",
      },
      {
        ko: "라우터가 B 에게 TCP RST 를 보내 즉시 실패한다",
        en: "The router sends TCP RST to B so it fails at once",
      },
      {
        ko: "작은 응답 헤더는 오지만 본문은 오지 않고 시간 초과로 끝난다",
        en: "The small HTTP header arrives, but the body never arrives and it times out",
      },
      {
        ko: "B 가 처음부터 1400 에 맞춰 보내므로 문제 없다",
        en: "B sizes segments to 1400 from the start with no issue",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리눅스 TCP 는 DF 를 켜므로 R2 가 1500B 세그먼트를 버리고 Frag Needed 를 보내려 하지만 방화벽이 막는다. B 는 줄여야 함을 모른 채 재전송만 하다 시간 초과(curl 28)로 멈춘다.",
      en: "Linux TCP sets DF, so R2 drops 1500-byte segments and its Frag Needed is blocked. Blind to the 1400 MTU, B keeps retransmitting until timeout (curl exit 28).",
    },
  },
  {
    prompt: {
      ko: "ICMP 가 막힌 PMTUD 블랙홀 환경에서 ICMP 에 기대지 않고 TCP 가 직접 크기를 탐색하는 방법과 리눅스 설정은 무엇일까요?",
      en: "Which mechanism lets TCP probe Path MTU directly without relying on ICMP, and which Linux sysctl enables it?",
    },
    choices: [
      {
        ko: "PLPMTUD(RFC 4821) 와 net.ipv4.tcp_mtu_probing",
        en: "PLPMTUD (RFC 4821) and net.ipv4.tcp_mtu_probing",
      },
      {
        ko: "ARP Probe(RFC 5227) 와 net.ipv4.icmp_ratelimit",
        en: "ARP Probe (RFC 5227) and net.ipv4.icmp_ratelimit",
      },
      {
        ko: "DHCP snooping 과 net.ipv4.ip_forward",
        en: "DHCP snooping and net.ipv4.ip_forward",
      },
      {
        ko: "NAPT 와 net.ipv4.ping_group_range",
        en: "NAPT and net.ipv4.ping_group_range",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 4821 의 PLPMTUD 는 TCP 같은 윗계층이 패킷 크기를 키워 가며 직접 경로를 잰다. 리눅스 net.ipv4.tcp_mtu_probing 은 0(기본 끔), 1(블랙홀 감지 시), 2(항상)를 고를 수 있다.",
      en: "PLPMTUD (RFC 4821) lets TCP probe packet sizes directly. Linux enables it via net.ipv4.tcp_mtu_probing (0 off by default, 1 on black-hole detection, 2 always).",
    },
  },
  {
    prompt: {
      ko: "IPv6 네트워크에서 ICMPv6 를 방화벽으로 통째로 막아 버리면 같은 링크 안 통신까지 깨지는 까닭은 무엇일까요?",
      en: "Why does blocking all ICMPv6 on a firewall break even local communication on the same IPv6 link?",
    },
    choices: [
      {
        ko: "IPv6 에서는 TCP 3-way 핸드셰이크를 ICMPv6 로 보내기 때문에",
        en: "Because IPv6 sends TCP handshakes inside ICMPv6",
      },
      {
        ko: "ARP 를 대신하는 이웃 찾기(Neighbor Discovery, 유형 133 ~ 137)가 ICMPv6 위에서 동작하기 때문에",
        en: "Because Neighbor Discovery (types 133 to 137), which replaces ARP, runs over ICMPv6",
      },
      {
        ko: "IPv6 주소는 ICMPv6 Echo Reply 로만 배정되기 때문에",
        en: "Because IPv6 addresses are assigned only via Echo Reply",
      },
      {
        ko: "IPv6 DNS 질의가 Next Header 58 을 쓰기 때문에",
        en: "Because IPv6 DNS queries use Next Header 58",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 4861 의 Neighbor Discovery 는 IPv4 의 ARP, Router Discovery, Redirect 를 ICMPv6 유형 133 ~ 137 로 통합한다. ICMPv6 를 모두 막으면 이웃 MAC 주소조차 찾지 못한다.",
      en: "Neighbor Discovery (RFC 4861) replaces ARP, Router Discovery, and Redirect using ICMPv6 types 133 to 137, so dropping all ICMPv6 stops hosts from resolving neighbors.",
    },
  },
];
