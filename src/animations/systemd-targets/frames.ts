// target: 부팅이 맞춰 서는 지점 (OS-010). 첫 시나리오는 유닛과 지점을 한 박자씩 진행하는 작은 모의실험이고,
// 둘째 시나리오는 network.target 과 network-online.target 을 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Phase = "waiting" | "starting" | "done" | "failed";

export interface BootUnit {
  name: string;
  /** 이 유닛을 묶은 target 의 차례 */
  gate: number;
  /** 같은 묶음 안에서 먼저 끝나야 하는 유닛 */
  after?: string;
  fails?: boolean;
}

export const GATES = ["sysinit.target", "basic.target", "multi-user.target"] as const;

export const UNITS: readonly BootUnit[] = [
  { name: "var.mount", gate: 0 },
  { name: "udevd", gate: 0 },
  { name: "ssh.socket", gate: 1 },
  { name: "dbus.socket", gate: 1 },
  { name: "db.service", gate: 2 },
  { name: "app.service", gate: 2, after: "db.service" },
  { name: "report.service", gate: 2, fails: true },
];

export interface BootShot {
  phase: Record<string, Phase>;
  /** 닿은 지점의 수 */
  reached: number;
}

const finished = (p: Phase) => p === "done" || p === "failed";

/** 부팅을 한 박자씩 진행하며 찍은 사진. 지점은 묶인 유닛이 모두 끝나면(성공이든 실패든) 닿는다 */
export function boot(units: readonly BootUnit[]): BootShot[] {
  const phase: Record<string, Phase> = Object.fromEntries(units.map((u) => [u.name, "waiting"]));
  const shots: BootShot[] = [{ phase: { ...phase }, reached: 0 }];
  let reached = 0;
  while (reached < GATES.length) {
    const group = units.filter((u) => u.gate === reached);
    for (const u of group)
      if (phase[u.name] === "starting") phase[u.name] = u.fails ? "failed" : "done";
    for (const u of group)
      if (phase[u.name] === "waiting" && (!u.after || finished(phase[u.after])))
        phase[u.name] = "starting";
    if (group.every((u) => finished(phase[u.name]))) reached++;
    shots.push({ phase: { ...phase }, reached });
  }
  return shots;
}

export interface BootState extends BootShot {
  kind: "boot";
}

export interface NetworkState {
  kind: "network";
  /** app 이 뒤에 서는 지점 */
  after: "network.target" | "network-online.target";
  /** 0 꺼짐, 1 네트워크 관리 서비스가 뜸, 2 주소를 받음 */
  net: 0 | 1 | 2;
  app: "waiting" | "failed" | "running";
}

export type TargetState = BootState | NetworkState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: TargetState): string {
  if (s.kind === "boot") {
    const units = Object.entries(s.phase).map(([name, p]) => `${name} ${p}`);
    return `reached: ${GATES.slice(0, s.reached).join(", ") || "none"} | ${units.join(", ")}`;
  }
  const net = [
    "network off",
    "network.target reached, no address",
    "network-online.target reached",
  ];
  return `app After=${s.after} | ${net[s.net]} | app ${s.app}`;
}

export function scenarios(locale: Locale): Scenario<TargetState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const captions: [string, string][] = [
    [
      "부팅이 시작됩니다. 맨 아래 셋이 target, 곧 부팅이 차례로 맞춰 서는 지점입니다.",
      "The boot begins. The three at the bottom are targets, points it passes in order.",
    ],
    [
      "첫 묶음은 디스크 붙이기와 장치 관리입니다. 순서가 없으면 함께 시작합니다.",
      "The first group mounts a disk and manages devices. With no order, they start together.",
    ],
    [
      "묶음이 모두 끝나 sysinit.target 에 닿았습니다. 기본 준비가 된 것입니다.",
      "The whole group is done, so sysinit.target is reached. The basics are in place.",
    ],
    [
      "다음 묶음은 소켓입니다. 접속을 받을 곳을 서비스보다 먼저 마련합니다.",
      "Next come the sockets: places to accept connections, ready before the services.",
    ],
    [
      "basic.target 에 닿았습니다. 보통의 서비스는 적지 않아도 이 뒤에 섭니다.",
      "basic.target is reached. Ordinary services line up after it without saying so.",
    ],
    [
      "이제 enable 해 둔 서비스들입니다. app 은 After=db 라서 한 박자 기다립니다.",
      "Now the services you enabled. app says After=db, so it waits a beat.",
    ],
    [
      "db 가 떠서 app 이 시작합니다. report 는 실패했습니다.",
      "db is up, so app starts. report has failed.",
    ],
    [
      "모두 끝나 multi-user.target 에 닿습니다. 실패 하나가 부팅을 막지 않습니다.",
      "All are finished, so multi-user.target is reached. One failure does not block the boot.",
    ],
  ];
  const shots = boot(UNITS);
  if (shots.length !== captions.length) throw new Error(`사진 ${shots.length}장`);
  const network = (
    [
      [
        { after: "network.target", net: 0, app: "waiting" },
        "app 은 뜨자마자 먼 컴퓨터의 db 에 붙습니다. After=network.target 을 적었습니다.",
        "app connects to a db on another machine at start. It says After=network.target.",
      ],
      [
        { net: 1 },
        "network.target 은 네트워크를 맡는 서비스가 떴다는 뜻입니다. 주소는 아직 없습니다.",
        "network.target means the service in charge of the network is up. No address yet.",
      ],
      [
        { app: "failed" },
        "그래도 app 은 시작합니다. 주소가 없어 db 에 붙지 못하고 실패합니다.",
        "app starts all the same. Without an address it cannot reach db and fails.",
      ],
      [
        { after: "network-online.target", net: 0, app: "waiting" },
        "network-online.target 으로 바꿔 적고 다시 부팅합니다. Wants= 도 함께 적습니다.",
        "Change it to network-online.target and boot again. Wants= is written as well.",
      ],
      [
        { net: 1 },
        "네트워크를 맡는 서비스가 떠도 app 은 계속 기다립니다.",
        "The network service is up, but app keeps waiting.",
      ],
      [
        { net: 2 },
        "주소를 받아 네트워크가 이어졌다고 봅니다. network-online.target 은 이때 닿습니다.",
        "An address arrives, so the network counts as up. Now network-online.target is reached.",
      ],
      [
        { app: "running" },
        "이제 app 이 시작하고 접속이 됩니다. 대신 부팅이 그만큼 늦어집니다.",
        "Now app starts and connects. In return, the boot takes that much longer.",
      ],
    ] as [Partial<NetworkState>, string, string][]
  ).reduce<Frame<TargetState>[]>((frames, [more, ko, en]) => {
    const before = frames.at(-1)?.state;
    return [
      ...frames,
      { state: { ...before, kind: "network", ...more } as NetworkState, caption: say(ko, en) },
    ];
  }, []);
  return [
    {
      label: say("부팅의 지점들", "Points of the boot"),
      frames: shots.map((shot, i) => ({
        state: { kind: "boot", ...shot },
        caption: say(...captions[i]),
      })),
    },
    { label: say("네트워크 기다리기", "Waiting for the network"), frames: network },
  ];
}
