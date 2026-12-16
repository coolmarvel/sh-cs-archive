// DNS 이름 풀이 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_RESOLUTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "캐시가 빈 재귀 리졸버가 www.example.com 의 A 레코드를 푼다. 루트 서버, com 서버, example.com 의 권한 서버에 차례로 물을 때, AA 비트가 켜진 응답에 그 A 레코드를 담아 보내는 쪽은?",
      en: "A recursive resolver with an empty cache resolves the A record of www.example.com. Asking the root server, the com server and the authoritative server for example.com in turn, which one sends that A record in a response with the AA bit set?",
    },
    choices: [
      { ko: "루트 서버", en: "The root server" },
      { ko: "com 서버", en: "The com server" },
      { ko: "example.com 의 권한 서버", en: "The authoritative server for example.com" },
      { ko: "재귀 리졸버 자신", en: "The recursive resolver itself" },
    ],
    answer: 2,
    explanation: {
      ko: "루트와 com 서버는 그 이름의 권한 서버가 아니므로 답 구역이 빈 위임 안내를 보낸다. 권한 구역에 다음 영역의 NS 가, 덧붙임 구역에 그 서버의 주소가 들고 AA 는 꺼져 있다(RFC 9499 의 referral). 영역의 원본 자료로 답하는 example.com 의 권한 서버만 AA 를 켠다(RFC 1035 4.1.1절). 재귀 리졸버가 스텁에게 돌려주는 응답은 RD 와 RA 가 켜지지만 AA 는 꺼져 있다.",
      en: "The root and com servers are not authoritative for that name, so they send referrals with an empty Answer section: the NS records of the next zone in the Authority section, their addresses in the Additional section, and AA clear (a referral in RFC 9499 terms). Only the authoritative server for example.com, answering from the zone's own data, sets AA (RFC 1035 section 4.1.1). The response the recursive resolver returns to the stub has RD and RA set but AA clear.",
    },
  },
  {
    prompt: {
      ko: "com 서버가 example.com 을 안내하며 권한 구역에 example.com. NS ns1.example.com. 을, 덧붙임 구역에 ns1.example.com. A 198.51.100.53 을 넣었다. 덧붙임 구역의 이 A 레코드, 곧 glue 가 꼭 필요한 까닭은?",
      en: "Referring to example.com, the com server puts example.com. NS ns1.example.com. in the Authority section and ns1.example.com. A 198.51.100.53 in the Additional section. Why is this A record (glue) in the Additional section necessary?",
    },
    choices: [
      {
        ko: "서버 이름이 위임한 영역 안에 있어서, 그 주소를 물으려면 바로 그 서버에게 물어야 하기 때문",
        en: "The server's name is inside the delegated zone, so learning its address would mean asking that very server",
      },
      {
        ko: "A 레코드의 TTL 이 NS 레코드보다 길어서",
        en: "The A record has a longer TTL than the NS record",
      },
      {
        ko: "UDP 메시지를 512바이트에 맞춰 채우려고",
        en: "To pad the UDP message to 512 bytes",
      },
      {
        ko: "권한 서버는 재귀를 하지 않으므로 리졸버가 주소를 대신 알려 줘야 해서",
        en: "Authoritative servers do not recurse, so the resolver has to be told the address instead",
      },
    ],
    answer: 0,
    explanation: {
      ko: "ns1.example.com 의 주소는 example.com 영역에 있고, 그 영역의 서버가 바로 ns1.example.com 이다. 주소를 알아야 물을 수 있는데 물어야 주소를 아는 꼴이라서 부모 영역이 주소 레코드를 함께 들고 있다가 위임을 안내할 때 덧붙인다(RFC 1034 4.2.1절). 서버 이름이 잘린 자리 아래에 있을 때만 필요하고, 부모의 권한 자료는 아니다. TTL 의 길이나 메시지 크기와는 관계가 없다.",
      en: "The address of ns1.example.com lives in the example.com zone, and the server for that zone is ns1.example.com itself. You need the address to ask and need to ask to get the address, so the parent zone keeps the address record and adds it when it hands out the delegation (RFC 1034 section 4.2.1). It is needed only when the server's name is below the cut, and it is not authoritative data of the parent. It has nothing to do with TTL lengths or message size.",
    },
  },
  {
    prompt: {
      ko: "어느 영역 파일에서 SOA 레코드의 TTL 은 3600 이고, SOA 의 MINIMUM 칸은 900 이다. 이 영역의 권한 서버가 없는 이름에 NXDOMAIN 으로 답할 때, 리졸버가 이 부정 응답을 캐시해도 되는 시간은?",
      en: "In a zone file the SOA record has a TTL of 3600 and the SOA's MINIMUM field is 900. When the zone's authoritative server answers a missing name with NXDOMAIN, how long may a resolver cache this negative answer?",
    },
    choices: [
      { ko: "3600초", en: "3600 seconds" },
      { ko: "4500초", en: "4500 seconds" },
      { ko: "캐시하면 안 된다", en: "It must not be cached" },
      { ko: "900초", en: "900 seconds" },
    ],
    answer: 3,
    explanation: {
      ko: "권한 서버는 부정 응답의 권한 구역에 영역의 SOA 를 넣고, 그 TTL 을 SOA 레코드의 TTL 과 MINIMUM 가운데 작은 쪽으로 적는다. 이 TTL 이 부정 응답을 캐시해도 되는 시간이므로 900초다(RFC 2308 3, 5절). 두 값을 더하지 않는다. SOA 가 없는 부정 응답이라면 캐시하지 않는 것이 맞지만, 여기서는 SOA 가 들어 있다.",
      en: "The authoritative server puts the zone's SOA in the Authority section of the negative response with its TTL set to the smaller of the SOA record's TTL and MINIMUM. That TTL is how long the negative answer may be cached, so 900 seconds (RFC 2308 sections 3 and 5). The two values are not added. A negative response without an SOA should not be cached, but this one carries the SOA.",
    },
  },
  {
    prompt: {
      ko: "EDNS 없이 UDP 로 보낸 질의의 응답에 TC 비트가 켜져 왔다. 받은 쪽이 보통 하는 일은?",
      en: "A query sent over UDP without EDNS comes back with the TC bit set. What does the receiver normally do?",
    },
    choices: [
      { ko: "잘린 응답을 그대로 쓰고 끝낸다", en: "Use the truncated response as it is and stop" },
      { ko: "같은 질의를 TCP 로 다시 보낸다", en: "Send the same query again over TCP" },
      { ko: "다른 서버에 UDP 로 다시 보낸다", en: "Send it again over UDP to another server" },
      { ko: "RD 비트를 끄고 다시 보낸다", en: "Send it again with the RD bit cleared" },
    ],
    answer: 1,
    explanation: {
      ko: "UDP 메시지는 512바이트까지이고, 더 길면 서버가 잘라서 보내며 TC 를 켠다(RFC 1035 4.2.1절). RFC 7766 은 TC 를 받은 쪽이 TCP 로 다시 묻는 것이 보통의 동작이라고 정리하고, 모든 구현이 TCP 를 지원하라고 못 박았다. dig 도 기본으로 TCP 로 다시 묻고, +ignore 를 줄 때만 잘린 응답에서 멈춘다. 다른 서버에 UDP 로 물어도 같은 크기의 답은 또 잘리고, RD 는 크기와 관계가 없다.",
      en: "A UDP message is limited to 512 bytes; a longer one is truncated by the server, which sets TC (RFC 1035 section 4.2.1). RFC 7766 summarizes that a receiver of TC normally retries over TCP and requires every implementation to support TCP. dig also retries over TCP by default and stops at the truncated response only with +ignore. Asking another server over UDP would truncate an answer of the same size again, and RD has nothing to do with size.",
    },
  },
  {
    prompt: {
      ko: "권한 서버가 www.example.com 의 A 레코드를 TTL 3600 으로 준다. 보안 관리자 없이 돌고 캐시 속성을 하나도 정하지 않은 OpenJDK 21 프로그램에서 InetAddress 가 이 이름을 찾은 결과를 캐시하는 시간은?",
      en: "An authoritative server gives the A record of www.example.com a TTL of 3600. In an OpenJDK 21 program running without a security manager and with no cache properties set, how long does InetAddress cache the result of looking up this name?",
    },
    choices: [
      { ko: "레코드의 TTL 인 3600초", en: "3600 seconds, the record's TTL" },
      { ko: "영원히", en: "Forever" },
      { ko: "30초", en: "30 seconds" },
      { ko: "10초", en: "10 seconds" },
    ],
    answer: 2,
    explanation: {
      ko: "JVM 의 이름 캐시는 레코드의 TTL 을 따르지 않고 networkaddress.cache.ttl 을 따른다. 정하지 않았을 때의 값은 보안 관리자가 있으면 영원히, 없으면 구현이 정하는데, OpenJDK 21 의 java.security 주석과 소스는 30초다. 10초는 못 찾은 결과를 캐시하는 networkaddress.cache.negative.ttl 의 기본값이다. 이 속성들은 보안 속성이라 -D 가 아니라 java.security 나 Security.setProperty 로 정한다.",
      en: "The JVM's name cache does not follow the record's TTL; it follows networkaddress.cache.ttl. When that is not set, the value is forever with a security manager and implementation specific without one, which the java.security comment and source of OpenJDK 21 make 30 seconds. 10 seconds is the default of networkaddress.cache.negative.ttl, for failed lookups. These are security properties, set in java.security or with Security.setProperty rather than with -D.",
    },
  },
  {
    prompt: {
      ko: "리눅스의 /etc/nsswitch.conf 에는 hosts: files dns 가 있고, /etc/hosts 에 198.51.100.7 test.example.com 한 줄을 적었다. /etc/resolv.conf 는 systemd-resolved 가 아니라 바깥의 재귀 리졸버를 가리키고, DNS 에는 test.example.com 이 없다. getent hosts test.example.com 과 dig test.example.com 의 결과로 맞는 것은?",
      en: "On Linux, /etc/nsswitch.conf has hosts: files dns, and /etc/hosts has the line 198.51.100.7 test.example.com. /etc/resolv.conf points to an outside recursive resolver, not systemd-resolved, and DNS has no test.example.com. Which describes the results of getent hosts test.example.com and dig test.example.com?",
    },
    choices: [
      { ko: "둘 다 198.51.100.7 을 보인다", en: "Both show 198.51.100.7" },
      {
        ko: "getent 는 198.51.100.7 을 보이고, dig 는 DNS 의 NXDOMAIN 을 보인다",
        en: "getent shows 198.51.100.7, and dig shows NXDOMAIN from DNS",
      },
      {
        ko: "getent 는 아무것도 찾지 못하고, dig 는 198.51.100.7 을 보인다",
        en: "getent finds nothing, and dig shows 198.51.100.7",
      },
      { ko: "둘 다 아무것도 찾지 못한다", en: "Neither finds anything" },
    ],
    answer: 1,
    explanation: {
      ko: "getent 는 glibc 의 NSS 를 거치므로 hosts: 줄의 순서대로 먼저 /etc/hosts 를 보고 198.51.100.7 을 찾는다. dig 는 DNS 만 묻는 도구라서 /etc/resolv.conf 의 서버에 DNS 질의를 직접 보내고, /etc/hosts 는 보지 않는다. 그래서 DNS 의 답인 NXDOMAIN 이 나온다. hosts 파일에 적은 이름이 getent 로는 보이고 dig 로는 안 보이는 것은 고장이 아니라 이 차이다.",
      en: "getent goes through glibc's NSS, so following the order on the hosts: line it looks in /etc/hosts first and finds 198.51.100.7. dig is a DNS-only tool: it sends DNS queries straight to the servers in /etc/resolv.conf and never looks at /etc/hosts, so it shows the DNS answer, NXDOMAIN. A name from the hosts file showing up with getent but not with dig is not a fault; it is this difference.",
    },
  },
];
