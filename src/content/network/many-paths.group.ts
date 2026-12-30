// 네트워크 > 인터넷 계층의 "길이 여럿일 때" 묶음 (plans/0003, NET-021).
// 비용이 같은 길 둘을 나눠 쓰는 법에서 시작해 주소 하나를 함께 맡은 게이트웨이, 가는 길과 오는 길이 다를 때, 같은 주소를 여러 곳에 두는 것까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const MANY_PATHS_GROUP: GroupEntry = group(
  "many-paths",
  { ko: "길이 여럿일 때", en: "When there is more than one path" },
  {
    ko: "길이나 라우터를 둘 이상 두어 나눠 쓰고 서로를 대신하게 하는 방법과, 그 때문에 순서가 뒤바뀌고 답이 버려지는 일",
    en: "How to share the load over several paths and let routers stand in for each other, and why that can put packets out of order or get answers dropped",
  },
  [
    lesson({
      slug: "equal-cost-paths",
      title: {
        ko: "비용이 같은 길 둘에 나눠 보내기",
        en: "Sharing two equal paths",
      },
      summary: {
        ko: "비용이 같은 길을 둘 다 적어 두고 주소와 포트를 셈해 연결마다 하나를 고르는 것, 연결 하나가 길 하나의 빠르기를 넘지 못하는 까닭, 길이 늘거나 빠질 때 옮겨 가는 연결",
        en: "Keeping both paths of equal cost and picking one per connection by a sum over addresses and ports, why one connection never beats one path, and which connections move when a path is added or lost",
      },
      keywords: {
        ko: ["ECMP", "등가 다중 경로", "다중 경로", "부하 분산", "흐름", "5-튜플 해시", "다음 홉"],
        en: [
          "ECMP",
          "equal-cost multipath",
          "multipath",
          "load sharing",
          "flow hash",
          "5-tuple",
          "next hop",
          "resilient hashing",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "packet-by-packet",
      title: {
        ko: "패킷마다 번갈아 보내면 느려지는 까닭",
        en: "Why taking turns packet by packet is slower",
      },
      summary: {
        ko: "길 둘에 한 장씩 번갈아 보내면 순서가 뒤바뀌어 잃지 않은 패킷을 잃은 줄 아는 것, 두 길의 차이를 0에서 20ms 까지 벌리며 잰 시간, 흐름마다 나누면 괜찮은 까닭",
        en: "Sending packets over two paths in turns changes their order and makes TCP believe in losses that never happened, times measured with 0 to 20 ms between the paths, and why splitting by flow is fine",
      },
      keywords: {
        ko: [
          "순서 뒤바뀜",
          "라운드 로빈",
          "중복 ACK",
          "빠른 재전송",
          "본딩",
          "혼잡 창",
          "RACK",
          "balance-rr",
        ],
        en: [
          "packet reordering",
          "out of order",
          "per-packet load balancing",
          "round robin",
          "duplicate ACK",
          "spurious retransmission",
          "RACK",
          "bonding",
          "balance-rr",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "forked-traceroute",
      title: {
        ko: "없는 길이 보이는 traceroute",
        en: "When traceroute shows a path that is not there",
      },
      summary: {
        ko: "탐침마다 포트가 달라 갈림길에서 흩어지는 것, 그래서 이어져 있지 않은 두 라우터가 앞뒤로 찍히는 것, 포트를 묶어 한 길만 따라가는 법",
        en: "Probes with different ports scatter at a fork, so two routers that are not connected end up on neighboring lines, and how fixed ports follow a single path",
      },
      keywords: {
        ko: [
          "traceroute",
          "파리 traceroute",
          "Paris traceroute",
          "탐침",
          "홉",
          "경로 추적",
          "갈라진 길",
          "ECMP",
        ],
        en: ["traceroute", "Paris traceroute", "probe", "hop", "false link", "diamond", "ECMP"],
      },
      status: "published",
    }),
    lesson({
      slug: "shared-gateway-address",
      title: {
        ko: "게이트웨이 둘이 주소 하나를 함께 쓰기",
        en: "Two gateways sharing one address",
      },
      summary: {
        ko: "PC 가 하나만 아는 게이트웨이를 라우터 둘이 함께 맡는 VRRP, 1초마다 알리고 3.6초 만에 이어받는 셈, MAC 까지 함께 써서 PC 가 바뀐 줄 모르는 것",
        en: "VRRP lets two routers look after the one gateway a PC knows: a message every second, a takeover after 3.6 seconds, and a shared MAC so that the PC never notices",
      },
      keywords: {
        ko: [
          "VRRP",
          "가상 IP",
          "VIP",
          "가상 MAC",
          "게이트웨이 이중화",
          "대표 라우터",
          "예비 라우터",
          "keepalived",
          "HSRP",
        ],
        en: [
          "VRRP",
          "virtual IP",
          "VIP",
          "virtual MAC",
          "gateway redundancy",
          "failover",
          "keepalived",
          "HSRP",
          "preempt",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "gateway-blind-spots",
      title: {
        ko: "대표 게이트웨이가 모르는 것",
        en: "What the active gateway cannot see",
      },
      summary: {
        ko: "바깥쪽 선이 끊겨도 대표가 그대로라 패킷이 모두 버려지는 것, 선을 지켜보다 우선값을 깎는 법, 서로 못 들어 둘 다 대표가 될 때 괜찮은 경우와 아닌 경우",
        en: "A gateway whose outside link is dead still stays active and drops everything, how it can watch the link and lower its priority, and when two active routers do harm and when they do not",
      },
      keywords: {
        ko: ["스플릿 브레인", "인터페이스 추적", "우선값", "VRRP", "블랙홀"],
        en: [
          "split brain",
          "interface tracking",
          "track_interface",
          "priority",
          "VRRP",
          "black hole",
          "dual master",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "stateful-return-path",
      title: {
        ko: "답이 다른 문으로 돌아오면",
        en: "When the answer comes back through another door",
      },
      summary: {
        ko: "연결을 기억하는 방화벽이 길마다 따로 있을 때 답이 다른 쪽으로 와서 버려지는 것, 열린 연결의 길이 바뀌면 생기는 일, 표를 서로 베껴 두는 법",
        en: "With a firewall that remembers connections on each path, answers that return by the other one are dropped, what happens when an open connection changes paths, and how copying the tables helps",
      },
      keywords: {
        ko: ["상태 기반 방화벽", "연결 추적", "비대칭 경로", "conntrack", "방화벽 이중화"],
        en: [
          "stateful firewall",
          "connection tracking",
          "conntrack",
          "asymmetric routing",
          "conntrackd",
          "state sync",
          "UNREPLIED",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "reverse-path-check",
      title: { ko: "온 길을 거꾸로 따져 보기", en: "Checking the way back" },
      summary: {
        ko: "보낸 주소로 돌아갈 선이 들어온 선과 같은지 보아 남의 주소를 적은 패킷을 버리는 것, 오가는 선이 다르면 멀쩡한 답도 버려지는 까닭, 느슨하게 볼 때 놓치는 것",
        en: "Dropping packets with someone else's address by asking whether the way back is the link they came in on, why honest replies are dropped when the two directions differ, and what the loose check misses",
      },
      keywords: {
        ko: ["역경로 확인", "주소 위조", "IP 스푸핑", "rp_filter", "uRPF", "BCP 38"],
        en: [
          "reverse path filtering",
          "uRPF",
          "rp_filter",
          "IP spoofing",
          "BCP 38",
          "ingress filtering",
          "strict mode",
          "loose mode",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "anycast",
      title: { ko: "같은 주소가 여러 곳에: 애니캐스트", en: "One address in many places: anycast" },
      summary: {
        ko: "서울과 런던이 같은 주소를 알려 손님마다 다른 곳에 닿는 것, 한 곳이 끊기면 저절로 옮겨 가지만 열린 연결은 끊기는 까닭, 서버가 멈추면 알리던 것도 거두어야 하는 까닭",
        en: "Seoul and London announce one address and each customer reaches one of them, why traffic moves by itself when a place is cut off while open connections break, and why a stopped server must take its announcement back",
      },
      keywords: {
        ko: ["애니캐스트", "루트 서버", "BGP", "DNS", "CDN", "헬스 체크"],
        en: ["anycast", "root server", "BGP", "DNS", "CDN", "health check", "withdraw", "failover"],
      },
      status: "published",
    }),
  ],
);
