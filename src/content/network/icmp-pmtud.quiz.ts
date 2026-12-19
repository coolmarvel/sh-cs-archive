import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_PMTUD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 A 에서 ping -c 1 -M do -s 1472 대상을 치자 Frag needed and DF set (mtu = 1400) 이 나왔다. 몇 초 뒤 같은 명령을 다시 치면?",
      en: "On Linux host A, ping -c 1 -M do -s 1472 target prints Frag needed and DF set (mtu = 1400). What happens when the exact same command runs a few seconds later?",
    },
    choices: [
      {
        ko: "A 의 커널이 보내기 전에 거절해 ping: sendmsg: Message too large 가 나온다",
        en: "A's kernel refuses before sending and prints ping: sendmsg: Message too large",
      },
      {
        ko: "다시 R1 까지 가서 같은 Frag Needed 를 받는다",
        en: "It travels to R1 again and gets another Frag Needed",
      },
      {
        ko: "A 가 1400 과 120 바이트 두 조각으로 나눠 보낸다",
        en: "A splits it into 1400 and 120 byte fragments",
      },
      {
        ko: "R1 이 기억한 MTU 로 쪼개 넘겨 응답을 받는다",
        en: "R1 fragments it using its MTU and a reply arrives",
      },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스는 Frag Needed 의 다음 홉 MTU 1400 을 경로 캐시(mtu_expires 기본 600초)에 기록하고, -M do 는 쪼개기를 막으므로 1500B 요청은 송신 전 sendmsg 단계에서 거절된다.",
      en: "Linux caches the next-hop MTU 1400 in the route cache (mtu_expires default 600 s), and with -M do forbidding fragmentation, a 1500-byte packet is rejected locally in sendmsg.",
    },
  },
  {
    prompt: {
      ko: "R1 이 돌려보낸 Frag Needed(유형 3, 코드 4) 안에 담긴 원래 IP 헤더의 TTL 이 63 이 아니라 64 그대로였던 까닭은 무엇일까요?",
      en: "Why did the quoted original IP header inside R1's Frag Needed (Type 3, Code 4) show TTL 64 instead of 63?",
    },
    choices: [
      {
        ko: "리눅스 라우터 ip_forward 가 TTL 을 줄이기 전에 다음 홉 MTU 검사를 먼저 하기 때문에",
        en: "Because Linux ip_forward checks the next-hop MTU before decrementing the TTL",
      },
      {
        ko: "Frag Needed 에는 언제나 64 를 고정값으로 적기 때문에",
        en: "Because Frag Needed always hardcodes 64",
      },
      {
        ko: "DF 가 켜진 패킷은 라우터가 TTL 을 아예 줄이지 않기 때문에",
        en: "Because routers never decrement TTL on packets with DF set",
      },
      {
        ko: "원래 패킷이 R1 을 거치지 않았기 때문에",
        en: "Because the original packet never reached R1",
      },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스 net/ipv4/ip_forward.c 의 판단 순서는 경로 조회, TTL 1 이하 검사, 다음 홉 MTU 검사, TTL 감소 순서다. MTU 검사 시점에는 아직 TTL 을 줄이기 전이라 64 가 그대로 담긴다.",
      en: "In Linux net/ipv4/ip_forward.c, the checks run as route lookup, TTL <= 1, MTU check, then TTL decrement. Because MTU fails before decrement, TTL 64 is quoted unchanged.",
    },
  },
  {
    prompt: {
      ko: "RFC 1191 이 정한 경로 MTU 발견(PMTUD)에서 호스트가 경로 MTU 추정치를 줄이거나 다시 키워 볼 때의 규칙은 무엇일까요?",
      en: "Under RFC 1191 Path MTU Discovery, what limits apply when a host lowers or later raises its Path MTU estimate?",
    },
    choices: [
      {
        ko: "68바이트 아래로 줄이면 안 되며, 다시 키워 보는 시도는 Frag Needed 뒤 최소 5분(권장 10분)이 지나야 한다",
        en: "Never lower below 68 bytes, and wait at least 5 minutes (10 minutes recommended) before probing higher",
      },
      {
        ko: "576바이트 아래로 줄이면 안 되며, 10초마다 다시 키워 본다",
        en: "Never lower below 576 bytes, and probe higher every 10 seconds",
      },
      {
        ko: "한 번 줄인 경로 MTU 는 재부팅 전까지 영구 고정된다",
        en: "Once lowered, Path MTU stays fixed until reboot",
      },
      {
        ko: "경로 MTU 는 다음 홉 MTU 에서 이더넷 헤더 14바이트를 뺀 값이다",
        en: "Path MTU equals next-hop MTU minus the 14-byte Ethernet header",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1191 3절과 4절은 다음 홉 MTU(IP 헤더 포함, 링크 헤더 제외)를 68 미만으로 내리지 말며, 다시 키우는 시도는 5분 미만 금지, 10분 권장으로 정한다. 리눅스 mtu_expires 기본값도 600초(10분)다.",
      en: "RFC 1191 sections 3 and 4 forbid lowering below 68 bytes and require waiting at least 5 minutes (10 minutes recommended) before probing upward. Linux defaults mtu_expires to 600 seconds (10 minutes).",
    },
  },
];
