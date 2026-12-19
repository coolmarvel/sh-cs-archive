// TCP MSS, 경로 MTU, MSS 고정 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_MSS_CLAMPING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 와 B 는 MTU 1500 링크에 붙어 있고 가운데 R1 과 R2 사이만 MTU 576 이다. R1 에 iptables 의 TCPMSS --clamp-mss-to-pmtu 를 걸고 A 가 B 에 TCP 로 접속했다. B 가 받은 SYN 의 MSS 와 그 효과는?",
      en: "A and B sit on MTU 1500 links with only the middle R1-R2 link at MTU 576. With iptables TCPMSS --clamp-mss-to-pmtu on R1, A opens a TCP connection to B. What MSS does B see in the SYN, and what does it change?",
    },
    choices: [
      {
        ko: "1460: MSS 고정은 첫 Frag Needed 를 받은 뒤에야 움직인다",
        en: "1460, because clamping only acts after the first Frag Needed",
      },
      {
        ko: "1452: PPPoE 몫 8바이트를 늘 더 뺀다",
        en: "1452, because it always subtracts 8 bytes for PPPoE as well",
      },
      {
        ko: "536: R1 이 나가는 링크 MTU 576 에서 40 을 뺀 값으로 SYN 을 고쳐 써서, 처음부터 작은 세그먼트가 오가고 Frag Needed 가 생기지 않는다",
        en: "536: R1 rewrites the SYN to outgoing link MTU 576 minus 40, so small segments flow from the start with zero Frag Needed",
      },
      {
        ko: "556: 576 에서 IP 헤더만 빼므로 세그먼트가 여전히 한 번씩 쪼개진다",
        en: "556, because only the IP header is subtracted, so segments still get fragmented",
      },
    ],
    answer: 2,
    explanation: {
      ko: "TCPMSS 는 지나가는 SYN 과 SYN-ACK 의 MSS 를 경로 MTU 에서 IPv4 는 40(IPv6 는 60)을 뺀 값으로 고친다. 실험에서 A 가 보낸 1460 은 B 에게 536 으로 닿았고, TCP_MAXSEG 는 처음부터 524(타임스탬프 12바이트 제외)로 고정되어 Frag Needed 가 0개였다.",
      en: "TCPMSS rewrites passing SYN and SYN-ACK MSS values to path MTU minus 40 for IPv4 (60 for IPv6). In the lab A sent 1460, B saw 536, TCP_MAXSEG stayed at 524 (minus 12 B timestamps) from the start, and 0 Frag Needed messages were sent.",
    },
  },
  {
    prompt: {
      ko: "IP 의 조각(fragment)과 TCP 의 세그먼트(segment)의 차이로 옳은 것은?",
      en: "Which statement accurately contrasts an IP fragment with a TCP segment?",
    },
    choices: [
      {
        ko: "조각을 하나 잃으면 그 조각만 재전송하고, 세그먼트를 하나 잃으면 연결이 끊긴다",
        en: "Losing a fragment resends only that fragment, while losing a segment closes the connection",
      },
      {
        ko: "조각은 데이터그램 하나를 링크에 맞춰 자른 것이고 하나만 잃어도 데이터그램 전체가 사라지며, 세그먼트는 각각 오프셋 0 인 온전한 데이터그램이라 잃은 것만 다시 보낸다",
        en: "A fragment splits one datagram to fit a link and losing one discards the whole datagram, while each TCP segment is a complete offset-0 datagram resent individually if lost",
      },
      {
        ko: "둘 다 Fragment Offset 을 써서 목적지가 바이트 순서를 맞춘다",
        en: "Both rely on Fragment Offset to order bytes at the destination",
      },
      {
        ko: "TCP 세그먼트는 항상 DF 비트가 0 이고 라우터가 쪼갠다",
        en: "TCP segments always carry DF=0 so routers can split them",
      },
    ],
    answer: 1,
    explanation: {
      ko: "IP 조각은 데이터그램 하나를 나눈 토막이라 하나만 잃어도 전체가 사라진다. 반면 TCP 가 경로 MTU 에 맞춰 MSS 를 줄여 보낸 세그먼트들은 모두 Fragment Offset 0, MF 0 인 온전한 IP 데이터그램이며 저마다 TCP 순서 번호가 있어 잃은 세그먼트만 재전송한다.",
      en: "IP fragments belong to one datagram, so losing any piece discards the whole datagram. TCP segments sized to the MSS are each complete offset-0, MF-0 IP datagrams with their own sequence numbers, so only a lost segment is resent.",
    },
  },
  {
    prompt: {
      ko: "리눅스의 기본 소켓 설정 IP_PMTUDISC_WANT(ip_no_pmtu_disc = 0)에서 패킷이 나갈 때 DF 비트가 결정되는 방식은?",
      en: "Under Linux's default IP_PMTUDISC_WANT (ip_no_pmtu_disc = 0), how is the DF bit decided when sending a packet?",
    },
    choices: [
      {
        ko: "모든 패킷에 크기와 무관하게 항상 DF 를 끈다",
        en: "DF is always cleared regardless of packet size",
      },
      {
        ko: "경로 MTU 안에 들면 DF 를 켜고, 처음부터 경로 MTU 보다 크면 출발지가 직접 쪼개 DF 없이 보낸다",
        en: "If it fits the path MTU, DF is set; if it is already larger, the source fragments it locally and sends without DF",
      },
      {
        ko: "처음부터 경로 MTU 보다 크면 항상 예외를 던지고 절대 쪼개지 않는다",
        en: "If larger than the path MTU, it always throws an error and never fragments",
      },
      {
        ko: "UDP 에는 DF 를 켜고 TCP 에는 항상 DF 를 끈다",
        en: "DF is enabled for UDP and always disabled for TCP",
      },
    ],
    answer: 1,
    explanation: {
      ko: "IP_PMTUDISC_WANT(ping -M want)는 크기에 따라 갈린다. 경로 MTU 안에 드는 패킷은 DF 를 켜고 나가 경로 중간의 더 좁은 링크에서 Frag Needed 를 받으며, 처음부터 경로 MTU 보다 큰 패킷은 출발지가 직접 쪼개 DF 없이 보낸다.",
      en: "IP_PMTUDISC_WANT (ping -M want) branches by size: datagrams fitting the path MTU go out with DF set to discover narrower links, while datagrams already too large are fragmented locally by the source without DF.",
    },
  },
];
