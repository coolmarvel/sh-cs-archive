// ICMP 와 ping, traceroute 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_PING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 라우터 R1, R2 를 지나야 닿는 B 에게 ping -c 1 -t 2 를 보냈다. R2 가 돌려보낸 Time Exceeded 안에 담긴 원래 IP 헤더의 TTL 값은?",
      en: "A sends ping -c 1 -t 2 to B, which is reached through routers R1 and R2. In the Time Exceeded that R2 sends back, what TTL does the quoted original IP header show?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "64", en: "64" },
    ],
    answer: 1,
    explanation: {
      ko: "A 가 TTL 2 로 보내고 R1 이 1 로 줄여 넘겼다. R2 는 TTL 이 1 이하라서 버리고, 받은 그대로의 헤더를 담는다. RFC 1122 3.2.2절은 담는 헤더와 데이터가 받은 데이터그램과 같아야 한다고 정하고, RFC 1812 4.3.2.3절은 전달하면서 바꾼 TTL 을 되돌리지 않아도 된다고 적는다. 실험에서도 담긴 헤더는 ttl 1 이었다. 64 는 오류 메시지 자신의 IP 헤더에 R2 가 새로 정한 TTL 이다.",
      en: "A sent TTL 2 and R1 lowered it to 1. R2 drops the packet because its TTL is 1 or less and quotes the header as it received it. RFC 1122 section 3.2.2 requires the quoted header and data to be unchanged from the received datagram, and RFC 1812 section 4.3.2.3 says a router need not undo the TTL change it made while forwarding. In the lab the quoted header showed ttl 1. 64 is the fresh TTL R2 puts in the error message's own IP header.",
    },
  },
  {
    prompt: {
      ko: "리눅스 traceroute 를 옵션 없이 쳤다. traceroute 는 무엇을 받고 목적지에 닿았다고 판단하는가?",
      en: "Linux traceroute is run with no options. What does it receive that tells it it has reached the destination?",
    },
    choices: [
      { ko: "ICMP Echo Reply", en: "ICMP Echo Reply" },
      { ko: "ICMP Time Exceeded 코드 1", en: "ICMP Time Exceeded code 1" },
      {
        ko: "ICMP Destination Unreachable 코드 3(Port Unreachable)",
        en: "ICMP Destination Unreachable code 3 (Port Unreachable)",
      },
      { ko: "TCP RST", en: "TCP RST" },
    ],
    answer: 2,
    explanation: {
      ko: "traceroute(8) 매뉴얼의 기본 방법은 있을 것 같지 않은 포트(33434 부터 탐침마다 1 씩 증가)로 가는 UDP 탐침이고, 목적지 호스트가 ICMP Port Unreachable 을 돌려주면 끝난다. 실험에서도 TTL 3 탐침에 B 가 udp port 33440 unreachable 로 답했다. Echo Reply 는 -I 나 윈도우 tracert 의 끝이고, TCP RST 는 -T 의 끝이다. Time Exceeded 코드 1 은 조각을 다시 맞추다 시간이 다 됐다는 뜻이다(RFC 792).",
      en: "The traceroute(8) manual says the default method sends UDP probes to an unlikely port (33434, then one more for each probe), and the destination host ends the trace by answering with ICMP Port Unreachable. In the lab, B answered the TTL 3 probe with udp port 33440 unreachable. Echo Reply ends -I and Windows tracert, and a TCP RST ends -T. Time Exceeded code 1 means fragment reassembly time was exceeded (RFC 792).",
    },
  },
  {
    prompt: {
      ko: "리눅스 A 에서 ping -c 1 -M do -s 1472 대상 을 치자 From 10.0.1.1 icmp_seq=1 Frag needed and DF set (mtu = 1400) 이 나왔다. 몇 초 뒤 같은 명령을 다시 치면?",
      en: "On Linux host A, ping -c 1 -M do -s 1472 target prints From 10.0.1.1 icmp_seq=1 Frag needed and DF set (mtu = 1400). What happens if the same command is run again a few seconds later?",
    },
    choices: [
      {
        ko: "A 의 커널이 보내기 전에 거절해 ping: sendmsg: Message too large 가 나온다",
        en: "A's kernel refuses before sending and ping prints ping: sendmsg: Message too large",
      },
      {
        ko: "다시 R1 까지 가서 같은 Frag Needed 를 받는다",
        en: "It travels to R1 again and gets the same Frag Needed",
      },
      {
        ko: "A 가 1400 과 120 바이트 두 조각으로 나눠 보내 응답을 받는다",
        en: "A sends it as two fragments of 1400 and 120 bytes and gets a reply",
      },
      {
        ko: "R1 이 기억한 MTU 로 쪼개 넘겨 응답을 받는다",
        en: "R1 fragments it using the MTU it remembers and a reply comes back",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1191 3절에 따라 호스트는 Frag Needed 의 다음 홉 MTU 로 경로 MTU 추정치를 줄여야 한다. 리눅스는 이것을 경로 캐시에 적고(실험에서 ip route get 에 cache expires 599sec mtu 1400), -M do 는 쪼개기를 금지하므로 1500바이트는 보내기 전에 거절된다. 실험의 두 번째 결과가 ping: sendmsg: Message too large 였다. DF 가 켜진 패킷은 라우터도 쪼개지 않는다.",
      en: "Per RFC 1191 section 3, a host must lower its path MTU estimate to the next-hop MTU in the Frag Needed. Linux records it in the route cache (in the lab ip route get showed cache expires 599sec mtu 1400), and -M do prohibits fragmentation, so 1500 bytes are refused before sending. The lab's second run printed ping: sendmsg: Message too large. Routers do not fragment a packet with DF set either.",
    },
  },
  {
    prompt: {
      ko: "B 는 icmp_echo_ignore_all = 1 이라 Echo 에 답하지 않고, TCP 포트 7 은 닫혀 있다. 원시 소켓을 만들 권한이 없는 일반 사용자가 자바 21 에서 InetAddress.getByName(B).isReachable(2000) 을 부르면?",
      en: "Host B has icmp_echo_ignore_all = 1, so it ignores Echo, and its TCP port 7 is closed. An ordinary user without permission to open raw sockets calls InetAddress.getByName(B).isReachable(2000) on Java 21. What is the result?",
    },
    choices: [
      { ko: "2000 ms 뒤 false", en: "false after 2000 ms" },
      { ko: "IOException 을 던진다", en: "It throws an IOException" },
      { ko: "곧바로 false", en: "false right away" },
      { ko: "곧바로 true", en: "true right away" },
    ],
    answer: 3,
    explanation: {
      ko: "자바 21 문서는 특권이 없으면 포트 7 로 TCP 연결을 시도한다고 설명하고, OpenJDK 21 의 tcp_ping4 는 연결이 되거나 ECONNREFUSED 가 오면 참을 돌려준다. 닫힌 포트는 SYN 에 RST 로 답하므로 연결 거부가 곧 살아 있다는 증거가 된다. 실험에서도 uid 1000 은 true(0 ms), 원시 소켓을 쓰는 루트는 Echo 를 무시당해 false(2001 ms)였다.",
      en: "The Java 21 documentation says that without privilege it tries a TCP connection to port 7, and OpenJDK 21's tcp_ping4 returns true when the connection succeeds or is refused (ECONNREFUSED). A closed port answers SYN with RST, so the refusal itself proves the host is alive. In the lab uid 1000 got true (0 ms), while root, which uses a raw socket, had its Echo ignored and got false (2001 ms).",
    },
  },
  {
    prompt: {
      ko: "A 가 처음 보내 보는 리눅스 호스트 B 의 닫힌 UDP 포트 20개로 데이터그램 20개를 한꺼번에 보냈다. B 는 icmp_ratelimit 1000, icmp_ratemask 6168 기본값이다. A 가 받는 Port Unreachable 은 몇 개인가?",
      en: "A sends 20 datagrams at once to 20 closed UDP ports on Linux host B, which has not heard from A before. B has the defaults icmp_ratelimit 1000 and icmp_ratemask 6168. How many Port Unreachables does A receive?",
    },
    choices: [
      { ko: "1개", en: "1" },
      { ko: "6개", en: "6" },
      { ko: "20개", en: "20" },
      { ko: "0개. Port Unreachable 은 보내지 않는다", en: "0. Port Unreachable is never sent" },
    ],
    answer: 1,
    explanation: {
      ko: "기본 마스크 6168 에는 Destination Unreachable(유형 3)이 들어 있어 속도 제한을 받는다. 커널의 inet_peer_xrlim_allow 는 상대마다 간격의 6배(XRLIM_BURST_FACTOR 6) 크기인 토큰 버킷을 두고, 처음 보는 상대는 가득 찬 버킷으로 시작한다. 그래서 6개가 바로 나가고 나머지 14개는 막힌다. 실험에서도 포트 40000 ~ 40005 의 6개가 왔고 B 의 IcmpOutRateLimitHost 가 14 였다. icmp_ratelimit 를 0 으로 하면 20개가 다 온다.",
      en: "The default mask 6168 includes Destination Unreachable (type 3), so it is rate limited. The kernel's inet_peer_xrlim_allow keeps a token bucket per target sized 6 times the interval (XRLIM_BURST_FACTOR 6), and a new target starts with a full bucket. So 6 go out at once and the other 14 are suppressed. In the lab A got 6, for ports 40000 to 40005, and B's IcmpOutRateLimitHost was 14. With icmp_ratelimit set to 0 all 20 come back.",
    },
  },
  {
    prompt: {
      ko: "서버 B 의 링크는 MTU 1500, 클라이언트 쪽 경로의 한 링크는 1400 이다. 그 앞 라우터가 ICMP 가운데 Frag Needed 만 버리게 설정됐다. 클라이언트가 B 에서 200,000바이트 파일을 HTTP 로 받으면?",
      en: "Server B's link has MTU 1500 and one link on the path to the client has 1400. The router in front of it is set to drop only Frag Needed among ICMP messages. What happens when the client downloads a 200,000-byte file from B over HTTP?",
    },
    choices: [
      {
        ko: "라우터가 큰 세그먼트를 쪼개 넘기므로 조금 느리게 끝난다",
        en: "The router fragments the large segments, so it finishes a little slower",
      },
      {
        ko: "라우터가 B 에게 TCP RST 를 보내 곧바로 실패한다",
        en: "The router sends B a TCP RST and it fails at once",
      },
      {
        ko: "작은 응답 헤더는 오지만 본문은 오지 않고 시간 초과로 끝난다",
        en: "The small response header arrives but the body never does, and it ends in a timeout",
      },
      {
        ko: "B 가 처음부터 1400 에 맞춰 보내므로 아무 문제 없다",
        en: "B sizes its segments for 1400 from the start, so nothing goes wrong",
      },
    ],
    answer: 2,
    explanation: {
      ko: "리눅스는 TCP 세그먼트에 DF 를 켜므로 라우터는 큰 세그먼트를 쪼개지 못하고 버린 뒤 Frag Needed 를 보내려 한다. 그 메시지가 막히면 B 는 줄여야 한다는 것을 끝내 모르고 같은 큰 세그먼트만 다시 보낸다. RFC 2923 2.1절이 말하는 PMTUD 블랙홀이다. 실험 결과는 200 0 bytes 10.026130s, curl 종료 값 28 이었다. Frag Needed 를 허용하거나 tcp_mtu_probing 같은 PLPMTUD(RFC 4821)로 고친다.",
      en: "Linux sets DF on TCP segments, so the router cannot fragment a large one; it drops it and tries to send Frag Needed. With that message blocked, B never learns it must shrink and keeps resending the same large segment. This is the PMTUD black hole of RFC 2923 section 2.1. The lab result was 200 0 bytes 10.026130s with curl exit status 28. The fixes are to allow Frag Needed or to use PLPMTUD (RFC 4821) such as tcp_mtu_probing.",
    },
  },
];
