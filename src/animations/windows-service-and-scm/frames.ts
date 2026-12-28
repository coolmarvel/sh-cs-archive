// 윈도우 서비스와 서비스 제어 관리자 SCM (OS-009).
// 첫 시나리오는 켜서 로그아웃할 때까지 누가 무엇을 띄우고 무엇이 남나, 둘째는 띄운 프로그램이 30초 안에 지켜야 할 약속이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const PHASES = ["power", "screen", "logon", "logoff"] as const;
export type Phase = (typeof PHASES)[number];

/** SCM 이 띄우는 서비스 둘 */
export const SERVICES = ["Spooler", "Dnscache"] as const;

export interface WhoState {
  kind: "who";
  phase: Phase;
}

/** 때마다 돌고 있는 것. 서비스는 SCM 을, 내 프로그램은 내 로그인을 따른다 */
export const servicesRun = (p: Phase) => p !== "power";
export const loggedOn = (p: Phase) => p === "logon";
/** 내가 띄운 메모장: 아직 없음, 도는 중, 끝남 */
export const appOf = (p: Phase): "none" | "running" | "ended" =>
  p === "logon" ? "running" : p === "logoff" ? "ended" : "none";

export type Launcher = "scm" | "me";
export type Program = "svc.exe" | "notepad.exe";

/** SCM 이 연결을 기다리는 시간(초) */
export const LIMIT = 30;
/** 서비스로 만든 프로그램만 SCM 에 연결할 줄 안다 */
export const knowsPromise = (p: Program) => p === "svc.exe";

export type Outcome = "waiting" | "connected" | 1053 | 1063;

/** 띄운 쪽과 프로그램과 기다린 시간으로 결과가 정해진다. asked 는 프로그램이 연결을 시도했나 */
export function outcome(by: Launcher, program: Program, asked: boolean, waited: number): Outcome {
  if (asked && knowsPromise(program)) return by === "scm" ? "connected" : 1063;
  return waited >= LIMIT ? 1053 : "waiting";
}

export interface PromiseState {
  kind: "promise";
  by: Launcher;
  program: Program;
  asked: boolean;
  waited: number;
}

export type ScmState = WhoState | PromiseState;

export function scenarios(locale: Locale): Scenario<ScmState>[] {
  const ko = locale === "ko";
  const who = (phase: Phase, caption: string): Frame<ScmState> => ({
    state: { kind: "who", phase },
    caption,
  });
  const promise = (
    by: Launcher,
    program: Program,
    asked: boolean,
    waited: number,
    caption: string,
  ): Frame<ScmState> => ({ state: { kind: "promise", by, program, asked, waited }, caption });
  return [
    {
      label: ko ? "누가 띄우나" : "Who starts it",
      frames: [
        who(
          "power",
          ko
            ? "컴퓨터를 켜면 윈도우가 SCM 을 띄웁니다. 아직 아무도 로그인하지 않았습니다."
            : "When the computer is switched on, Windows starts the SCM. Nobody has logged on yet.",
        ),
        who(
          "screen",
          ko
            ? "SCM 이 서비스들을 띄웁니다. 화면에는 아직 로그인 창뿐입니다."
            : "The SCM starts services. The screen still shows nothing but the logon window.",
        ),
        who(
          "logon",
          ko
            ? "내가 로그인해 메모장을 엽니다. 이 프로그램은 내가 띄운 것입니다."
            : "I log on and open Notepad. This program was started by me.",
        ),
        who(
          "logoff",
          ko
            ? "로그아웃하면 메모장은 끝납니다. SCM 이 띄운 서비스는 그대로 돕니다."
            : "When I log off, Notepad ends. The services the SCM started keep running.",
        ),
      ],
    },
    {
      label: ko ? "30초의 약속" : "The 30-second rule",
      frames: [
        promise(
          "scm",
          "svc.exe",
          false,
          0,
          ko
            ? "SCM 이 서비스 프로그램을 띄웁니다. 30초 안에 연결해 오기를 기다립니다."
            : "The SCM starts a service program and waits up to 30 seconds for it to connect.",
        ),
        promise(
          "scm",
          "svc.exe",
          true,
          1,
          ko
            ? "프로그램이 SCM 에 연결했습니다. 이제 SCM 의 요청을 받을 수 있습니다."
            : "The program connects to the SCM. From now on it can take requests from the SCM.",
        ),
        promise(
          "me",
          "svc.exe",
          true,
          0,
          ko
            ? "같은 파일을 더블클릭했습니다. SCM 이 띄운 것이 아니라서 1063 으로 거절됩니다."
            : "I double-click the same file. The SCM did not start it, so the connection fails with 1063.",
        ),
        promise(
          "scm",
          "notepad.exe",
          false,
          10,
          ko
            ? "보통 프로그램을 서비스로 등록했습니다. SCM 이 띄웠지만 연결할 줄을 모릅니다."
            : "An ordinary program is registered as a service. The SCM starts it, but it cannot connect.",
        ),
        promise(
          "scm",
          "notepad.exe",
          false,
          LIMIT,
          ko
            ? "30초가 지났습니다. SCM 은 시작하지 못한 것으로 보고 1053 을 돌려줍니다."
            : "Thirty seconds have passed. The SCM counts the start as failed and returns 1053.",
        ),
      ],
    },
  ];
}

export function describe(s: ScmState): string {
  if (s.kind === "who") {
    const run = servicesRun(s.phase) ? SERVICES.join(" and ") : "no service";
    return `${s.phase}: ${run} running, ${loggedOn(s.phase) ? "logged on" : "nobody logged on"}, Notepad ${appOf(s.phase)}`;
  }
  const end = outcome(s.by, s.program, s.asked, s.waited);
  return `${s.program} started by ${s.by === "scm" ? "the SCM" : "me"}, ${s.waited} s waited: ${typeof end === "number" ? `error ${end}` : end}`;
}
