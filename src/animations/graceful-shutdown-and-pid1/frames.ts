// 점잖게 끝내기: SIGTERM, 유예 시간, SIGKILL 과 컨테이너 PID 1 (레슨 graceful-shutdown-and-pid1).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { deliverSignal, type SigProc } from "../linux-signals-and-defaults/model";

export interface GracefulState {
  mode: "shutdown" | "pid1";
  step: number;
  topLLabel: string;
  topLSub: string;
  topLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  topRLabel: string;
  topRSub: string;
  topRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botLLabel: string;
  botLSub: string;
  botLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botRLabel: string;
  botRSub: string;
  botRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  rightBlocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildShutdown(ko: boolean): Frame<GracefulState>[] {
  const cleanWorker: SigProc = {
    pid: 300,
    ppid: 100,
    pgid: 300,
    sid: 100,
    uid: 1000,
    state: "S",
    dispositions: { SIGTERM: "catch" },
    blocked: [],
    pending: [],
  };
  const stuckWorker: SigProc = {
    ...cleanWorker,
    pid: 301,
    dispositions: { SIGTERM: "ignore" },
  };
  if (
    deliverSignal(cleanWorker, "SIGTERM").kind !== "caught" ||
    deliverSignal(stuckWorker, "SIGTERM").kind !== "ignored" ||
    deliverSignal(stuckWorker, "SIGKILL").kind !== "terminated"
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "shutdown",
        step: 0,
        topLLabel: ko ? "1단계: SIGTERM 전송" : "Step 1: send SIGTERM",
        topLSub: "docker / systemd / k8s",
        topLTone: "active",
        topRLabel: ko ? "유예 시간 대기" : "Wait grace period",
        topRSub: ko ? "10s / Timeout / 30s" : "10s / Timeout / 30s",
        topRTone: "focus",
        botLLabel: ko ? "정리할 기회 부여" : "Chance to clean up",
        botLSub: ko ? "systemd 는 SIGCONT 도" : "systemd adds SIGCONT",
        botLTone: "active",
        botRLabel: ko ? "아직 SIGKILL 안 보냄" : "No SIGKILL yet",
        botRSub: ko ? "응답 기다림" : "waiting for exit",
        botRTone: "dark",
        rightBlocked: false,
        verdict: ko
          ? "종료 표준 순서: SIGTERM -> 유예 -> SIGKILL"
          : "Standard flow: SIGTERM -> wait -> SIGKILL",
        verdictTone: "active",
      },
      caption: ko
        ? "도커, systemd, 쿠버네티스는 모두 SIGTERM 을 먼저 보내고 유예 시간을 기다린다."
        : "Docker, systemd, and Kubernetes all send SIGTERM first and wait a grace period.",
    },
    {
      state: {
        mode: "shutdown",
        step: 1,
        topLLabel: ko ? "일꾼 300 (처리기 있음)" : "Worker 300 (handler)",
        topLSub: "trap ... TERM",
        topLTone: "done",
        topRLabel: "kill -TERM 300",
        topRSub: "SIGTERM (15)",
        topRTone: "active",
        botLLabel: ko ? "임시 파일 삭제 완료" : "Temp file removed",
        botLSub: ko ? "요청 마무리, 로그 플러시" : "requests drained",
        botLTone: "done",
        botRLabel: "$? = 0",
        botRSub: ko ? "깨끗한 종료" : "clean shutdown",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "SIGTERM 처리 일꾼: 파일 정리 후 종료 0"
          : "Worker handles SIGTERM -> cleans up, 0",
        verdictTone: "done",
      },
      caption: ko
        ? "SIGTERM 처리기를 단 일꾼은 임시 파일을 지우고 연결을 닫은 뒤 0 으로 끝난다."
        : "A worker handling SIGTERM deletes temp files, closes connections, and exits 0.",
    },
    {
      state: {
        mode: "shutdown",
        step: 2,
        topLLabel: ko ? "일꾼 301 (TERM 무시)" : "Worker 301 (ignores)",
        topLSub: "trap '' TERM",
        topLTone: "focus",
        topRLabel: "kill -TERM 301",
        topRSub: ko ? "무시됨 -> 시간 초과!" : "ignored -> timeout!",
        topRTone: "danger",
        botLLabel: ko ? "유예 시간 만료" : "Grace period ends",
        botLSub: ko ? "301 아직 살아 있음" : "301 still running",
        botLTone: "focus",
        botRLabel: ko ? "최후 수단: SIGKILL(9)" : "Fallback: SIGKILL(9)",
        botRSub: ko ? "강제 종료로 전환" : "escalate to kill -9",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "유예가 지나도 안 끝나면 최후 수단 SIGKILL"
          : "Still alive after grace -> send SIGKILL",
        verdictTone: "focus",
      },
      caption: ko
        ? "SIGTERM 을 무시하거나 멈춘 일꾼은 유예 시간이 끝난 뒤에야 SIGKILL 을 맞는다."
        : "If a worker ignores SIGTERM or hangs past the timeout, SIGKILL fires next.",
    },
    {
      state: {
        mode: "shutdown",
        step: 3,
        topLLabel: ko ? "일꾼 301" : "Worker 301",
        topLSub: ko ? "정리 틈 없음" : "zero cleanup",
        topLTone: "danger",
        topRLabel: "kill -KILL 301",
        topRSub: "SIGKILL (9)",
        topRTone: "danger",
        botLLabel: ko ? "임시 파일 잔류!" : "Temp file left!",
        botLSub: ko ? "반쯤 쓴 로그/잠금 남음" : "orphan files remain",
        botLTone: "danger",
        botRLabel: "$? = 137",
        botRSub: "128 + 9",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "SIGKILL 은 즉시 종료(137)하지만 임시 파일이 남음"
          : "SIGKILL kills now (137), leaves debris",
        verdictTone: "danger",
      },
      caption: ko
        ? "SIGKILL 은 정리 기회를 주지 않아 임시 파일이 남고 종료 상태는 137 이 된다."
        : "SIGKILL skips cleanup, leaving temp files behind with shell status 137.",
    },
  ];
}

function buildPid1(ko: boolean): Frame<GracefulState>[] {
  const pid1: SigProc = {
    pid: 1,
    ppid: 0,
    pgid: 1,
    sid: 1,
    uid: 0,
    state: "S",
    isPid1: true,
    dispositions: {},
    blocked: [],
    pending: [],
  };
  const outerKill = deliverSignal(pid1, "SIGKILL", { fromOuterNamespace: true });
  if (
    deliverSignal(pid1, "SIGTERM").kind !== "ignored" ||
    outerKill.kind !== "terminated" ||
    outerKill.shellCode !== 137
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "pid1",
        step: 0,
        topLLabel: ko ? "컨테이너 PID 1" : "Container PID 1",
        topLSub: ko ? "SIGTERM 처리기 없음" : "no SIGTERM handler",
        topLTone: "focus",
        topRLabel: "docker stop",
        topRSub: ko ? "PID 1 에 SIGTERM 전송" : "sends SIGTERM to 1",
        topRTone: "active",
        botLLabel: ko ? "일반 프로세스라면 종료" : "Normal PID would exit",
        botLSub: ko ? "하지만 여기는 PID 1!" : "but this is PID 1!",
        botLTone: "dark",
        botRLabel: ko ? "커널 판정 확인" : "Kernel checks PID 1",
        botRSub: "pid_namespaces(7)",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "docker stop 이 처리기 없는 PID 1 에 SIGTERM 전송"
          : "docker stop sends SIGTERM to PID 1",
        verdictTone: "focus",
      },
      caption: ko
        ? "처리기 없는 앱이 컨테이너 PID 1 로 돌 때 docker stop 이 SIGTERM 을 보낸다."
        : "docker stop sends SIGTERM to container PID 1 even when it has no handler.",
    },
    {
      state: {
        mode: "pid1",
        step: 1,
        topLLabel: ko ? "PID 1 (기본 동작)" : "PID 1 (default disp)",
        topLSub: ko ? "처리기 미등록" : "unhandled signal",
        topLTone: "danger",
        topRLabel: "SIGTERM (15)",
        topRSub: ko ? "무시됨!" : "ignored!",
        topRTone: "danger",
        botLLabel: ko ? "10초 유예 그대로 멈춤" : "Hangs full 10s!",
        botLSub: ko ? "종료되지 않음" : "does not exit",
        botLTone: "danger",
        botRLabel: ko ? "PID 1 보호 규칙" : "PID 1 immunity",
        botRSub: ko ? "기본 시그널 모두 무시" : "ignores default sigs",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "함정: PID 1 은 처리기 없는 SIGTERM 을 무시!"
          : "Trap: PID 1 ignores unhandled SIGTERM!",
        verdictTone: "danger",
      },
      caption: ko
        ? "리눅스 네임스페이스 PID 1 은 처리기 없는 시그널을 무시해 10초 내내 안 꺼진다."
        : "Namespace PID 1 ignores unhandled signals, hanging the full 10s stop timeout.",
    },
    {
      state: {
        mode: "pid1",
        step: 2,
        topLLabel: ko ? "10초 유예 만료" : "10s timeout expired",
        topLSub: ko ? "바깥 네임스페이스" : "outer namespace",
        topLTone: "focus",
        topRLabel: "SIGKILL (9)",
        topRSub: ko ? "조상 네임스페이스 예외" : "outer KILL exception",
        topRTone: "danger",
        botLLabel: ko ? "강제 종료됨" : "Killed abruptly",
        botLSub: ko ? "정리 없이 끝남" : "no cleanup ran",
        botLTone: "danger",
        botRLabel: "$? = 137",
        botRSub: ko ? "느리고 거친 종료" : "slow & unclean stop",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "10초 뒤 바깥 SIGKILL 로 강제 종료(137)"
          : "After 10s, outer SIGKILL kills it (137)",
        verdictTone: "danger",
      },
      caption: ko
        ? "결국 10초 뒤 바깥 네임스페이스에서 온 SIGKILL 이 강제로 끝내 137 이 된다."
        : "After 10s, SIGKILL from the outer namespace kills PID 1 abruptly (exit 137).",
    },
    {
      state: {
        mode: "pid1",
        step: 3,
        topLLabel: "docker run --init",
        topLSub: ko ? "tini 를 PID 1 로" : "tiny init at PID 1",
        topLTone: "done",
        topRLabel: ko ? "또는 exec + 처리기" : "or exec + handler",
        topRSub: ko ? "셸 감싸기 제거" : "replace wrapper sh",
        topRTone: "done",
        botLLabel: ko ? "SIGTERM 자식 전달" : "Forwards SIGTERM",
        botLSub: ko ? "좀비도 자동 거두기" : "reaps zombies too",
        botLTone: "done",
        botRLabel: ko ? "즉시 깔끔한 종료!" : "Fast clean exit!",
        botRSub: ko ? "10초 대기 없음" : "no 10s hang",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "해결: --init(tini) 두거나 exec + 처리기 등록"
          : "Fix: use --init (tini) or exec + handler",
        verdictTone: "done",
      },
      caption: ko
        ? "docker run --init 을 쓰거나 exec 와 처리기를 두면 SIGTERM 을 받고 바로 정리한다."
        : "Using docker run --init or exec with a handler lets containers stop cleanly.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<GracefulState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "SIGTERM -> 유예 -> SIGKILL" : "SIGTERM -> wait -> KILL",
      frames: buildShutdown(ko),
    },
    { label: ko ? "컨테이너 PID 1 함정" : "Container PID 1 trap", frames: buildPid1(ko) },
  ];
}

export function describe(s: GracefulState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
