// 네트워크 > 전송 계층의 "부하 분산 장비" 묶음 (plans/0003, NET-022).
// 주소 하나를 맡아 연결을 나눠 주는 데서 시작해 넘기는 방법 셋, 연결과 요청의 차이, 서버가 보는 손님의 주소, 장비가 쓰러질 때까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const LOAD_BALANCER_GROUP: GroupEntry = group(
  "load-balancer",
  { ko: "부하 분산 장비", en: "Load balancers" },
  {
    ko: "주소 하나로 온 연결을 서버 여럿에 나눠 주는 장비가 하는 일, 넘기는 여러 방법과 그 대가, 장비가 쓰러질 때 연결을 지키는 방법",
    en: "What a device does that shares the connections to one address among many servers, the ways it can hand them on and what each costs, and how to keep connections alive when the device itself fails",
  },
  [
    lesson({
      slug: "one-address-many-servers",
      title: {
        ko: "주소 하나 뒤에 서버 여럿",
        en: "Many servers behind one address",
      },
      summary: {
        ko: "손님이 아는 주소 하나를 분산 장비가 맡아 뒤의 서버들에게 연결을 나눠 주는 것, 첫 조각에서 한 번 고르고 표에 적는 까닭, 말이 없는 연결이 표에서 지워지는 때",
        en: "How a load balancer takes the one address customers know and shares out connections, why it picks once at the first segment and notes it in a table, and when a silent connection drops out of it",
      },
      keywords: {
        ko: ["로드 밸런서", "부하 분산", "VIP", "가상 IP", "IPVS", "연결 표", "유휴 시간", "L4"],
        en: [
          "load balancer",
          "load balancing",
          "VIP",
          "virtual IP",
          "IPVS",
          "connection table",
          "idle timeout",
          "L4",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "rewriting-the-destination",
      title: {
        ko: "받는 주소를 고쳐 넘기기",
        en: "Rewriting the destination",
      },
      summary: {
        ko: "받는 주소만 서버의 것으로 고쳐 넘기고 답에서 되돌리는 방법, 답이 장비를 비켜 가면 손님이 거절하는 까닭, 보낸 주소까지 고칠 때 얻는 것과 잃는 것",
        en: "Handing a connection on by rewriting its destination and putting it back in the answer, why the customer refuses an answer that went around the balancer, and what rewriting the source too gains and costs",
      },
      keywords: {
        ko: ["DNAT", "SNAT", "NAT 모드", "LVS", "IPVS", "주소 고치기", "비대칭 경로", "RST"],
        en: [
          "DNAT",
          "SNAT",
          "NAT mode",
          "LVS",
          "IPVS",
          "address rewriting",
          "asymmetric routing",
          "RST",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "direct-server-return",
      title: {
        ko: "답은 서버가 곧장 보내기",
        en: "Servers that answer directly",
      },
      summary: {
        ko: "MAC 주소만 새로 적어 넘기고 서버가 손님에게 곧장 답하는 방법, 서버들이 같은 주소를 갖고도 ARP 에 대답하지 않아야 하는 까닭, 장비를 지나는 양의 차이",
        en: "Rewriting only the MAC addresses and letting servers answer the customer directly, why servers that share the address must not answer ARP for it, and how much less passes through the balancer",
      },
      keywords: {
        ko: [
          "DSR",
          "직접 답하기",
          "직접 라우팅",
          "arp_ignore",
          "arp_announce",
          "lo",
          "MAC",
          "Maglev",
        ],
        en: [
          "DSR",
          "direct server return",
          "direct routing",
          "arp_ignore",
          "arp_announce",
          "loopback address",
          "MAC rewrite",
          "Maglev",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "envelope-or-letter",
      title: {
        ko: "봉투만 볼까, 편지까지 읽을까",
        en: "The envelope or the letter",
      },
      summary: {
        ko: "주소와 포트만 보고 연결마다 고르는 L4 와 요청을 읽고 요청마다 고르는 L7, 연결 하나에 요청이 몰릴 때의 차이, 경로로 나누기와 암호를 푸는 자리",
        en: "L4 sees addresses and ports and picks per connection, L7 reads requests and picks per request: how they differ when one connection carries everything, choosing by path, and where decryption happens",
      },
      keywords: {
        ko: ["L4", "L7", "4계층", "7계층", "경로로 나누기", "TLS 종료", "HTTP/2", "SNI"],
        en: [
          "L4",
          "L7",
          "layer 4",
          "layer 7",
          "path-based routing",
          "TLS termination",
          "HTTP/2",
          "SNI",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "the-address-a-server-sees",
      title: {
        ko: "서버가 보는 손님의 주소",
        en: "The address a server sees",
      },
      summary: {
        ko: "장비가 연결을 새로 열면 서버의 기록에 장비의 주소만 남는 까닭, 첫 줄에 손님의 주소를 적어 넘기는 PROXY protocol, 그 줄을 장비에게서만 받아야 하는 이유",
        en: "Why a server logs only the balancer's address when the balancer opens the connection, the PROXY protocol that writes the customer's address in the first line, and why that line must come from the balancer only",
      },
      keywords: {
        ko: [
          "PROXY protocol",
          "프록시 프로토콜",
          "X-Forwarded-For",
          "실제 IP",
          "클라이언트 IP",
          "접속 기록",
          "400 Bad request",
        ],
        en: [
          "PROXY protocol",
          "client IP",
          "real IP",
          "X-Forwarded-For",
          "access log",
          "IP spoofing",
          "400 Bad request",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "when-the-balancer-falls",
      title: {
        ko: "분산 장비가 쓰러지면",
        en: "When the balancer goes down",
      },
      summary: {
        ko: "예비 장비가 주소를 이어받아도 열려 있던 연결이 끊기는 까닭, 연결 표를 베껴 두는 방법과 갓 연 연결, 두 장비가 같은 셈으로 같은 서버를 고르는 방법",
        en: "Why open connections break even when a spare takes over the address, copying the connection table and what becomes of connections just opened, and two balancers that pick the same server by the same sum",
      },
      keywords: {
        ko: [
          "이중화",
          "예비 장비",
          "페일오버",
          "연결 동기화",
          "sync_threshold",
          "sloppy_tcp",
          "Maglev",
        ],
        en: [
          "high availability",
          "failover",
          "active-standby",
          "connection sync",
          "sync_threshold",
          "sloppy_tcp",
          "Maglev",
        ],
      },
      status: "published",
    }),
  ],
);
