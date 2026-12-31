// 네트워크 > 전송 계층의 "어느 서버로 보낼까" 묶음 (plans/0003, NET-023).
// 차례대로와 연결이 적은 쪽에서 시작해 둘만 뽑기, 이름으로 셈하기, 쓰러진 서버 빼기, 지난번 그 서버로 보내기까지.
import { group, lesson, type GroupEntry } from "../catalog-model";

export const CHOOSING_A_SERVER_GROUP: GroupEntry = group(
  "choosing-a-server",
  { ko: "어느 서버로 보낼까", en: "Choosing a server" },
  {
    ko: "차례대로와 연결이 적은 쪽, 둘만 뽑아 견주기, 서버가 빠져도 자리를 지키는 셈, 쓰러진 서버를 빼고 넣기, 지난번 그 서버로 다시 보내기",
    en: "Taking turns or fewest connections, drawing two and comparing them, a sum that keeps its places when a server leaves, taking broken servers out, and sending customers back to the same server",
  },
  [
    lesson({
      slug: "next-server",
      title: {
        ko: "다음 손님은 누구에게",
        en: "Who gets the next customer",
      },
      summary: {
        ko: "차례대로 주는 방법과 연결이 적은 쪽에 주는 방법이 갈리는 때, 서버의 힘에 맞춰 몫을 정하는 법, 새로 든 서버에 연결이 몰리는 까닭과 천천히 늘리기",
        en: "When taking turns and picking the fewest connections lead to different results, weights for servers of different strength, why new connections rush to a server that has just joined, and how to ease it in",
      },
      keywords: {
        ko: [
          "라운드 로빈",
          "최소 연결",
          "가중치",
          "roundrobin",
          "leastconn",
          "weight",
          "슬로 스타트",
          "부하 분산 알고리즘",
        ],
        en: [
          "round robin",
          "least connections",
          "weighted round robin",
          "leastconn",
          "server weight",
          "slow start",
          "load balancing algorithm",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "two-random-choices",
      title: {
        ko: "둘만 뽑아 덜 바쁜 쪽으로",
        en: "Draw two, take the quieter one",
      },
      summary: {
        ko: "서버 둘만 뽑아 덜 바쁜 쪽에 주어도 짐이 고르게 되는 까닭, 장비가 여럿이고 소식이 늦을 때 가장 한가한 곳을 고르면 모두가 한곳으로 몰리는 일",
        en: "Why drawing two servers and taking the less busy one evens out the load, and how several balancers working from old news all rush to the one server they believe is idle",
      },
      keywords: {
        ko: [
          "두 번 뽑기의 힘",
          "power of two choices",
          "P2C",
          "balance random",
          "random two",
          "몰려가기",
          "늦은 소식",
        ],
        en: [
          "power of two choices",
          "P2C",
          "random two choices",
          "balance random",
          "herd behavior",
          "stale load information",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "consistent-hashing",
      title: {
        ko: "서버가 빠져도 자리를 지키는 셈",
        en: "A sum that keeps its places",
      },
      summary: {
        ko: "이름을 셈해 서버를 고르는 까닭, 나머지로 고르면 서버 하나만 빠져도 대부분 자리를 옮기는 일, 고리에 앉혀 빠진 서버의 것만 옮기는 일관된 해시",
        en: "Why servers are picked by a sum over the name, how a remainder moves almost everything when one server leaves, and consistent hashing, a ring on which only the lost server's share moves",
      },
      keywords: {
        ko: [
          "일관된 해시",
          "consistent hashing",
          "해시 링",
          "가상 노드",
          "나머지 연산",
          "hash-type consistent",
          "캐시 서버",
        ],
        en: [
          "consistent hashing",
          "hash ring",
          "virtual nodes",
          "modulo hashing",
          "hash-type consistent",
          "cache servers",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "taking-a-server-out",
      title: {
        ko: "쓰러진 서버를 알아채고 빼기",
        en: "Noticing a broken server and taking it out",
      },
      summary: {
        ko: "살피는 간격과 연달아 놓친 횟수로 서버를 빼고 넣는 법, 연결만 보면 놓치는 고장, 깊이 물으면 모두 빠지는 까닭, 하던 일을 끝내고 끄는 비우기",
        en: "Taking servers out and putting them back by counting missed checks, faults that a bare connection check cannot see, why asking too deep takes out every server, and draining a server before switching it off",
      },
      keywords: {
        ko: [
          "헬스 체크",
          "상태 검사",
          "health check",
          "드레인",
          "비우고 끄기",
          "무중단 배포",
          "fall rise",
          "재시도",
          "503",
        ],
        en: [
          "health check",
          "fall and rise",
          "connection draining",
          "graceful shutdown",
          "zero-downtime deploy",
          "retry",
          "503",
        ],
      },
      status: "published",
    }),
    lesson({
      slug: "back-to-the-same-server",
      title: {
        ko: "지난번 그 서버로",
        en: "Back to the same server",
      },
      summary: {
        ko: "로그인한 기억이 서버 하나에만 있을 때 생기는 일, 쿠키나 주소로 손님을 같은 서버에 붙드는 방법과 한계, 기억을 서버 밖의 저장소에 두는 방법",
        en: "What happens when only one server remembers a sign-in, holding customers at the same server by a cookie or by address and where that fails, and keeping the memory in a store outside the servers",
      },
      keywords: {
        ko: [
          "스티키 세션",
          "sticky session",
          "세션 어피니티",
          "세션 저장소",
          "쿠키",
          "ip_hash",
          "로그인이 풀림",
        ],
        en: [
          "sticky session",
          "session affinity",
          "session persistence",
          "shared session store",
          "cookie",
          "ip_hash",
        ],
      },
      status: "published",
    }),
  ],
);
