// 서비스의 시작 유형 (OS-009). 유형은 "SCM 이 언제 띄우나" 를 정할 뿐, 지금 돌고 있나를 말하지 않는다.
// 첫 시나리오는 컴퓨터를 켠 다음 유형이 다른 네 서비스가 뜨고 멈추는 차례, 둘째는 수동 서비스를 깨우는 셋이다.
// 네 서비스의 유형은 윈도우 10 에서 본 실제 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type StartType = "auto" | "delayed" | "manual" | "disabled";

export const TYPES = {
  Spooler: "auto",
  MapsBroker: "delayed",
  WPDBusEnum: "manual",
  RemoteRegistry: "disabled",
} as const satisfies Record<string, StartType>;
export type Name = keyof typeof TYPES;
export const NAMES = Object.keys(TYPES) as Name[];

/** 장면에서 차례로 일어나는 일 */
export const MOMENTS = ["off", "boot", "later", "done", "plug", "ask"] as const;
export type Moment = (typeof MOMENTS)[number];

/** 사용 안 함인 서비스를 시작하라고 할 때 */
export const DISABLED_ERROR = 1058;

/** 그 일이 일어났을 때 바뀌는 서비스와 새 상태. 거절은 상태를 바꾸지 않는다 */
export function change(m: Moment): { name: Name; to: "RUNNING" | "STOPPED" | "refused" } | null {
  const first = (t: StartType) => NAMES.find((n) => TYPES[n] === t)!;
  switch (m) {
    case "off":
      return null;
    case "boot":
      return { name: first("auto"), to: "RUNNING" };
    case "later":
      return { name: first("delayed"), to: "RUNNING" };
    case "done":
      return { name: first("delayed"), to: "STOPPED" };
    case "plug":
      return { name: first("manual"), to: "RUNNING" };
    case "ask":
      return { name: first("disabled"), to: "refused" };
  }
}

export interface AfterState {
  kind: "after";
  moment: Moment;
  running: readonly Name[];
  /** 이번에 바뀌었거나 거절된 서비스 */
  now: Name | null;
  refused: boolean;
}

/** 수동 서비스를 깨우는 셋 */
export const WAKERS = ["program", "event", "service"] as const;
export type Waker = (typeof WAKERS)[number];

export interface WakeState {
  kind: "wake";
  by: Waker | null;
}

export type StartTypesState = AfterState | WakeState;

export function scenarios(locale: Locale): Scenario<StartTypesState>[] {
  const ko = locale === "ko";
  const captions: Record<Moment, string> = ko
    ? {
        off: "켜기 전입니다. 네 서비스의 시작 유형이 모두 다릅니다.",
        boot: "컴퓨터를 켜면 SCM 이 자동 서비스를 띄웁니다. 로그인을 기다리지 않습니다.",
        later: "자동 서비스가 다 뜨고 조금 지나 지연된 자동 서비스를 띄웁니다.",
        done: "MapsBroker 가 스스로 멈췄습니다. 자동이라고 늘 돌고 있지는 않습니다.",
        plug: "USB 메모리를 꽂자 WPDBusEnum 이 뜹니다. 아무도 시작을 누르지 않았습니다.",
        ask: "RemoteRegistry 를 시작하라고 했지만 사용 안 함이라 1058 로 거절됩니다.",
      }
    : {
        off: "The computer is still off. The four services have four different start types.",
        boot: "When the computer starts, the SCM starts the automatic service. It waits for no logon.",
        later: "A little after all automatic services, the SCM starts the delayed one.",
        done: "MapsBroker has stopped by itself. Automatic does not mean always running.",
        plug: "I plug in a USB stick and WPDBusEnum starts. Nobody pressed a start button.",
        ask: "I ask for RemoteRegistry to start. It is disabled, so the answer is error 1058.",
      };
  let running: Name[] = [];
  const after = MOMENTS.map((moment): Frame<StartTypesState> => {
    const c = change(moment);
    if (c?.to === "RUNNING") running = [...running, c.name];
    if (c?.to === "STOPPED") running = running.filter((n) => n !== c.name);
    return {
      state: { kind: "after", moment, running, now: c?.name ?? null, refused: c?.to === "refused" },
      caption: captions[moment],
    };
  });
  const wake = (by: Waker | null, caption: string): Frame<StartTypesState> => ({
    state: { kind: "wake", by },
    caption,
  });
  return [
    { label: ko ? "켠 다음" : "After power-on", frames: after },
    {
      label: ko ? "수동을 깨우는 셋" : "Waking a manual one",
      frames: [
        wake(
          null,
          ko
            ? "수동 서비스입니다. 컴퓨터를 켤 때 SCM 은 이것을 그냥 지나칩니다."
            : "This is a manual service. The SCM passes it by when the computer starts.",
        ),
        wake(
          "program",
          ko
            ? "프로그램이 시작해 달라고 하면 뜹니다. 서비스 창의 시작 단추도 이 길입니다."
            : "It starts when a program asks for it. The start button in the services window does so.",
        ),
        wake(
          "event",
          ko
            ? "등록해 둔 사건이 일어나도 뜹니다. 이 등록을 트리거라고 합니다."
            : "It also starts when a registered event happens. Such a registration is a trigger.",
        ),
        wake(
          "service",
          ko
            ? "이 서비스가 있어야 하는 다른 서비스를 띄울 때도 함께 뜹니다."
            : "It starts as well when another service that needs it is started.",
        ),
      ],
    },
  ];
}

export function describe(s: StartTypesState): string {
  if (s.kind === "wake") return `manual service, woken by ${s.by ?? "nobody"}`;
  const rows = NAMES.map(
    (n) => `${n} (${TYPES[n]}) ${s.running.includes(n) ? "RUNNING" : "STOPPED"}`,
  );
  return `${s.moment}: ${rows.join(", ")}${s.refused ? `; start refused with ${DISABLED_ERROR}` : ""}`;
}
