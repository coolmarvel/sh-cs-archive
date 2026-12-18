// 운영체제의 이름 풀이 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const OS_STUB_RESOLVER_QUIZ: readonly QuizQuestion[] = [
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
      ko: "getent 는 glibc 의 NSS 를 거치므로 hosts: 줄의 순서대로 먼저 /etc/hosts 를 보고 198.51.100.7 을 찾는다. dig 는 DNS 만 묻는 도구라서 /etc/resolv.conf 의 서버에 DNS 질의를 직접 보내고 /etc/hosts 는 보지 않는다. 그래서 DNS 의 답인 NXDOMAIN 이 나온다.",
      en: "getent goes through glibc's NSS, so following the hosts: line it checks /etc/hosts first and finds 198.51.100.7. dig is a DNS-only tool: it sends queries straight to the servers in /etc/resolv.conf without reading /etc/hosts, so it receives NXDOMAIN from DNS.",
    },
  },
  {
    prompt: {
      ko: "리눅스 /etc/resolv.conf 에 search corp.example 과 기본값 options ndots:1 이 적혀 있다. 사용자가 점 없는 짧은 이름 db 를 풀 때 스텁 리졸버가 가장 먼저 묻는 이름은?",
      en: "On Linux, /etc/resolv.conf has search corp.example and the default options ndots:1. When a program looks up the short name db (with zero dots), which name does the stub resolver query first?",
    },
    choices: [
      { ko: "db.corp.example.", en: "db.corp.example." },
      { ko: "db.", en: "db." },
      { ko: "corp.example.db.", en: "corp.example.db." },
      { ko: "www.db.com.", en: "www.db.com." },
    ],
    answer: 0,
    explanation: {
      ko: "resolv.conf(5) 에 따르면 이름에 들어 있는 점의 개수가 ndots(기본 1)보다 작으면 search 목록의 도메인을 차례로 붙여 먼저 묻는다. db 는 점이 0개이므로 db.corp.example. 을 먼저 묻고, 반대로 점이 1개 이상이거나 끝에 점이 있으면 이름 그대로 먼저 묻는다.",
      en: "Per resolv.conf(5), when a name contains fewer dots than ndots (default 1), the resolver appends domains from the search list first. Because db has 0 dots, it tries db.corp.example. first; names with at least ndots dots or a trailing dot are tried as is first.",
    },
  },
  {
    prompt: {
      ko: "한국어 윈도우에서 nslookup 을 실행했을 때 권한 없는 응답: 과 서버: UnKnown 이 찍히는 까닭으로 맞는 것은?",
      en: "On Korean Windows, what do the nslookup lines meaning non-authoritative answer and Server: UnKnown indicate?",
    },
    choices: [
      {
        ko: "DNS 서버가 고장 나서 접속에 실패했다는 뜻이다",
        en: "The DNS server crashed and refused the connection",
      },
      {
        ko: "권한 없는 응답은 AA 비트가 꺼진 리졸버의 답이라는 뜻이고, 서버 UnKnown 은 그 DNS 서버 주소의 PTR 레코드가 없다는 뜻이다",
        en: "Non-authoritative means the reply came from a resolver with AA clear, and Server: UnKnown means the DNS server IP has no PTR record",
      },
      {
        ko: "윈도우 DNS Client 서비스가 꺼져 있어서 캐시를 못 읽었다는 뜻이다",
        en: "The Windows DNS Client service is stopped so the cache could not be read",
      },
      {
        ko: "hosts 파일에 같은 이름이 중복으로 적혀 있다는 뜻이다",
        en: "The hosts file contains a duplicate entry for the same name",
      },
    ],
    answer: 1,
    explanation: {
      ko: "권한 없는 응답은 권한 서버가 아니라 재귀 리졸버가 캐시 등을 거쳐 돌려준 답(AA=0)이라는 정상 표시다. 또 nslookup 은 시작할 때 설정된 DNS 서버 IP 의 이름을 PTR 역조회로 먼저 묻는데, 그 IP 에 PTR 레코드가 없으면 서버 이름을 UnKnown 으로 찍는다.",
      en: "A non-authoritative answer simply means the reply came via a recursive resolver (AA=0) rather than directly from an authoritative server. nslookup also starts with a PTR reverse lookup for the DNS server's IP; when no PTR exists, it prints UnKnown.",
    },
  },
];
