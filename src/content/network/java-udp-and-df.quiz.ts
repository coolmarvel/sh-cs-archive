// 자바 DatagramSocket 과 큰 UDP 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_UDP_DF_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자바 DatagramSocket 으로 IPv4 주소에 65,508바이트짜리 DatagramPacket 을 send 하면 어떻게 되는가?",
      en: "What happens when a Java DatagramSocket sends a 65,508-byte DatagramPacket to an IPv4 address?",
    },
    choices: [
      { ko: "IP 가 45조각으로 쪼개 보낸다", en: "IP sends it as 45 fragments" },
      {
        ko: "SocketException: Message too long 이 난다",
        en: "It throws SocketException: Message too long",
      },
      {
        ko: "자바가 데이터그램 둘로 나눠 보낸다",
        en: "Java splits it into two datagrams and sends both",
      },
      {
        ko: "DF 를 켜고 나가 첫 라우터가 조용히 버린다",
        en: "It leaves with DF set and the first router drops it silently",
      },
    ],
    answer: 1,
    explanation: {
      ko: "IPv4 UDP 데이터의 최댓값은 Total Length 65,535 에서 IP 헤더 20 과 UDP 헤더 8 을 뺀 65,507바이트다. 하나 더 큰 65,508바이트는 IP 데이터그램 하나에 담을 수 없어 운영체제가 EMSGSIZE 로 거절하고 자바는 SocketException 을 던진다.",
      en: "The maximum IPv4 UDP payload is 65,535 minus 20 B IP header and 8 B UDP header, which is 65,507 bytes. One byte more cannot fit in one datagram, so the OS returns EMSGSIZE and Java throws SocketException.",
    },
  },
  {
    prompt: {
      ko: "ExtendedSocketOptions.IP_DONTFRAGMENT 를 참으로 켠 자바 DatagramSocket 으로, 첫 링크 MTU 1500 에는 들지만 중간 링크 MTU 576 은 넘는 1472바이트 패킷을 처음 보낼 때 일어나는 일은?",
      en: "With ExtendedSocketOptions.IP_DONTFRAGMENT set to true on a Java DatagramSocket, what happens the first time you send a 1472-byte payload that fits the local 1500 MTU but exceeds a middle 576 link?",
    },
    choices: [
      {
        ko: "send() 호출이 예외 없이 정상 반환되지만 중간 라우터가 버려 목적지에는 닿지 않고, 경로 MTU 576 이 캐시된 다음 전송부터 SocketException 이 난다",
        en: "send() returns normally without throwing while the router drops it silently, and SocketException is thrown only on the next send after Path MTU 576 is cached",
      },
      {
        ko: "자바 런타임이 전송 전에 경로 MTU 를 미리 재고 548바이트로 자동 분할해 보낸다",
        en: "The JVM probes Path MTU beforehand and automatically splits it into 548-byte packets",
      },
      {
        ko: "첫 호출에서 바로 SocketException 이 발생하고 패킷은 첫 링크에도 나가지 않는다",
        en: "The very first send() throws SocketException and nothing leaves the local link",
      },
      {
        ko: "중간 라우터가 DF 비트를 끄고 세 조각으로 나눠 목적지까지 전달한다",
        en: "The middle router clears DF and delivers three fragments to the destination",
      },
    ],
    answer: 0,
    explanation: {
      ko: "첫 1472B(전체 1500B)는 로컬 링크 MTU 1500 안에 들므로 커널이 보내기를 허용해 send() 는 예외 없이 끝난다. 이후 R1 이 버리고 Frag Needed(mtu=576)를 돌려주어 A 커널이 576 을 캐시한 뒤, 두 번째 1472B 호출부터 SocketException: Message too long 이 난다.",
      en: "Because 1472 B (1500 B total) fits the local 1500 MTU, send() succeeds silently; R1 drops it and returns Frag Needed (mtu=576). Once A caches 576, the second 1472 B send throws SocketException: Message too long.",
    },
  },
  {
    prompt: {
      ko: "UDP 기반 프로토콜(예: DNS EDNS)이 흔히 페이로드 상한을 1232바이트로 권하는 까닭은?",
      en: "Why do UDP protocols such as DNS EDNS commonly recommend a 1232-byte payload limit?",
    },
    choices: [
      {
        ko: "자바 DatagramPacket 생성자가 1232바이트 이상 배열을 받지 않기 때문이다",
        en: "Because Java's DatagramPacket constructor rejects arrays larger than 1232 bytes",
      },
      {
        ko: "IPv6 최소 MTU 1280 에서 IPv6 기본 헤더 40 과 UDP 헤더 8 을 뺀 값이라 다른 확장 헤더가 없으면 어느 IPv6 경로에서도 조각화되지 않기 때문이다",
        en: "It equals IPv6 minimum MTU 1280 minus 40 B IPv6 header and 8 B UDP header, avoiding fragmentation across any IPv6 path without extra extension headers",
      },
      {
        ko: "이더넷 최소 프레임 크기 64바이트의 정확히 20배이기 때문이다",
        en: "It is exactly 20 times Ethernet's 64-byte minimum frame size",
      },
      {
        ko: "리눅스 커널이 1232바이트보다 큰 UDP 패킷을 기본적으로 차단하기 때문이다",
        en: "Because the Linux kernel drops UDP packets over 1232 bytes by default",
      },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 에는 TCP 같은 MSS 가 없어 애플리케이션이 직접 크기를 정해야 한다. 1232 = 1280 - 40 - 8 이므로 다른 확장 헤더가 붙지 않는다면 모든 IPv6(및 일반 IPv4 이더넷) 경로에서 IP 조각화 없이 통과한다.",
      en: "UDP has no MSS, so the application owns packet sizing. 1232 = 1280 - 40 - 8 fits IPv6's mandatory 1280 minimum MTU (and standard IPv4 Ethernet) without fragmentation when no extra extension headers are present.",
    },
  },
];
