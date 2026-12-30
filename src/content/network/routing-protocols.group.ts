// 네트워크 > 인터넷 계층의 "라우팅 프로토콜" 묶음 (plans/0003, NET-020).
// 라우팅 표의 줄을 누가 적는지에서 시작해 거리 벡터, 링크 상태, 네트워크 사이의 BGP, 그 약한 곳까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const ROUTING_PROTOCOLS_GROUP: GroupEntry = group(
  "routing-protocols",
  { ko: "라우팅 프로토콜", en: "Routing protocols" },
  {
    ko: "라우터가 이웃과 소식을 주고받아 라우팅 표를 채우는 세 가지 방법과, 길이 끊기거나 거짓 소식이 올 때 벌어지는 일",
    en: "Three ways routers fill their tables by exchanging news with neighbors, and what happens when a link breaks or the news is false",
  },
  [
    lesson({
      slug: "where-routes-come-from",
      title: { ko: "라우팅 표의 줄은 누가 적나", en: "Who writes the routing table" },
      summary: {
        ko: "내 카드, 사람, 이웃의 소식을 듣는 프로그램이 저마다 적는 줄, 같은 목적지를 여럿이 알려 줄 때 우선값으로 하나를 고르는 법, 예비 길을 적어 두는 법",
        en: "Rows written by your own cards, by people and by programs that listen to neighbors, how a preference value picks one when several know the same destination, and how to keep a spare way",
      },
      keywords: {
        ko: [
          "라우팅 프로토콜",
          "정적 경로",
          "동적 라우팅",
          "직접 연결",
          "관리 거리",
          "우선값",
          "예비 경로",
          "FRR",
        ],
        en: [
          "routing protocol",
          "static route",
          "dynamic routing",
          "connected route",
          "administrative distance",
          "preference",
          "floating static route",
          "backup route",
          "FRR",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "router-two-jobs",
      title: {
        ko: "길을 정하는 일과 넘기는 일",
        en: "Choosing the way and moving the packet",
      },
      summary: {
        ko: "이웃의 말을 듣고 길을 정하는 제어 평면과 표만 보고 넘기는 전달 평면, 저마다 쓰는 표가 따로인 까닭, 한쪽을 멈췄을 때 벌어지는 일",
        en: "The control plane that listens and chooses, the forwarding plane that only looks at a table, why each has a table of its own, and what happens when one of them stops",
      },
      keywords: {
        ko: ["제어 평면", "컨트롤 플레인", "전달 평면", "데이터 플레인", "포워딩", "RIB", "FIB"],
        en: [
          "control plane",
          "forwarding plane",
          "data plane",
          "forwarding",
          "RIB",
          "FIB",
          "graceful restart",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "distance-vector",
      title: {
        ko: "이웃의 말만 듣고 배우기: 거리 벡터",
        en: "Learning from neighbors: distance vector",
      },
      summary: {
        ko: "이웃이 말한 거리에 1을 더해 적는 RIP, 지금 쓰는 이웃의 말이면 더 멀어져도 받아들이는 까닭, 30초마다 말하고 180초 만에 포기하는 시계",
        en: "RIP adds 1 to the distance a neighbor tells it, why worse news from the neighbor in use is still accepted, and the clocks: speak every 30 seconds, give up after 180",
      },
      keywords: {
        ko: ["거리 벡터", "RIP", "벨만-포드", "홉 수", "이웃 라우터", "수렴"],
        en: [
          "distance vector",
          "RIP",
          "RIPv2",
          "Bellman-Ford",
          "hop count",
          "neighbor",
          "convergence",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "count-to-infinity",
      title: {
        ko: "끊긴 길이 되살아나는 소문: 무한까지 세기",
        en: "The rumor that revives a dead route: count to infinity",
      },
      summary: {
        ko: "끊긴 길을 서로의 말만 믿고 되살리며 거리가 커지는 것, 16 을 끝으로 정한 까닭, 배운 이웃에게 되돌려 말하지 않는 스플릿 호라이즌과 그것이 통하지 않는 세모",
        en: "Two routers revive a dead way by trusting each other while the distance climbs, why 16 is the end, split horizon that never tells a way back, and the triangle where it fails",
      },
      keywords: {
        ko: [
          "무한까지 세기",
          "카운트 투 인피니티",
          "스플릿 호라이즌",
          "포이즌 리버스",
          "라우팅 루프",
          "홉 16",
        ],
        en: [
          "count to infinity",
          "split horizon",
          "poisoned reverse",
          "poison reverse",
          "routing loop",
          "metric 16",
          "triggered update",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "link-state",
      title: {
        ko: "모두가 같은 지도를 갖는다: 링크 상태",
        en: "Everyone holds the same map: link state",
      },
      summary: {
        ko: "제게 붙은 선과 비용만 적은 쪽지가 모두에게 퍼져 같은 지도가 되는 OSPF, 저마다 다익스트라로 셈해 첫걸음만 적는 것, 선이 끊겼을 때",
        en: "OSPF: notes about a router's own links spread to everyone and become one map, each router runs Dijkstra on it and keeps only the first step, and what happens when a link breaks",
      },
      keywords: {
        ko: ["링크 상태", "OSPF", "LSA", "다익스트라", "SPF", "경로 비용", "플러딩", "LSDB"],
        en: [
          "link state",
          "OSPF",
          "LSA",
          "Dijkstra",
          "SPF",
          "cost",
          "flooding",
          "link state database",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "noticing-a-dead-link",
      title: {
        ko: "끊긴 것을 아는 데 걸리는 시간",
        en: "How long it takes to notice a dead link",
      },
      summary: {
        ko: "카드의 신호가 사라지면 바로 알지만 사이에 스위치가 있으면 인사가 끊긴 것으로만 아는 까닭, 40초를 기다리는 OSPF 와 1초 안에 알아채는 BFD 를 잰 결과",
        en: "A lost signal on the card is noticed at once, but with a switch in between only missing hellos tell, and measurements of OSPF waiting 40 seconds and BFD noticing within one",
      },
      keywords: {
        ko: ["BFD", "헬로 패킷", "데드 타이머", "장애 감지", "링크 다운", "페일오버"],
        en: ["BFD", "hello packet", "dead interval", "failure detection", "link down", "failover"],
      },
      status: "published",
    }),
    lesson({
      slug: "path-vector",
      title: {
        ko: "네트워크 사이의 길: BGP 와 번호 목록",
        en: "Between networks: BGP and the list of numbers",
      },
      summary: {
        ko: "네트워크마다 있는 AS 번호를 앞에 붙이며 퍼지는 소식, 제 번호가 보이면 버려 소문이 돌지 않는 것, 번호가 적다고 가깝지는 않은 까닭",
        en: "News that spreads while each network puts its AS number in front, why dropping a list with your own number stops loops, and why fewer numbers does not mean nearer",
      },
      keywords: {
        ko: ["BGP", "AS 번호", "자율 시스템", "AS 경로", "경로 벡터", "인터넷 라우팅"],
        en: [
          "BGP",
          "AS number",
          "autonomous system",
          "AS path",
          "AS_PATH",
          "path vector",
          "internet routing",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "routing-policy",
      title: {
        ko: "짧은 길보다 먼저 보는 것",
        en: "What counts before the shortest path",
      },
      summary: {
        ko: "이웃을 고객, 피어, 상위 사업자로 나누어 값을 매기는 것, 그 값이 번호 수보다 먼저인 것, 알리지 않는 규칙, 가는 길과 오는 길이 다른 까닭",
        en: "Sorting neighbors into customers, peers and providers and giving each a value, why the value comes before the count of numbers, the rule of not telling, and why the way back can differ",
      },
      keywords: {
        ko: [
          "라우팅 정책",
          "로컬 프리퍼런스",
          "피어링",
          "트랜짓",
          "상위 사업자",
          "비대칭 경로",
          "경로 유출",
        ],
        en: [
          "routing policy",
          "local preference",
          "LOCAL_PREF",
          "peering",
          "transit",
          "valley-free",
          "asymmetric routing",
          "route leak",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "route-hijack",
      title: {
        ko: "남의 주소를 알리면: 경로 가로채기",
        en: "Announcing someone else's addresses: route hijacks",
      },
      summary: {
        ko: "같은 주소를 알리면 가까운 곳이, 더 자세한 주소를 알리면 소식을 받은 모두가 속는 까닭, 2008년 유튜브 사건, 서명한 확인표(RPKI)가 막는 것과 못 막는 것",
        en: "Why announcing the same block fools the networks nearby and a more specific one fools everyone who hears it, the YouTube case of 2008, and what a signed table (RPKI) can and cannot stop",
      },
      keywords: {
        ko: ["경로 가로채기", "BGP 하이재킹", "RPKI", "ROA", "유튜브 파키스탄", "BGPsec"],
        en: [
          "route hijack",
          "BGP hijacking",
          "prefix hijack",
          "RPKI",
          "ROA",
          "route origin validation",
          "BGPsec",
          "YouTube Pakistan",
        ],
      },
      status: "published",
    }),
  ],
);
