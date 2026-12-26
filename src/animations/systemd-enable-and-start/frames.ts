// 지금 띄우기와 부팅 때 띄우기 (OS-010). 디스크에 남는 것(링크, 막음)과 메모리에만 있는 것(프로세스)을 나눠 두고
// 명령을 실제로 적용한다. 전원을 껐다 켜면 메모리만 비고, 부팅은 디스크의 링크를 보고 띄운다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface Machine {
  /** multi-user.target.wants/ 에 링크가 있나 (디스크) */
  linked: boolean;
  /** /dev/null 로 이어 막아 두었나 (디스크) */
  masked: boolean;
  /** 프로세스가 도나 (메모리) */
  running: boolean;
}

export type Command =
  "start" | "stop" | "enable" | "disable" | "mask" | "unmask" | "power off" | "boot";

/** 명령 하나를 적용한다. 막힌 유닛의 start 는 거절된다 */
export function apply(m: Machine, c: Command): { next: Machine; refused: boolean } {
  const ok = (change: Partial<Machine>) => ({ next: { ...m, ...change }, refused: false });
  switch (c) {
    case "start":
      return m.masked ? { next: m, refused: true } : ok({ running: true });
    case "stop":
    case "power off":
      return ok({ running: false });
    case "enable":
      return m.masked ? { next: m, refused: true } : ok({ linked: true });
    case "disable":
      return ok({ linked: false });
    case "mask":
      return ok({ masked: true });
    case "unmask":
      return ok({ masked: false });
    case "boot":
      return ok({ running: m.linked && !m.masked });
  }
}

export interface EnableState extends Machine {
  command: Command | null;
  refused: boolean;
  /** 전원이 꺼져 있다 */
  off: boolean;
  /** 이번에 바뀐 쪽 */
  touched: "disk" | "memory" | null;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: EnableState): string {
  return `${s.command ?? "no command"}${s.refused ? " (refused)" : ""} | disk: ${s.masked ? "masked" : s.linked ? "link in multi-user.target.wants" : "no link"} | memory: ${s.off ? "power off" : s.running ? "server running" : "not running"}`;
}

type Step = [command: Command | null, ko: string, en: string];

const START_ONLY: Step[] = [
  [
    null,
    "왼쪽은 꺼도 남는 디스크, 오른쪽은 끄면 비는 메모리입니다. 유닛 파일만 있습니다.",
    "Left is the disk, which survives power-off. Right is memory. Only the unit file exists.",
  ],
  [
    "start",
    "start 는 지금 프로세스를 띄웁니다. 디스크에는 아무것도 남기지 않습니다.",
    "start runs the process now. It leaves nothing on the disk.",
  ],
  [
    "power off",
    "컴퓨터를 끕니다. 메모리에 있던 프로세스가 사라집니다.",
    "The machine is switched off. The process in memory is gone.",
  ],
  [
    "boot",
    "다시 켜도 app 은 뜨지 않습니다. 부팅 때 볼 링크가 없기 때문입니다.",
    "After a boot, app is not running: there is no link for the boot to find.",
  ],
];

const ENABLE: Step[] = [
  [
    null,
    "같은 자리에서 다시 시작합니다. 이번에는 부팅 때마다 뜨게 하려고 합니다.",
    "Back to the same starting point. This time app should come up at every boot.",
  ],
  [
    "enable",
    "enable 은 디스크에 링크를 만듭니다. 지금은 아무것도 띄우지 않습니다.",
    "enable creates a link on the disk. It does not start anything now.",
  ],
  [
    "start",
    "지금도 필요하니 start 도 합니다. 둘을 한 번에 하는 것이 enable --now 입니다.",
    "You need it now as well, so you also start it. enable --now does both at once.",
  ],
  [
    "power off",
    "컴퓨터를 끕니다. 프로세스는 사라지고 링크는 남습니다.",
    "Power off. The process is gone, and the link stays.",
  ],
  [
    "boot",
    "켜질 때 systemd 가 링크를 보고 app 을 띄웁니다.",
    "On boot, systemd finds the link and starts app.",
  ],
  [
    "disable",
    "disable 은 링크만 지웁니다. 돌던 app 은 계속 돕니다.",
    "disable only removes the link. The running app keeps running.",
  ],
  [
    "stop",
    "지금도 멈추려면 stop 을 따로 합니다. 링크와 프로세스는 서로 모릅니다.",
    "To stop it now, you also need stop. The link and the process are independent.",
  ],
];

const MASK: Step[] = [
  [
    null,
    "이번에는 app 이 절대로 뜨지 않게 하고 싶습니다. 링크는 없는 상태입니다.",
    "This time app must never start. There is no link at the moment.",
  ],
  [
    "start",
    "disable 되어 있어도 누군가 start 를 치면 뜹니다. 막은 것이 아닙니다.",
    "Even when disabled, it runs if someone types start. That is no lock.",
  ],
  ["stop", "멈추고 다른 방법을 씁니다.", "Stop it and use another way."],
  [
    "mask",
    "mask 는 유닛 이름을 /dev/null 로 이어 둡니다. 읽을 내용이 없어집니다.",
    "mask links the unit's name to /dev/null. There is nothing left to read.",
  ],
  [
    "start",
    "이제 start 도 거절됩니다. 다른 유닛이 불러도 뜨지 않습니다.",
    "Now even start is refused. It does not run when another unit calls it either.",
  ],
  [
    "unmask",
    "unmask 로 그 링크를 지우면 예전으로 돌아옵니다. 뜨는 일은 따로 시킵니다.",
    "unmask removes that link and all is as before. Starting is a separate step.",
  ],
];

export function scenarios(locale: Locale): Scenario<EnableState>[] {
  const ko = locale === "ko";
  const play = (steps: Step[]): Frame<EnableState>[] => {
    let m: Machine = { linked: false, masked: false, running: false };
    return steps.map(([command, inKo, inEn]) => {
      const before = m;
      const { next, refused } = command ? apply(m, command) : { next: m, refused: false };
      m = next;
      const disk = before.linked !== m.linked || before.masked !== m.masked;
      const touched = disk ? "disk" : before.running !== m.running ? "memory" : null;
      return {
        state: { ...m, command, refused, off: command === "power off", touched },
        caption: ko ? inKo : inEn,
      };
    });
  };
  return [
    { label: ko ? "start 만" : "start only", frames: play(START_ONLY) },
    { label: "enable", frames: play(ENABLE) },
    { label: "mask", frames: play(MASK) },
  ];
}
