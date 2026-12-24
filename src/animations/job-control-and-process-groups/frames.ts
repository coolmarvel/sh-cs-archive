// 터미널 키, 작업 제어, ps 상태 글자 (레슨 job-control-and-process-groups).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { deliverSignal, formatSigMask, type SigProc } from "../linux-signals-and-defaults/model";

export interface JobState {
  mode: "keys-ps" | "script-hup";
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

function buildKeysPs(ko: boolean): Frame<JobState>[] {
  const proc: SigProc = {
    pid: 500,
    ppid: 100,
    pgid: 500,
    sid: 100,
    uid: 1000,
    state: "S",
    dispositions: {},
    blocked: [],
    pending: [],
  };
  const stopped = deliverSignal(proc, "SIGTSTP");
  const cont = deliverSignal({ ...proc, state: "T" }, "SIGCONT");
  if (stopped.kind !== "stopped" || cont.kind !== "continued") throw new Error();

  return [
    {
      state: {
        mode: "keys-ps",
        step: 0,
        topLLabel: "Ctrl+C (VINTR)",
        topLSub: "SIGINT (2)",
        topLTone: "danger",
        topRLabel: ko ? "앞쪽 작업 PGID 500" : "Fg job PGID 500",
        topRSub: "cat | grep",
        topRTone: "active",
        botLLabel: "cat (PGID 500)",
        botLSub: ko ? "SIGINT 로 종료" : "ended by SIGINT",
        botLTone: "danger",
        botRLabel: "grep (PGID 500)",
        botRSub: ko ? "함께 종료 (130)" : "ended too (130)",
        botRTone: "danger",
        rightBlocked: false,
        verdict: ko
          ? "터미널 키는 앞쪽 프로세스 그룹 전체에 전달"
          : "Terminal keys hit entire fg group",
        verdictTone: "danger",
      },
      caption: ko
        ? "Ctrl+C 는 한 프로세스가 아니라 앞쪽 파이프라인 그룹 전체에 SIGINT 를 보낸다."
        : "Ctrl+C delivers SIGINT to the entire foreground pipeline group at once.",
    },
    {
      state: {
        mode: "keys-ps",
        step: 1,
        topLLabel: "Ctrl+Z / kill -STOP",
        topLSub: "SIGTSTP(20) / STOP(19)",
        topLTone: "focus",
        topRLabel: "sleep 30 (S)",
        topRSub: ko ? "깨울 수 있는 잠" : "sleeping",
        topRTone: "active",
        botLLabel: "jobs -l",
        botLSub: "[1]+ Stopped",
        botLTone: "focus",
        botRLabel: ko ? "ps STAT: T" : "ps STAT: T",
        botRSub: "State: T (stopped)",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "SIGTSTP/SIGSTOP -> ps 상태가 S 에서 T 로 멈춤"
          : "SIGTSTP/SIGSTOP -> ps state S to T",
        verdictTone: "focus",
      },
      caption: ko
        ? "Ctrl+Z(SIGTSTP) 나 SIGSTOP 을 보내면 프로세스가 멈추며 ps STAT 이 T 가 된다."
        : "Ctrl+Z (SIGTSTP) or SIGSTOP pauses the job and changes ps STAT to T.",
    },
    {
      state: {
        mode: "keys-ps",
        step: 2,
        topLLabel: "bg %1",
        topLSub: "SIGCONT (18)",
        topLTone: "done",
        topRLabel: "sleep 30 (T)",
        topRSub: ko ? "멈춰 있던 작업" : "stopped job",
        topRTone: "dark",
        botLLabel: "jobs -l",
        botLSub: "[1]+ Running &",
        botLTone: "done",
        botRLabel: ko ? "ps STAT: S / R" : "ps STAT: S / R",
        botRSub: ko ? "fg 는 앞쪽으로 재개" : "fg moves to fg",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "bg/fg 는 SIGCONT 로 멈춘 작업을 다시 돌림"
          : "bg/fg sends SIGCONT to resume job",
        verdictTone: "done",
      },
      caption: ko
        ? "bg 나 fg 는 SIGCONT 를 보내 T 상태로 멈춰 있던 작업을 다시 돌린다."
        : "bg or fg sends SIGCONT, waking a stopped T job back into S or R.",
    },
    {
      state: {
        mode: "keys-ps",
        step: 3,
        topLLabel: "R / S / D",
        topLSub: ko ? "실행 / 잠 / I/O잠" : "run / sleep / disk",
        topLTone: "active",
        topRLabel: "T / t / Z",
        topRSub: ko ? "멈춤 / 추적 / 좀비" : "stop / trace / zombie",
        topRTone: "focus",
        botLLabel: "STAT: R+, Ss, Sl",
        botLSub: ko ? "+ 앞쪽, s 세션, l 스레드" : "+ fg, s sess, l thr",
        botLTone: "done",
        botRLabel: "STAT: T, t, Z",
        botRSub: ko ? "멈춤 / 추적 / defunct" : "stop / trace / defunct",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "ps 6상태: R 실행, S/D 잠, T/t 멈춤, Z 좀비"
          : "ps states: R run, S/D sleep, T/t stop, Z",
        verdictTone: "done",
      },
      caption: ko
        ? "ps 상태 글자는 R 실행, S/D 대기, T/t 멈춤, Z 좀비이며 s, +, l 이 덧붙는다."
        : "ps codes show R run, S/D sleep, T/t stopped, Z zombie, plus s, +, l flags.",
    },
  ];
}

function buildScriptHup(ko: boolean): Frame<JobState>[] {
  const ignMask = formatSigMask(["SIGINT", "SIGQUIT"]);
  if (ignMask !== "0000000000000006") throw new Error();

  return [
    {
      state: {
        mode: "script-hup",
        step: 0,
        topLLabel: ko ? "스크립트: sleep &" : "Script: sleep &",
        topLSub: ko ? "작업 제어 꺼짐" : "job control off",
        topLTone: "focus",
        topRLabel: "SigIgn: ...0006",
        topRSub: ko ? "INT(2), QUIT(3) 무시" : "INT(2), QUIT(3) ign",
        topRTone: "focus",
        botLLabel: ko ? "비대화형 규칙" : "Non-interactive rule",
        botLSub: ko ? "셸이 자동 무시 설정" : "shell sets SIG_IGN",
        botLTone: "focus",
        botRLabel: ko ? "다음: kill -INT 시도" : "Next: try kill -INT",
        botRSub: ko ? "어떻게 될까?" : "what happens?",
        botRTone: "dark",
        rightBlocked: false,
        verdict: ko
          ? "작업 제어 끈 스크립트 & 는 INT/QUIT 무시"
          : "Non-interactive & ignores INT & QUIT",
        verdictTone: "focus",
      },
      caption: ko
        ? "작업 제어가 꺼진 스크립트의 & 작업은 SIGINT 와 SIGQUIT 를 기본 무시한다."
        : "Without job control, background & jobs in scripts ignore SIGINT and SIGQUIT.",
    },
    {
      state: {
        mode: "script-hup",
        step: 1,
        topLLabel: "kill -TERM $p",
        topLSub: "SIGTERM (15)",
        topLTone: "active",
        topRLabel: "kill -INT $p",
        topRSub: "SIGINT (2)",
        topRTone: "danger",
        botLLabel: ko ? "SIGTERM 종료 (143)" : "TERM ends it (143)",
        botLSub: ko ? "무시되지 않음" : "not ignored",
        botLTone: "done",
        botRLabel: ko ? "SIGINT 무시 -> 생존!" : "SIGINT ignored!",
        botRSub: "SigIgn bit 2 = 1",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "함정: 스크립트 & 작업엔 kill -INT 가 무시됨!"
          : "Trap: kill -INT ignored on script & job!",
        verdictTone: "danger",
      },
      caption: ko
        ? "그래서 스크립트에서 & 로 띄운 작업에 kill -INT 를 보내도 살아 남는다."
        : "Sending kill -INT to a script background job has no effect; use SIGTERM.",
    },
    {
      state: {
        mode: "script-hup",
        step: 2,
        topLLabel: "set -m; sleep &",
        topLSub: ko ? "새 PGID + 기본 동작" : "own PGID + default",
        topLTone: "active",
        topRLabel: "kill -INT $p",
        topRSub: "SIGINT (2)",
        topRTone: "done",
        botLLabel: ko ? "그룹별 제어 가능" : "Per-job control",
        botLSub: "kill -TERM -- -PGID",
        botLTone: "done",
        botRLabel: ko ? "SIGINT 수신 (130)" : "SIGINT ends (130)",
        botRSub: ko ? "즉시 종료" : "ends at once",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "set -m 으로 작업 제어 켜면 SIGINT 종료(130)"
          : "With set -m, SIGINT ends job (130)",
        verdictTone: "done",
      },
      caption: ko
        ? "set -m 으로 작업 제어를 켜면 새 그룹이 생기고 SIGINT 로 바로 끝난다."
        : "Enabling job control (set -m) gives the job its own group and default SIGINT.",
    },
    {
      state: {
        mode: "script-hup",
        step: 3,
        topLLabel: ko ? "터미널 닫힘 (SIGHUP)" : "Terminal closed (HUP)",
        topLSub: ko ? "셸 -> 작업에 HUP/CONT" : "shell sends HUP/CONT",
        topLTone: "focus",
        topRLabel: ko ? "disown / nohup" : "disown / nohup",
        topRSub: ko ? "작업 목록에서 분리" : "detach from shell",
        topRTone: "active",
        botLLabel: ko ? "목록 작업 함께 종료" : "Listed jobs exit",
        botLSub: ko ? "세션 끊김 전파" : "hangup propagated",
        botLTone: "focus",
        botRLabel: ko ? "전파 제외 -> 생존" : "Skipped -> survives",
        botRSub: ko ? "세션 닫혀도 유지" : "keeps running",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "터미널 닫히면 SIGHUP 전파, disown 으로 분리"
          : "Shell forwards SIGHUP; disown detaches",
        verdictTone: "done",
      },
      caption: ko
        ? "대화형 셸은 SIGHUP 시 모든 작업에 SIGHUP 을 전파하며, disown 으로 피한다."
        : "On SIGHUP, an interactive shell signals all jobs unless removed with disown.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<JobState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "터미널 키와 ps 상태" : "Keys & ps states", frames: buildKeysPs(ko) },
    { label: ko ? "스크립트 & 함정, SIGHUP" : "Script & trap & HUP", frames: buildScriptHup(ko) },
  ];
}

export function describe(s: JobState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
