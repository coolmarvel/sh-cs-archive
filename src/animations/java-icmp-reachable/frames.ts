// 자바 InetAddress.isReachable(NET-010): root 원시 소켓 Echo vs uid 1000 포트 7 TCP, Socket.connect 비교.
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type JavaReachStep =
  | "call"
  | "root-echo"
  | "root-false"
  | "user-tcp"
  | "user-true"
  | "svc-goal"
  | "svc-reach"
  | "svc-sock"
  | "svc-exact";

export interface JavaReachState {
  mode: "priv" | "svc";
  step: JavaReachStep;
}

export function describe(s: JavaReachState): string {
  switch (s.step) {
    case "call":
      return "같은 Reach.java 가 Echo 를 무시하는 호스트 BI(10.0.3.12)에 isReachable(2000) 호출";
    case "root-echo":
      return "root 는 원시 소켓을 만들어 ICMP Echo 요청을 보내며 TCP 로 재시도하지 않음";
    case "root-false":
      return "BI 가 Echo 를 무시해 root 는 2001ms 뒤 false 반환";
    case "user-tcp":
      return "uid 1000 은 원시 소켓 생성 실패로 OpenJDK tcp_ping4 가 TCP 포트 7 로 SYN 전송";
    case "user-true":
      return "BI 의 닫힌 포트 7 이 RST(ECONNREFUSED)로 답해 uid 1000 은 0ms 만에 true 반환";
    case "svc-goal":
      return "목표는 호스트 생존이 아니라 웹 서비스 포트 8080 이 떠 있는지 확인하는 것";
    case "svc-reach":
      return "isReachable 은 ICMP 나 포트 7 만 물어 8080 서비스 상태를 정확히 모름";
    case "svc-sock":
      return "Socket.connect 로 실제 서비스 포트 8080 에 제한 시간을 두고 직접 연결";
    case "svc-exact":
      return "실제 포트 연결 성공 여부로 서비스 가동을 정확히 판정(timeout 0 은 무한 대기 주의)";
  }
}

const PRIV_FRAMES: readonly { state: JavaReachState; ko: string; en: string }[] = [
  {
    state: { mode: "priv", step: "call" },
    ko: "같은 코드가 Echo 를 무시하는 BI(10.0.3.12)에 isReachable(2000)을 부른다.",
    en: "The same code calls isReachable(2000) on BI, which ignores ICMP Echo.",
  },
  {
    state: { mode: "priv", step: "root-echo" },
    ko: "root 는 원시 소켓으로 Echo 를 보내고, 실패해도 TCP 로 다시 묻지 않는다.",
    en: "root opens a raw socket to send Echo and never retries over TCP.",
  },
  {
    state: { mode: "priv", step: "root-false" },
    ko: "BI 가 Echo 에 답하지 않아 root 는 2001ms 만에 false 를 받는다.",
    en: "BI drops Echo silently, so root times out after 2001 ms with false.",
  },
  {
    state: { mode: "priv", step: "user-tcp" },
    ko: "uid 1000 은 원시 소켓이 막혀 tcp_ping4 가 TCP 포트 7 로 SYN 을 보낸다.",
    en: "uid 1000 lacks raw sockets, so tcp_ping4 sends TCP SYN to port 7.",
  },
  {
    state: { mode: "priv", step: "user-true" },
    ko: "BI 가 RST(ECONNREFUSED)를 보내 살아 있음이 증명돼 0ms 만에 true 가 나온다.",
    en: "BI replies with RST (ECONNREFUSED), proving it is alive: true in 0 ms.",
  },
];

const SVC_FRAMES: readonly { state: JavaReachState; ko: string; en: string }[] = [
  {
    state: { mode: "svc", step: "svc-goal" },
    ko: "알고 싶은 것은 서버의 8080 웹 서비스가 실제로 떠 있는지다.",
    en: "What you usually want to check is whether a service on port 8080 is up.",
  },
  {
    state: { mode: "svc", step: "svc-reach" },
    ko: "isReachable 은 ICMP 나 포트 7 만 보므로 서비스가 죽어도 true 가 나올 수 있다.",
    en: "isReachable tests ICMP or port 7, so it can return true while 8080 is down.",
  },
  {
    state: { mode: "svc", step: "svc-sock" },
    ko: "Socket.connect 로 실제 대상 포트 8080 에 시간 제한을 두고 직접 붙어 본다.",
    en: "Socket.connect probes port 8080 directly with a finite timeout.",
  },
  {
    state: { mode: "svc", step: "svc-exact" },
    ko: "서비스 포트로 직접 연결해야 묻고 싶은 답을 얻으며 timeout 0 은 피한다.",
    en: "Connecting to the service port answers the real question; avoid timeout 0.",
  },
];

export function scenarios(locale: Locale): readonly Scenario<JavaReachState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "권한별 결과" : "Root vs user",
      frames: PRIV_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
    {
      label: ko ? "서비스 확인" : "Service check",
      frames: SVC_FRAMES.map((f) => ({ state: f.state, caption: ko ? f.ko : f.en })),
    },
  ];
}
