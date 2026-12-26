// Type= 과 시작을 마친 때 (OS-010). 서비스가 지나는 세 지점(프로세스, 실행, 준비)은 같고, Type= 은 어느 지점을 시작으로 칠지 정한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 서비스가 차례로 지나는 지점: 프로세스가 생김, 프로그램이 실행됨, 일할 준비가 됨 */
export const POINTS = ["fork", "exec", "ready"] as const;
export type Milestone = (typeof POINTS)[number];

/** Type= 마다 시작을 마친 것으로 치는 지점 (systemd.service(5)) */
export const COUNTS_AT = { simple: "fork", exec: "exec", notify: "ready" } as const;
export type ServiceType = keyof typeof COUNTS_AT;

export type AppState = "inactive" | "activating" | "active" | "failed";

export interface TypeState {
  type: ServiceType;
  /** 지금 닿은 지점 */
  at: Milestone | null;
  /** 이 지점에서 실패했다 (파일이 없음) */
  broken: boolean;
  /** 설정을 읽는 중 */
  preparing: boolean;
  app: AppState;
  /** After=app.service 인 다음 서비스 */
  next: "waiting" | "started" | "refused" | "connected";
  /** 이번 단계에 next 가 app 에 접속해 본다 */
  calling: boolean;
}

/** Type= 과 지금까지 닿은 지점으로 systemd 가 보는 상태를 정한다 */
export function appState(type: ServiceType, at: Milestone | null, broken: boolean): AppState {
  if (broken) return "failed";
  if (!at) return "inactive";
  return POINTS.indexOf(at) >= POINTS.indexOf(COUNTS_AT[type]) ? "active" : "activating";
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: TypeState): string {
  const at = s.at ? `${s.at}${s.broken ? " failed" : ""}` : "not started";
  return `Type=${s.type} | server ${at}${s.preparing ? ", preparing" : ""} | app.service ${s.app} | next.service ${s.next}${s.calling ? " (connecting)" : ""}`;
}

export function scenarios(locale: Locale): Scenario<TypeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  type Step = [Partial<Omit<TypeState, "type" | "app" | "calling">>, string, string];
  const play = (type: ServiceType, steps: Step[]): Frame<TypeState>[] => {
    let s: TypeState = {
      type,
      at: null,
      broken: false,
      preparing: false,
      app: "inactive",
      next: "waiting",
      calling: false,
    };
    return steps.map(([more, ko, en]) => {
      s = { ...s, ...more };
      const calling = more.next === "refused" || more.next === "connected";
      s = { ...s, calling, app: appState(type, s.at, s.broken) };
      return { state: s, caption: say(ko, en) };
    });
  };
  return [
    {
      label: say("simple, 파일이 없을 때", "simple, file missing"),
      frames: play("simple", [
        [
          {},
          "Type=simple 이고 실행할 파일이 없습니다. next 는 app 이 시작한 다음 차례입니다.",
          "Type=simple, and the program file is missing. next starts once app has started.",
        ],
        [
          { at: "fork" },
          "프로세스가 생겼습니다. simple 은 이것만으로 시작을 마쳤다고 칩니다.",
          "A process exists. For simple, that alone counts as started.",
        ],
        [
          { next: "started" },
          "기다리던 next 도 시작합니다. start 명령은 성공으로 끝납니다.",
          "next, which was waiting, starts too. The start command reports success.",
        ],
        [
          { at: "exec", broken: true },
          "그 프로세스가 파일을 실행하려다 실패합니다. 이제야 failed 가 됩니다.",
          "Now that process tries to run the file and fails. Only now is the unit failed.",
        ],
        [
          { next: "refused" },
          "next 가 찾는 app 은 없습니다. simple 은 이런 실수를 시작할 때 못 알립니다.",
          "next finds no app. simple cannot report this kind of mistake at start.",
        ],
      ]),
    },
    {
      label: say("exec", "exec"),
      frames: play("exec", [
        [
          {},
          "Type=exec 이고 파일은 있습니다. app 은 켜진 뒤 준비에 몇 초가 걸립니다.",
          "Type=exec, and the file exists. app needs a few seconds to get ready.",
        ],
        [
          { at: "fork" },
          "프로세스가 생겼지만 아직 activating 입니다. 파일이 없으면 여기서 실패합니다.",
          "A process exists, but it is still activating. A missing file would fail here.",
        ],
        [
          { at: "exec", preparing: true },
          "프로그램이 실행되었습니다. exec 는 여기서 시작을 마쳤다고 칩니다.",
          "The program is running. For exec, this is where it counts as started.",
        ],
        [
          { next: "started" },
          "next 가 시작합니다. 그런데 app 은 아직 설정을 읽고 있습니다.",
          "next starts. But app is still reading its settings.",
        ],
        [
          { next: "refused" },
          "next 가 접속하지만 거절당합니다. 실행된 것과 준비된 것은 다릅니다.",
          "next connects and is refused. Running and ready are different things.",
        ],
        [
          { at: "ready", preparing: false },
          "조금 뒤 app 의 준비가 끝납니다. systemd 는 이 순간을 모릅니다.",
          "A little later app is ready. systemd does not know about this moment.",
        ],
      ]),
    },
    {
      label: say("notify", "notify"),
      frames: play("notify", [
        [
          {},
          "Type=notify 입니다. app 은 준비가 끝나면 스스로 알리도록 만들었습니다.",
          "Type=notify. app is written to report by itself when it is ready.",
        ],
        [
          { at: "fork" },
          "프로세스가 생겼습니다. 아직 activating 입니다.",
          "A process exists. The unit is still activating.",
        ],
        [
          { at: "exec", preparing: true },
          "프로그램이 실행되어도 activating 입니다. next 는 계속 기다립니다.",
          "The program is running, and it is still activating. next keeps waiting.",
        ],
        [
          { at: "ready", preparing: false },
          "포트를 연 app 이 READY=1 을 보냅니다. 여기서 시작을 마쳤다고 칩니다.",
          "app opens its port and sends READY=1. Here it counts as started.",
        ],
        [{ next: "started" }, "이제야 next 가 시작합니다.", "Only now does next start."],
        [
          { next: "connected" },
          "접속이 한 번에 됩니다. After= 는 여기서 정한 때까지 기다린 것입니다.",
          "The connection works at once. After= waited until the moment set by Type=.",
        ],
      ]),
    },
  ];
}
