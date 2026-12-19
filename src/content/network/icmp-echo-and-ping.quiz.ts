import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_ECHO_AND_PING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "Echo Request 의 체크섬이 0x60e5 였는데, 같은 데이터를 돌려준 Echo Reply 의 체크섬이 정확히 0x68e5 가 된 까닭은 무엇일까요?",
      en: "Why did an Echo Reply returning the exact same data have checksum 0x68e5 when the Echo Request checksum was 0x60e5?",
    },
    choices: [
      {
        ko: "IP 헤더의 TTL 이 62 에서 64 로 바뀌어서",
        en: "Because the IP header TTL changed from 62 to 64",
      },
      {
        ko: "ICMP 메시지에서 유형 바이트만 8 에서 0 으로 바뀌어 16비트 합이 0x0800 줄었으므로 1의 보수 체크섬이 0x0800 커져서",
        en: "Because only the Type byte changed from 8 to 0, lowering the 16-bit sum by 0x0800 and raising its one's complement by 0x0800",
      },
      {
        ko: "식별자가 응답 쪽 PID 로 바뀌어서",
        en: "Because the identifier changed to the responder's PID",
      },
      {
        ko: "데이터 앞 16바이트 시각이 응답 시각으로 덮어써져서",
        en: "Because the responder overwrote the 16-byte timestamp",
      },
    ],
    answer: 1,
    explanation: {
      ko: "Echo Reply 는 ICMP 안에서 유형 칸만 8(0x0800)에서 0 으로 바꾸고 식별자, 순번, 데이터는 그대로 돌려줍니다. 합이 0x0800 줄어든 만큼 반전값인 체크섬은 정확히 0x0800 커집니다.",
      en: "Inside the ICMP message, Echo Reply changes only Type from 8 (0x0800) to 0 while keeping ID, sequence, and data intact. Subtracting 0x0800 from the sum adds exactly 0x0800 to the one's complement checksum.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 ping_group_range 가 허용되어 ping 이 원시 소켓 대신 핑 소켓을 쓸 때, Echo 식별자 칸을 채우는 주체는 누구일까요?",
      en: "When Linux ping uses an unprivileged ping socket (via ping_group_range) instead of a raw socket, who picks the Echo identifier?",
    },
    choices: [
      {
        ko: "ping 프로그램이 자기 PID 를 그대로 써서 보낸다",
        en: "The ping program writes its own PID directly",
      },
      {
        ko: "리눅스 커널(ping.c)이 UDP 포트처럼 번호를 골라 식별자 칸에 넣고 응답도 그 값으로 소켓을 찾는다",
        en: "The Linux kernel (ping.c) allocates a socket port number, writes it into the Echo ID, and demultiplexes replies by it",
      },
      {
        ko: "첫 번째 라우터가 무작위 식별자를 적어 준다",
        en: "The first router stamps a random identifier",
      },
      {
        ko: "핑 소켓에서는 식별자를 0 으로 비워 둔다",
        en: "Ping sockets always leave the identifier set to 0",
      },
    ],
    answer: 1,
    explanation: {
      ko: "iputils ping 매뉴얼의 PID 설명은 원시 소켓 기준입니다. 핑 소켓에서는 커널 net/ipv4/ping.c 가 로컬 포트를 배정해 Echo 식별자 칸을 채우고 /proc/net/icmp 에 표시합니다.",
      en: "The PID rule in ping(8) applies to raw sockets. With ping sockets, net/ipv4/ping.c allocates a local port, writes it into the Echo identifier, and lists it in /proc/net/icmp.",
    },
  },
  {
    prompt: {
      ko: "어떤 서버에 ping 이 응답하지 않는데 웹 브라우저는 정상으로 열립니다. 가장 알맞은 설명은 무엇일까요?",
      en: "A server does not answer ping, yet its web page loads normally. What is the best explanation?",
    },
    choices: [
      {
        ko: "TCP 연결에는 IP 주소가 필요 없어서",
        en: "Because TCP connections do not need IP addresses",
      },
      {
        ko: "방화벽이나 리눅스 icmp_echo_ignore_all 설정으로 ICMP Echo 응답만 막아 두었을 수 있어서",
        en: "A firewall or Linux icmp_echo_ignore_all may silently drop ICMP Echo while leaving TCP ports open",
      },
      {
        ko: "Echo Reply 는 브로드캐스트로만 돌아와서",
        en: "Because Echo Reply only travels by broadcast",
      },
      {
        ko: "HTTP 서버가 실행 중이면 커널이 자동으로 ping 을 끄기 때문에",
        en: "Because running an HTTP server automatically disables ping",
      },
    ],
    answer: 1,
    explanation: {
      ko: "ping 무응답이 호스트 중단을 뜻하지는 않습니다. icmp_echo_ignore_all 이나 방화벽 정책으로 Echo 요청만 무시하면서도 웹 서비스는 정상으로 제공할 수 있습니다.",
      en: "No ping reply does not mean the host is down; firewalls or icmp_echo_ignore_all routinely silence Echo while TCP services run normally.",
    },
  },
];
