// IP 조각화와 MTU 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_FRAGMENTATION_MTU_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "헤더 20바이트, DF 가 꺼진 1500바이트 IPv4 데이터그램이 MTU 576 링크를 만났다. 라우터가 만드는 조각의 전체 길이와 헤더의 Fragment Offset 칸 값은?",
      en: "A 1500-byte IPv4 datagram with a 20-byte header and DF off meets an MTU 576 link. What total lengths and Fragment Offset field values do the router's fragments have?",
    },
    choices: [
      {
        ko: "576, 576, 348 이고 칸 값은 0, 556, 1112",
        en: "576, 576 and 348, with field values 0, 556 and 1112",
      },
      {
        ko: "572, 572, 396 이고 칸 값은 0, 552, 1104",
        en: "572, 572 and 396, with field values 0, 552 and 1104",
      },
      {
        ko: "572, 572, 396 이고 칸 값은 0, 69, 138",
        en: "572, 572 and 396, with field values 0, 69 and 138",
      },
      {
        ko: "DF 가 꺼져 있으니 1500 하나를 그대로 넘긴다",
        en: "DF is off, so it forwards the single 1500-byte datagram unchanged",
      },
    ],
    answer: 2,
    explanation: {
      ko: "576 - 20 = 556 을 8 의 배수로 내린 552 가 조각 하나의 데이터다. 데이터 1480 = 552 + 552 + 376 이므로 전체 길이는 572, 572, 396 이다. 오프셋 칸은 8바이트 단위라 0, 552 / 8 = 69, 1104 / 8 = 138 이고, tcpdump 는 이것을 다시 바이트로 바꿔 offset 552, offset 1104 로 찍는다. 실험에서 B 의 링크에 닿은 조각의 깃발과 오프셋 16비트도 2000, 2045, 008a 였다.",
      en: "576 - 20 = 556, rounded down to a multiple of 8, gives 552 bytes of data per fragment. The data is 1480 = 552 + 552 + 376, so the total lengths are 572, 572 and 396. The offset field counts 8-byte units, so it holds 0, 552 / 8 = 69 and 1104 / 8 = 138; tcpdump turns these back into bytes and prints offset 552 and offset 1104. In the lab the flags-and-offset words of the fragments reaching B's link were 2000, 2045 and 008a.",
    },
  },
  {
    prompt: {
      ko: "A 가 먼저 쪼갠 둘째 조각은 전체 1500바이트, MF 켜짐, 오프셋 칸 값 185 다. R1 이 이 조각을 MTU 576 링크에 맞춰 셋으로 다시 쪼갤 때, 셋째 조각의 MF 와 오프셋 칸 값은?",
      en: "The second fragment A made is 1500 bytes in total, with MF set and an offset field of 185. When R1 splits it again into three to fit an MTU 576 link, what are the MF flag and offset field of the third piece?",
    },
    choices: [
      { ko: "MF 켜짐, 오프셋 323", en: "MF set, offset 323" },
      {
        ko: "MF 꺼짐, 오프셋 138: R1 이 만든 마지막 조각이므로",
        en: "MF clear, offset 138, because it is the last piece R1 made",
      },
      { ko: "MF 꺼짐, 오프셋 323", en: "MF clear, offset 323" },
      {
        ko: "MF 켜짐, 오프셋 138: 오프셋은 쪼갠 조각 안에서 0 부터 다시 센다",
        en: "MF set, offset 138, because offsets restart at 0 inside the fragment being split",
      },
    ],
    answer: 0,
    explanation: {
      ko: "원래 조각 뒤에 데이터가 더 있으므로 R1 이 만든 조각은 마지막 것까지 모두 MF 를 켠다. 오프셋도 원래 조각의 오프셋에 이어서 센다. 데이터 1480 을 552, 552, 376 으로 나누면 시작은 바이트 1480, 2032, 2584 이고 칸 값으로는 185, 254, 323 이다. 실험의 4000바이트 ping 에서 B 의 링크에 닿은 2584 MF 396 조각이 바로 이것이다.",
      en: "More data follows the original fragment, so every piece R1 makes, the last included, has MF set. The offsets continue from the original fragment's offset. Splitting its 1480 data bytes into 552, 552 and 376 gives starts at bytes 1480, 2032 and 2584, which are field values 185, 254 and 323. In the lab's 4000-byte ping, the 2584 MF 396 fragment on B's link is exactly this piece.",
    },
  },
  {
    prompt: {
      ko: "조각 셋으로 쪼개진 데이터그램에서 첫 조각이 가는 길에 사라지고 나머지 둘만 리눅스 호스트 B 에 닿았다. ipfrag_time 은 30 이다. B 는 어떻게 하는가?",
      en: "A datagram was split into three fragments. The first one is lost on the way and only the other two reach the Linux host B, where ipfrag_time is 30. What does B do?",
    },
    choices: [
      {
        ko: "A 에게 첫 조각만 다시 보내 달라고 요청한다",
        en: "It asks A to resend just the first fragment",
      },
      {
        ko: "받은 두 조각의 데이터를 빈 곳을 남긴 채 윗계층에 올린다",
        en: "It hands the data of the two fragments up to the next layer, leaving a gap",
      },
      {
        ko: "30초 뒤 두 조각을 버리고, 마지막 조각을 담은 Time Exceeded 코드 1 을 보낸다",
        en: "After 30 seconds it discards both and sends Time Exceeded code 1 quoting the last fragment",
      },
      {
        ko: "30초 뒤 두 조각을 버리고 ICMP 는 보내지 않는다",
        en: "After 30 seconds it discards both and sends no ICMP",
      },
    ],
    answer: 3,
    explanation: {
      ko: "IP 에는 다시 보내기가 없고, 구멍이 남은 데이터그램은 윗계층에 올라가지 않는다. RFC 792 는 첫 조각이 없으면 Time Exceeded 를 보내지 않아도 된다고 하고, 리눅스 ip_expire 는 첫 조각이 들어왔다는 표시가 없으면 카운터만 올리고 돌아간다. 실험에서 첫 조각을 버렸을 때는 ReasmTimeout 과 ReasmFails 만 1씩 늘고 ICMP 는 없었으며, 가운데 조각을 버렸을 때만 첫 조각을 담은 576바이트 Time Exceeded 가 왔다.",
      en: "IP has no retransmission, and a datagram with a hole never goes up to the next layer. RFC 792 says no time exceeded need be sent if fragment zero is not available, and Linux's ip_expire just bumps its counters and returns when the first-fragment flag is missing. In the lab, dropping the first fragment raised only ReasmTimeout and ReasmFails by 1 each with no ICMP, while dropping the middle fragment brought a 576-byte Time Exceeded quoting the first fragment.",
    },
  },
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
      ko: "UDP 데이터의 최대는 IPv4 Total Length 최댓값 65,535 에서 IP 헤더 20 과 UDP 헤더 8 을 뺀 65,507 이다. 하나 더 크면 데이터그램 하나에 담을 수 없어 운영체제가 EMSGSIZE 로 거절하고 자바는 SocketException 을 던진다. 실험에서 65,507바이트는 A 의 링크에 45조각, B 의 링크에 133조각으로 가서 받아졌고, 65,508바이트는 Message too long 이었다. 자바는 데이터그램을 대신 나눠 주지 않는다.",
      en: "The largest UDP payload is the largest IPv4 Total Length, 65,535, minus the 20-byte IP header and the 8-byte UDP header: 65,507. One byte more cannot fit in a single datagram, so the operating system refuses it with EMSGSIZE and Java throws SocketException. In the lab 65,507 bytes went out as 45 fragments on A's link and 133 on B's link and were received, while 65,508 bytes gave Message too long. Java never splits a datagram for you.",
    },
  },
  {
    prompt: {
      ko: "A 와 B 는 MTU 1500 링크에 붙어 있고 가운데 R1 과 R2 사이만 MTU 576 이다. R1 에 iptables 의 TCPMSS --clamp-mss-to-pmtu 를 걸고 A 가 B 에 TCP 로 접속했다. B 가 받은 SYN 의 MSS 와 그 효과는?",
      en: "A and B sit on MTU 1500 links and only the middle R1-R2 link is MTU 576. With iptables TCPMSS --clamp-mss-to-pmtu on R1, A opens a TCP connection to B. What MSS does B see in the SYN, and what does it change?",
    },
    choices: [
      {
        ko: "1460: MSS 고정은 첫 Frag Needed 를 받은 뒤에야 움직인다",
        en: "1460, because clamping only acts after the first Frag Needed",
      },
      {
        ko: "1452: PPPoE 몫 8바이트를 늘 더 뺀다",
        en: "1452, because it always subtracts the 8 bytes of PPPoE as well",
      },
      {
        ko: "536: R1 이 나가는 링크 MTU 576 에서 40 을 뺀 값으로 SYN 을 고쳐 써서, 처음부터 작은 세그먼트가 오가고 Frag Needed 가 생기지 않는다",
        en: "536: R1 rewrites the SYN with its outgoing link MTU 576 minus 40, so small segments flow from the start and no Frag Needed is needed",
      },
      {
        ko: "556: 576 에서 IP 헤더만 빼므로 세그먼트가 여전히 한 번씩 쪼개진다",
        en: "556, because only the IP header is subtracted from 576, so segments still get fragmented once",
      },
    ],
    answer: 2,
    explanation: {
      ko: "TCPMSS 는 지나가는 SYN 의 MSS 를 경로 MTU 에서 IPv4 는 40 을 뺀 값으로 고친다. 실험에서 A 는 1460 을 보냈지만 B 는 536 을 보았고, 반대로 B 의 SYN-ACK 에 실린 1460 도 A 에게는 536 으로 닿았다. TCP_MAXSEG 는 처음부터 524 였고 Frag Needed 는 0개였다. 고정이 없을 때는 MSS 1460 으로 시작해 Frag Needed 2개를 받은 뒤 524 로 내려갔다.",
      en: "TCPMSS rewrites the MSS of passing SYNs to the path MTU minus 40 for IPv4. In the lab A sent 1460 but B saw 536, and B's SYN-ACK carrying 1460 likewise reached A as 536. TCP_MAXSEG was 524 from the start and there were 0 Frag Needed messages. Without clamping the connection started at MSS 1460 and dropped to 524 after 2 Frag Needed messages.",
    },
  },
  {
    prompt: {
      ko: "IPv6 경로에 MTU 1500, 1280, 1500 링크가 차례로 있다. 경로 MTU 를 모르는 A 가 ping -M dont 로 1500바이트 패킷을 보냈다. 1280 링크 앞의 라우터는 어떻게 하는가?",
      en: "An IPv6 path has links of MTU 1500, 1280 and 1500 in order. A, which does not know the path MTU, sends a 1500-byte packet with ping -M dont. What does the router in front of the 1280 link do?",
    },
    choices: [
      {
        ko: "Fragment 헤더를 붙여 1280 과 나머지로 쪼개 넘긴다",
        en: "It adds a Fragment header, splits the packet into 1280 and the rest, and forwards both",
      },
      {
        ko: "IPv6 에는 DF 깃발이 없으니 그냥 넘기고 링크가 알아서 자른다",
        en: "IPv6 has no DF flag, so it forwards the packet and lets the link cut it",
      },
      {
        ko: "아무 알림 없이 버린다. IPv6 에는 이런 오류 메시지가 없다",
        en: "It drops it without any notice, since IPv6 has no error message for this",
      },
      {
        ko: "버리고 mtu 1280 을 담은 Packet Too Big 을 보낸다. 그 뒤 A 가 직접 Fragment 헤더로 쪼개고, 조각 하나의 데이터는 1232바이트다",
        en: "It drops it and sends Packet Too Big with mtu 1280. After that A fragments the packet itself with a Fragment header, 1232 data bytes per fragment",
      },
    ],
    answer: 3,
    explanation: {
      ko: "RFC 8200 에서 IPv6 의 조각 나누기는 출발지만 하고 길 위의 라우터는 하지 않는다. 그래서 -M dont 여도 라우터는 버리고 Packet Too Big 을 돌려보낸다. 실험에서 R1 이 packet too big, mtu 1280 을 보냈고, A 가 1280 을 기억한 뒤에는 Identification 0xad935ec6 의 두 조각으로 직접 쪼갰으며 데이터는 1232바이트와 228바이트였다. 1280 - 40 - 8 = 1232 다.",
      en: "In RFC 8200, IPv6 fragmentation is performed only by source nodes, never by routers along the path. So even with -M dont the router drops the packet and returns Packet Too Big. In the lab R1 sent packet too big, mtu 1280, and once A remembered 1280 it split the packet itself into two fragments with Identification 0xad935ec6, carrying 1232 and 228 data bytes. 1280 - 40 - 8 = 1232.",
    },
  },
];
