// NAT 와 사설 주소 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAT_PRIVATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "공유기의 바깥 주소는 198.51.100.40 이다. 192.168.0.10 인 A 가 출발 포트 50000 으로 203.0.113.80:443 에 접속해 바깥 끝점 198.51.100.40:50000 을 받았다. 이 연결이 살아 있는 동안 192.168.0.20 인 B 도 출발 포트 50000 으로 같은 203.0.113.80:443 에 접속한다. RFC 4787 과 RFC 5382 를 지키는 NAT 는 어떻게 할까?",
      en: "The router's outside address is 198.51.100.40. A (192.168.0.10) connected from source port 50000 to 203.0.113.80:443 and got the outside endpoint 198.51.100.40:50000. While that connection is alive, B (192.168.0.20) also connects from source port 50000 to the same 203.0.113.80:443. What does a NAT that follows RFC 4787 and RFC 5382 do?",
    },
    choices: [
      {
        ko: "B 에게도 바깥 끝점 198.51.100.40:50000 을 준다",
        en: "Gives B the outside endpoint 198.51.100.40:50000 as well",
      },
      {
        ko: "A 의 줄을 지우고 50000 을 B 에게 넘긴다",
        en: "Removes A's line and hands 50000 to B",
      },
      {
        ko: "B 에게 50000 이 아닌 다른 바깥 포트를 준다",
        en: "Gives B an outside port other than 50000",
      },
      {
        ko: "같은 서버로 가는 연결은 하나뿐이라 B 의 SYN 을 버린다",
        en: "Drops B's SYN, since only one connection to a server is allowed",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 바깥 주소와 포트를 두 안쪽 끝점에 함께 주는 것을 port overloading 이라 하고, 두 RFC 는 이를 금지한다(MUST NOT). 그러면 서버가 198.51.100.40:50000 으로 보낸 답장이 A 의 것인지 B 의 것인지 가릴 수 없기 때문이다. 그래서 B 는 다른 바깥 포트를 받는다. 레슨의 실험에서 리눅스는 B 에게 3732 를 줬고, 돌릴 때마다 번호가 달랐다. 기존 연결을 지우거나 B 를 막는 것은 같은 포트를 쓴 두 응용이 같은 목적지와 통신할 수 있어야 한다는 요구에 어긋난다.",
      en: "Giving the same outside address and port to two inside endpoints is called port overloading, and both RFCs forbid it (MUST NOT): a reply the server sends to 198.51.100.40:50000 could no longer be matched to A or B. So B gets a different outside port. In the lesson's experiment Linux gave B 3732, and the number changed on every run. Removing the existing connection or blocking B would break the requirement that two applications using the same port can both talk to the same destination.",
    },
  },
  {
    prompt: {
      ko: "NAT 가 A 의 SYN 에서 출발지 IP 주소만 192.168.0.10 에서 198.51.100.40 으로 바꾸고 출발지 포트 50000 은 그대로 뒀다. 그런데도 TCP 체크섬을 고쳐야 하는 까닭은?",
      en: "The NAT changed only the source IP address of A's SYN, from 192.168.0.10 to 198.51.100.40, and left the source port 50000 unchanged. Why does the TCP checksum still have to be fixed?",
    },
    choices: [
      {
        ko: "TCP 체크섬이 출발지와 목적지 IP 주소가 든 의사 헤더까지 덮기 때문",
        en: "Because the TCP checksum also covers a pseudo header that holds the source and destination IP addresses",
      },
      {
        ko: "라우터가 TTL 을 64 에서 63 으로 줄였기 때문",
        en: "Because the router lowered the TTL from 64 to 63",
      },
      {
        ko: "NAT 가 TCP 순서 번호도 새로 정하기 때문",
        en: "Because the NAT also picks a new TCP sequence number",
      },
      {
        ko: "TCP 체크섬은 홉마다 다시 계산하도록 정해져 있기 때문",
        en: "Because the TCP checksum must be recomputed at every hop",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 3022 4.1절에 따르면 TCP 와 UDP 의 체크섬은 IP 주소가 든 의사 헤더까지 덮으므로 주소를 바꾸면 고쳐야 한다. 레슨의 실험에서 A 의 TCP 체크섬은 0x1774 에서 0xadca 로 바뀌었고, RFC 1624 의 식에 주소 두 단어의 옛 값과 새 값을 넣으면 같은 값이 나온다. TTL 은 IP 헤더에 있어 IP 헤더 체크섬만 바꾸고, 순서 번호는 그대로이며, 홉마다 다시 계산하는 것은 IP 헤더 체크섬이다.",
      en: "According to RFC 3022 section 4.1, the TCP and UDP checksums cover a pseudo header with the IP addresses, so changing the address means fixing them. In the lesson's experiment A's TCP checksum went from 0x1774 to 0xadca, and RFC 1624's equation with the old and new values of the two address words gives the same result. The TTL lives in the IP header and affects only the IP header checksum, the sequence number stays the same, and it is the IP header checksum that is recomputed at every hop.",
    },
  },
  {
    prompt: {
      ko: "바깥의 192.0.2.77:40000 이 공유기 198.51.100.40:8080 으로 SYN 을 보냈다. NAT 표에 맞는 줄도, 포트 포워딩 규칙도 없다. RFC 5382 의 REQ-4 가 정한 동작은?",
      en: "192.0.2.77:40000 outside sends a SYN to the router at 198.51.100.40:8080. Nothing in the NAT table matches and there is no port forwarding rule. What behavior does RFC 5382 REQ-4 specify?",
    },
    choices: [
      {
        ko: "곧바로 RST 를 보내 연결을 거절한다",
        en: "Refuse the connection at once with an RST",
      },
      {
        ko: "안쪽의 모든 기계에게 SYN 을 복사해 보낸다",
        en: "Copy the SYN to every inside machine",
      },
      {
        ko: "8080 번 포트를 쓰는 안쪽 기계를 ARP 로 찾아 넘긴다",
        en: "Find an inside machine using port 8080 with ARP and pass it on",
      },
      {
        ko: "적어도 6초 동안 응답하지 않고, 그 뒤 ICMP 포트 도달 불가를 보내거나 보안 정책에 따라 조용히 버린다",
        en: "Not respond for at least 6 seconds, then send ICMP Port Unreachable or silently drop it if security policy says so",
      },
    ],
    answer: 3,
    explanation: {
      ko: "REQ-4 는 요청하지 않은 SYN 에 적어도 6초 동안 응답하지 말라고 한다(MUST NOT). 그사이 안쪽에서 같은 연결의 SYN 이 나가면 동시 열기이므로 처음 SYN 을 조용히 버리고, 아니면 ICMP 포트 도달 불가를 보내는 것이 권장이지만(SHOULD) 보안 정책에 어긋나면 조용히 버린다(MUST). 레슨의 리눅스 공유기는 방화벽 규칙 없이 곧바로 RST 를 보냈는데, SYN 이 공유기 자신에게 온 패킷이 되어 커널이 보통의 호스트처럼 거절한 것이다. 바깥 주소와 포트만으로는 안쪽 누구에게 줄지 알 수 없어서 복사하거나 찾아서 넘기는 일은 없다.",
      en: "REQ-4 says the NAT MUST NOT respond to an unsolicited SYN for at least 6 seconds. If an outbound SYN for the same connection goes out in that time, it is a simultaneous open and the original SYN is silently dropped; otherwise the NAT SHOULD send ICMP Port Unreachable, but MUST silently drop it if responding would violate its security policy. The Linux router in the lesson, with no firewall rules, sent an RST at once: the SYN became a packet for the router itself, and the kernel refused it like an ordinary host. The outside address and port alone do not say which inside machine it is for, so nothing is copied or looked up.",
    },
  },
  {
    prompt: {
      ko: "공유기에 `iptables -t nat -A PREROUTING -i wan -p tcp --dport 8080 -j DNAT --to-destination 192.168.0.20:80` 규칙을 넣었다. 바깥의 192.0.2.77:40000 이 198.51.100.40:8080 으로 접속하면 192.168.0.20 인 B 의 서버는 상대를 무엇으로 볼까?",
      en: "The router has the rule `iptables -t nat -A PREROUTING -i wan -p tcp --dport 8080 -j DNAT --to-destination 192.168.0.20:80`. When 192.0.2.77:40000 outside connects to 198.51.100.40:8080, what does the server on B (192.168.0.20) see as its peer?",
    },
    choices: [
      { ko: "198.51.100.40:8080", en: "198.51.100.40:8080" },
      { ko: "192.0.2.77:40000", en: "192.0.2.77:40000" },
      { ko: "192.168.0.1:40000", en: "192.168.0.1:40000" },
      { ko: "198.51.100.40:40000", en: "198.51.100.40:40000" },
    ],
    answer: 1,
    explanation: {
      ko: "DNAT 은 목적지만 192.168.0.20:80 으로 바꾸고 출발지는 건드리지 않는다. 레슨의 실험에서도 B 의 서버 기록에 192.0.2.77 이 남았다. 공유기의 주소가 보이려면 출발지까지 바꾸는 SNAT 이 더 있어야 하는데, 안쪽에서 바깥 주소로 들어오는 헤어핀에서 그렇게 했더니 B 는 상대를 198.51.100.40:57324 로 보았다.",
      en: "DNAT changes only the destination, to 192.168.0.20:80, and leaves the source alone. In the lesson's experiment, too, B's server log showed 192.0.2.77. Seeing the router's address would take an extra SNAT that rewrites the source as well; in the hairpin case, where that was done for inside clients using the outside address, B saw the peer as 198.51.100.40:57324.",
    },
  },
  {
    prompt: {
      ko: "RFC 5382 는 확립된 TCP 연결에 대한 NAT 의 유휴 시간 제한이 얼마보다 짧으면 안 된다고 정할까?",
      en: "According to RFC 5382, the NAT's idle timeout for an established TCP connection must not be shorter than what?",
    },
    choices: [
      { ko: "4분", en: "4 minutes" },
      { ko: "2분", en: "2 minutes" },
      { ko: "2시간 4분", en: "2 hours 4 minutes" },
      { ko: "5일", en: "5 days" },
    ],
    answer: 2,
    explanation: {
      ko: "REQ-5 는 확립된 연결 2시간 4분, 여는 중이거나 닫는 중인 연결 4분을 하한으로 둔다. TCP 킵얼라이브는 켜도 기본 2시간 이상 쉰 뒤에 보내므로(RFC 1122), 2시간보다 조금 더 기다리면 기본 킵얼라이브로 살아 있는 연결을 알아볼 수 있고, 4분은 오가는 중인 패킷을 위한 여유다. 2분은 RFC 4787 의 UDP 매핑 하한이고, 5일은 리눅스 conntrack 의 기본값 432000초다.",
      en: "REQ-5 sets lower bounds of 2 hours 4 minutes for established connections and 4 minutes for connections that are opening or closing. TCP keep-alives, even when on, are sent only after at least 2 idle hours by default (RFC 1122), so waiting slightly over 2 hours lets the NAT recognize a live connection from default keep-alives, and the 4 minutes leave room for packets in flight. 2 minutes is RFC 4787's lower bound for UDP mappings, and 5 days is Linux conntrack's default of 432000 seconds.",
    },
  },
  {
    prompt: {
      ko: "집 공유기의 바깥 인터페이스 주소가 100.64.12.34 로 나온다. 이 주소에 대해 맞는 설명은?",
      en: "The home router's outside interface address shows up as 100.64.12.34. Which statement about this address is right?",
    },
    choices: [
      {
        ko: "RFC 1918 의 네 번째 사설 블록이라 집 안에서 써도 된다",
        en: "It is RFC 1918's fourth private block, so it is fine to use at home",
      },
      {
        ko: "RFC 6598 의 공유 주소 공간이라, 그 바깥에 사업자의 CGN 이 하나 더 있다",
        en: "It is RFC 6598's Shared Address Space, so there is one more NAT, the provider's CGN, beyond it",
      },
      {
        ko: "인터넷에서 경로가 있는 공인 주소라 포트 포워딩만 하면 바깥에서 들어올 수 있다",
        en: "It is a public address routed on the Internet, so port forwarding alone lets outside connections in",
      },
      {
        ko: "RFC 5737 의 문서용 주소라 실제 망에는 나타나지 않는다",
        en: "It is an RFC 5737 documentation address, so it never appears on real networks",
      },
    ],
    answer: 1,
    explanation: {
      ko: "100.64.0.0/10 은 RFC 6598 이 CGN 과 가입자 공유기 사이의 인터페이스에 쓰라고 떼어 둔 공유 주소 공간이다. 사설 주소처럼 인터넷에 경로가 없으므로, 바깥에서 오는 연결은 CGN 의 공인 주소에 먼저 닿고 CGN 의 표에 줄이 없으면 집까지 오지 못한다. 그래서 RFC 6888 은 CGN 이 가입자에게 매핑을 다룰 프로토콜을 주라고 한다(되도록 PCP). RFC 1918 의 블록은 셋뿐이고, RFC 5737 의 문서용 주소는 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 다.",
      en: "100.64.0.0/10 is the Shared Address Space that RFC 6598 set aside for the interfaces between a CGN and subscribers' routers. Like private space it is not routed on the Internet, so a connection from outside reaches the CGN's public address first and cannot get home unless the CGN's table has a line for it. That is why RFC 6888 requires a CGN to give subscribers a protocol for controlling mappings (preferably PCP). RFC 1918 has only three blocks, and RFC 5737's documentation addresses are 192.0.2.0/24, 198.51.100.0/24 and 203.0.113.0/24.",
    },
  },
];
