import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_TRACEROUTE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 traceroute 를 옵션 없이 실행했다. 무엇을 받고 목적지에 닿았다고 판단하는가?",
      en: "Linux traceroute runs with default options. What reply tells it the destination has been reached?",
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
      ko: "리눅스 traceroute 기본 방식은 있을 것 같지 않은 UDP 포트(33434 부터 1씩 증가)로 탐침을 보내고, 목적지가 돌려주는 Port Unreachable(3, 3)로 종료한다. Echo Reply 는 -I 와 윈도우 tracert, TCP RST 는 -T 의 끝이다.",
      en: "Linux traceroute sends UDP probes to unlikely ports starting at 33434 and ends upon receiving Port Unreachable (3, 3). Echo Reply ends -I and Windows tracert, while TCP RST ends -T.",
    },
  },
  {
    prompt: {
      ko: "traceroute 출력의 2번 줄에 찍히는 라우터 R2 의 주소 10.0.2.2 는 기본적으로 R2 의 어느 인터페이스 주소일까요?",
      en: "By default on Linux, which interface of router R2 supplies the address 10.0.2.2 shown on hop 2 of traceroute?",
    },
    choices: [
      {
        ko: "R2 가 출발지 A 쪽으로 Time Exceeded 를 내보내는 인터페이스 주소",
        en: "The exiting interface R2 uses to send Time Exceeded back toward A",
      },
      {
        ko: "R2 가 목적지 B 로 패킷을 내보내는 인터페이스 주소",
        en: "The interface R2 uses toward destination B",
      },
      { ko: "R2 의 루프백 주소 127.0.0.1", en: "R2's loopback address 127.0.0.1" },
      { ko: "도착지 호스트 B 가 대신 적어 준 주소", en: "An address filled in by host B" },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스 기본(icmp_errors_use_inbound_ifaddr = 0)은 오류 메시지를 출발지 쪽으로 내보내는 인터페이스의 주 주소를 출발 주소로 쓴다. 켜면 패킷이 들어온 인터페이스 주소를 쓴다.",
      en: "By default (icmp_errors_use_inbound_ifaddr = 0), Linux sets the error source IP to the primary IP of the exiting interface toward the sender; enabling it uses the inbound interface instead.",
    },
  },
  {
    prompt: {
      ko: "traceroute 에서 일부 홉에 별표(*)가 찍히는 흔한 원인과 매뉴얼이 권하는 완화 옵션은 무엇일까요?",
      en: "What common cause makes traceroute print asterisks (*) at a hop, and which option does the manual suggest?",
    },
    choices: [
      {
        ko: "기본 16개 동시 탐침(-N)이 ICMP 속도 제한에 걸릴 수 있으며 -N 1 로 하나씩 보낸다",
        en: "Default 16 simultaneous probes (-N) hit ICMP rate limiting; try -N 1 to send one probe at a time",
      },
      {
        ko: "UDP 포트가 65535 를 넘어서며 -p 80 으로 고친다",
        en: "UDP ports exceed 65535; pass -p 80",
      },
      {
        ko: "DF 플래그가 기본으로 켜져 있어 -M dont 로 끈다",
        en: "DF is on by default; disable it with -M dont",
      },
      {
        ko: "최대 홉이 3으로 제한되어 있어 -m 10 으로 늘린다",
        en: "Max hops defaults to 3; raise it with -m 10",
      },
    ],
    answer: 0,
    explanation: {
      ko: "라우터 무응답이나 방화벽 필터링 외에, 기본 동시 탐침 16개(-N)가 몰려 ICMP 응답 속도 제한에 걸리는 일이 잦다. 실험에서도 B 가 10개 중 6개만 답했고 IcmpOutRateLimitHost 4 가 찍혔다.",
      en: "Besides silent routers and firewalls, sending 16 simultaneous probes (-N) often trips ICMP rate limiting (the lab saw 6 replies out of 10 with IcmpOutRateLimitHost 4). Setting -N 1 avoids the burst.",
    },
  },
];
