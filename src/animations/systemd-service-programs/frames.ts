// 서비스로 도는 프로그램의 끝 (OS-010). 끝난 모습을 systemd 262 의 규칙(깨끗한 종료, SuccessExitStatus=, Restart=)에
// 넣어 판정과 다음 일을 실제로 계산한다. PID 와 143 은 예시 프로그램의 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 스스로 끝냈거나(exit 값) 시그널에 죽었거나 */
export type Ending = { by: "exit"; code: number } | { by: "signal"; name: string };

export interface Rules {
  /** SuccessExitStatus= 에 적은 값 */
  success: number[];
  restart: "no" | "on-failure";
}

/** 적지 않아도 깨끗한 종료로 치는 시그널 (Type=oneshot 은 빼고) */
const CLEAN_SIGNALS = ["SIGHUP", "SIGINT", "SIGTERM", "SIGPIPE"];

export type Reason = "zero" | "listed" | "signal" | "nonzero";

export function judge(e: Ending, r: Rules): { clean: boolean; reason: Reason } {
  if (e.by === "signal") return { clean: CLEAN_SIGNALS.includes(e.name), reason: "signal" };
  if (e.code === 0) return { clean: true, reason: "zero" };
  const listed = r.success.includes(e.code);
  return { clean: listed, reason: listed ? "listed" : "nonzero" };
}

/** 끝난 뒤 systemd 가 하는 일. systemctl stop 으로 멈춘 것은 다시 띄우지 않는다 */
export function after(clean: boolean, r: Rules, stopped: boolean) {
  if (!clean && !stopped && r.restart === "on-failure") return "restart" as const;
  return clean ? ("inactive" as const) : ("failed" as const);
}

export interface ProgramState {
  rules: Rules;
  /** SIGTERM 을 누가 보냈나: systemctl stop 이거나, 셸에서 친 kill */
  asked: "stop" | "kill" | null;
  process: "running" | "cleaning" | "gone";
  pid: number;
  ending: Ending | null;
  verdict: { clean: boolean; reason: Reason } | null;
  result: ReturnType<typeof after> | null;
}

/** 화면에 보이는 명령 */
export function command(s: ProgramState): string | null {
  if (!s.asked) return null;
  return s.asked === "stop" ? "systemctl stop app" : `kill ${s.pid}`;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: ProgramState): string {
  const rules = `SuccessExitStatus=${s.rules.success.join(" ") || "(none)"} Restart=${s.rules.restart}`;
  const end = s.ending
    ? s.ending.by === "exit"
      ? `exited with ${s.ending.code}`
      : `killed by ${s.ending.name}`
    : `server ${s.pid} ${s.process}`;
  return `${rules} | ${command(s) ?? "nobody asked"} | ${end} | ${s.verdict ? (s.verdict.clean ? "clean" : "failure") : "no verdict"} | ${s.result ?? "-"}`;
}

export function scenarios(locale: Locale): Scenario<ProgramState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const play = (
    rules: Rules,
    run: (
      push: (more: Partial<ProgramState>, ko: string, en: string) => void,
      end: (e: Ending) => Partial<ProgramState>,
    ) => void,
  ): Frame<ProgramState>[] => {
    const frames: Frame<ProgramState>[] = [];
    let s: ProgramState = {
      rules,
      asked: null,
      process: "running",
      pid: 4321,
      ending: null,
      verdict: null,
      result: null,
    };
    run(
      (more, ko, en) => {
        s = { ...s, ...more };
        frames.push({ state: s, caption: say(ko, en) });
      },
      (ending) => {
        const verdict = judge(ending, s.rules);
        const result = after(verdict.clean, s.rules, s.asked === "stop");
        return { process: "gone", ending, verdict, result };
      },
    );
    return frames;
  };
  const again = { process: "running", ending: null, verdict: null, result: null } as const;

  return [
    {
      label: say("멈추라고 했을 때", "Asked to stop"),
      frames: play({ success: [], restart: "no" }, (push, end) => {
        push(
          {},
          "app 이 돌고 있습니다. 끝나는 모습에 따라 systemd 의 판정이 달라집니다.",
          "app is running. What systemd thinks of its end depends on how it ends.",
        );
        push(
          { asked: "stop", process: "cleaning" },
          "stop 을 하면 SIGTERM 이 옵니다. app 은 그것을 받아 하던 일을 정리합니다.",
          "On stop, SIGTERM arrives. app catches it and tidies up its work.",
        );
        push(
          end({ by: "exit", code: 0 }),
          "정리를 마치고 종료 값 0 으로 끝냈습니다. 깨끗한 종료입니다.",
          "It finishes and exits with 0. That is a clean end.",
        );
        push(
          end({ by: "exit", code: 143 }),
          "똑같이 정리하고 143 으로 끝내는 프로그램도 있습니다. 0 이 아니라서 실패로 봅니다.",
          "Some programs tidy up just as well but exit with 143. Not 0, so it is a failure.",
        );
        push(
          end({ by: "signal", name: "SIGTERM" }),
          "정리 없이 SIGTERM 에 그대로 죽었습니다. 뜻밖에도 이것은 깨끗한 종료입니다.",
          "This one simply dies from SIGTERM, with no tidying. Surprisingly, that is clean.",
        );
        push(
          { rules: { success: [143], restart: "no" }, asked: null, ...again },
          "143 이 정상인 프로그램이라면 SuccessExitStatus=143 이라고 알려 줍니다.",
          "If 143 is normal for the program, say so: SuccessExitStatus=143.",
        );
        push(
          { asked: "stop", ...end({ by: "exit", code: 143 }) },
          "이제 143 도 깨끗한 종료입니다. 고칠 수 있는 프로그램이면 0 으로 끝내게 합니다.",
          "Now 143 is clean as well. If you can change the program, make it exit with 0.",
        );
      }),
    },
    {
      label: say("밖에서 kill 했을 때", "Killed from outside"),
      frames: play({ success: [], restart: "on-failure" }, (push, end) => {
        push(
          {},
          "이번에는 Restart=on-failure 가 있습니다. 실패로 끝나면 다시 띄우라는 뜻입니다.",
          "This time there is Restart=on-failure: start again after a failure.",
        );
        push(
          { asked: "kill", process: "cleaning" },
          "누군가 systemctl 대신 kill 로 SIGTERM 을 보냈습니다. app 은 정리를 합니다.",
          "Someone sends SIGTERM with kill instead of systemctl. app tidies up.",
        );
        push(
          end({ by: "exit", code: 143 }),
          "143 으로 끝나자 실패로 보고 다시 띄웁니다. 끄려던 사람은 놀랍니다.",
          "It exits with 143: a failure, so systemd starts it again. Not what they wanted.",
        );
        push(
          {
            rules: { success: [143], restart: "on-failure" },
            asked: null,
            ...again,
            pid: 4350,
          },
          "새 프로세스가 돌고 있습니다. 이번에는 SuccessExitStatus=143 을 적어 둡니다.",
          "A new process is running. Now SuccessExitStatus=143 is written down.",
        );
        push(
          { asked: "kill", ...end({ by: "exit", code: 143 }) },
          "같은 식으로 끄면 깨끗한 종료라 그대로 멈춥니다. 끌 때는 systemctl stop 이 바릅니다.",
          "Ended the same way, it is clean and stays down. The proper way is systemctl stop.",
        );
      }),
    },
  ];
}
