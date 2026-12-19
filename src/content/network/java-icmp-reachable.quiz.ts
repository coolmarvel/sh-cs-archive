import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_ICMP_REACHABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "B 는 icmp_echo_ignore_all = 1 이라 Echo 에 답하지 않고, TCP 포트 7 은 닫혀 있다. 원시 소켓 권한이 없는 일반 사용자가 자바 21 에서 InetAddress.getByName(B).isReachable(2000) 을 부르면?",
      en: "Host B sets icmp_echo_ignore_all = 1 and leaves TCP port 7 closed. What does InetAddress.getByName(B).isReachable(2000) return on Java 21 for an unprivileged user?",
    },
    choices: [
      { ko: "2000 ms 뒤 false", en: "false after 2000 ms" },
      { ko: "IOException 을 던진다", en: "It throws IOException" },
      { ko: "곧바로 false", en: "false right away" },
      { ko: "곧바로 true", en: "true right away" },
    ],
    answer: 3,
    explanation: {
      ko: "원시 소켓 권한이 없으면 OpenJDK 21 의 tcp_ping4 가 TCP 포트 7 로 연결을 시도하고, 닫힌 포트가 돌려주는 RST(ECONNREFUSED)를 호스트가 살아 있다는 증거로 보아 곧바로 true 를 돌려준다.",
      en: "Without raw socket privileges, OpenJDK 21's tcp_ping4 connects to TCP port 7 and treats ECONNREFUSED (RST) as proof the host is alive, returning true immediately.",
    },
  },
  {
    prompt: {
      ko: "같은 호스트 BI(Echo 무시, 포트 7 닫힘)에 대해 root 가 같은 자바 코드로 isReachable(2000) 을 실행하면 왜 2001 ms 뒤 false 가 나올까요?",
      en: "Why does running the exact same isReachable(2000) code as root against BI (Echo ignored, port 7 closed) return false after 2001 ms?",
    },
    choices: [
      {
        ko: "root 는 TCP 포트 7 연결이 커널에서 차단되어서",
        en: "Because root is blocked from connecting to TCP port 7",
      },
      {
        ko: "root 는 원시 ICMP 소켓을 만드는 데 성공해 Echo 만 보내며, 응답이 없어도 TCP 포트 7 로 다시 묻지 않아서",
        en: "Because root creates a raw ICMP socket, sends Echo only, and does not fall back to TCP port 7 on timeout",
      },
      {
        ko: "root 에서는 isReachable 의 timeout 단위가 초라서",
        en: "Because timeout is interpreted in seconds for root",
      },
      {
        ko: "자바 21 은 root 실행을 보안상 false 로 고정해서",
        en: "Because Java 21 always returns false when run as root",
      },
    ],
    answer: 1,
    explanation: {
      ko: "OpenJDK 21 Inet4AddressImpl.c 의 isReachable0 은 원시 ICMP 소켓 생성에 성공하면 Echo 결과만 그대로 돌려주고 tcp_ping4 로 재시도하지 않는다.",
      en: "In OpenJDK 21 Inet4AddressImpl.c, once isReachable0 opens a raw ICMP socket, it returns the ICMP Echo outcome directly without falling back to tcp_ping4.",
    },
  },
  {
    prompt: {
      ko: "자바 애플리케이션에서 특정 서버의 8080 서비스가 떠 있는지 확인하려고 합니다. 가장 정확한 방법과 주의점은 무엇일까요?",
      en: "What is the most accurate way in Java to verify a service on port 8080 is up, and what pitfall should you avoid?",
    },
    choices: [
      {
        ko: "Socket.connect(endpoint, timeout) 으로 8080 포트에 직접 연결하며, timeout 0 은 무한 대기이므로 양수 제한 시간을 준다",
        en: "Call Socket.connect(endpoint, timeout) to port 8080 with a positive timeout, since 0 means wait forever",
      },
      {
        ko: "InetAddress.isReachable(0) 을 부른다",
        en: "Call InetAddress.isReachable(0)",
      },
      {
        ko: "포트 7 로 DatagramSocket 을 보낸다",
        en: "Send a DatagramSocket packet to port 7",
      },
      {
        ko: "root 권한으로만 isReachable 을 실행한다",
        en: "Run isReachable strictly as root",
      },
    ],
    answer: 0,
    explanation: {
      ko: "isReachable 은 방화벽과 실행 권한에 따라 결과가 달라지고 앱 포트 상태를 보지 않는다. Socket.connect 에 대상 포트와 유한한 timeout(0 은 무한 대기)을 주는 편이 정확하다.",
      en: "isReachable depends on privileges and firewalls and ignores the app port. Connecting directly with Socket.connect and a non-zero timeout (0 waits forever) tests what you actually care about.",
    },
  },
];
