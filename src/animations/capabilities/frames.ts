// root 의 힘을 나눈 조각들 (OS-022, CASE-745): 커널 7.0 에는 0번부터 40번까지 마흔한 개가 있다.
// 켜진 조각의 목록은 우분투 26.04 컨테이너의 /proc/self/status 에서 읽었다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** 조각의 수. /proc/sys/kernel/cap_last_cap 이 40 이다 */
export const COUNT = 41;
/** 도커가 컨테이너의 root 에게 남기는 조각. CapEff 00000000a80425fb */
export const DOCKER: readonly number[] = [0, 1, 3, 4, 5, 6, 7, 8, 10, 13, 18, 27, 29, 31];

const NAMES = {
  1: "DAC_OVERRIDE",
  10: "NET_BIND_SERVICE",
  21: "SYS_ADMIN",
  25: "SYS_TIME",
} as const;
export type Need = keyof typeof NAMES;

export interface PowerState {
  command: string;
  who: { uid: number; name: string };
  /** 돌린 파일에 붙은 조각 */
  attached: number | null;
  /** 켜진 조각 */
  on: readonly number[];
  /** 하려는 일과 거기 필요한 조각 */
  want: { what: string; need: Need; name: string } | null;
  /** 됐나. 아직 해 보지 않았으면 null */
  ok: boolean | null;
}

/** CapEff 에 찍히는 열여섯 자리 */
export const mask = (on: readonly number[]): string =>
  on
    .reduce((sum, bit) => sum + (BigInt(1) << BigInt(bit)), BigInt(0))
    .toString(16)
    .padStart(16, "0");

export const describe = (s: PowerState): string =>
  [
    s.command,
    `${s.who.uid} ${s.who.name}`,
    `attached ${s.attached ?? "none"}`,
    `${s.on.length} of ${COUNT} on, ${mask(s.on)}`,
    ...(s.want ? [`${s.want.what} needs ${s.want.need} ${s.want.name}`] : []),
    ...(s.ok === null ? [] : [s.ok ? "allowed" : "refused"]),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<PowerState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const LEE = { uid: 1002, name: "lee" };
  const ROOT = { uid: 0, name: "root" };
  const all = Array.from({ length: COUNT }, (_, i) => i);
  const port = { what: say("80번 포트 열기", "open port 80"), need: 10 as Need };
  const shadow = { what: say("/etc/shadow 읽기", "read /etc/shadow"), need: 1 as Need };
  const mount = { what: say("디스크 붙이기", "mount a disk"), need: 21 as Need };
  const clock = { what: say("시계 바꾸기", "set the clock"), need: 25 as Need };
  const home = { what: say("lee 의 집에 쓰기", "write in lee's home"), need: 1 as Need };
  const frame = (
    command: string,
    who: PowerState["who"],
    attached: number | null,
    on: readonly number[],
    want: { what: string; need: Need } | null,
    tried: boolean,
    ko: string,
    en: string,
  ): Frame<PowerState> => ({
    state: {
      command,
      who,
      attached,
      on,
      want: want && { ...want, name: NAMES[want.need] },
      ok: want && tried ? on.includes(want.need) : null,
    },
    caption: say(ko, en),
  });

  return [
    {
      label: say("80번 포트", "Port 80"),
      frames: [
        frame(
          "web 80",
          LEE,
          null,
          [],
          null,
          false,
          "칸 하나가 root 의 힘 한 조각입니다. lee 가 띄운 프로그램에는 하나도 없습니다.",
          "Each cell is one piece of root's power. A program started by lee has none of them.",
        ),
        frame(
          "web 80",
          LEE,
          null,
          [],
          port,
          true,
          "1024 보다 작은 포트를 열려면 10번 조각이 있어야 합니다. 없으니 거절됩니다.",
          "A port below 1024 needs piece 10. It is missing, so the request is refused.",
        ),
        frame(
          "sudo web 80",
          ROOT,
          null,
          all,
          port,
          true,
          "root 로 띄우면 열립니다. 그런데 필요 없는 마흔 조각까지 함께 켜졌습니다.",
          "Run as root and it opens. But forty pieces nobody needed are switched on as well.",
        ),
        frame(
          "web 80",
          LEE,
          10,
          [10],
          port,
          true,
          "파일에 10번 조각만 붙여 두면 lee 가 띄워도 열립니다. 켜진 것은 하나뿐입니다.",
          "Attach only piece 10 to the file, and it opens for lee too. Just one piece is on.",
        ),
      ],
    },
    {
      label: say("파일에 붙은 힘", "Power on a file"),
      frames: [
        frame(
          "web 80",
          LEE,
          10,
          [10],
          port,
          true,
          "조각은 사람이 아니라 파일 web 에 붙어 있습니다. 누가 띄워도 켜집니다.",
          "The piece is attached to the file web, not to a person. It is on for whoever runs it.",
        ),
        frame(
          "web 80",
          LEE,
          10,
          [10],
          shadow,
          true,
          "이 프로그램이 뚫려도 비밀번호 파일은 못 읽습니다. 1번 조각은 꺼져 있습니다.",
          "Even if it is broken into, the password file stays closed. Piece 1 is off.",
        ),
        frame(
          "cp web web2; web2 80",
          LEE,
          null,
          [],
          port,
          true,
          "베낀 파일에는 조각이 따라오지 않습니다. 내용은 같아도 거절됩니다.",
          "A copy does not carry the piece along. Same contents, and it is refused.",
        ),
        frame(
          "web 80",
          LEE,
          null,
          [],
          port,
          true,
          "새로 빌드해 덮어써도 떨어집니다. 새 판을 올릴 때마다 다시 붙여야 합니다.",
          "Building it anew drops the piece as well. It has to be attached again each release.",
        ),
      ],
    },
    {
      label: say("힘이 빠진 root", "Root without power"),
      frames: [
        frame(
          "docker run app",
          ROOT,
          null,
          DOCKER,
          null,
          false,
          "컨테이너의 root 입니다. 번호는 0 이지만 켜진 조각은 열넷뿐입니다.",
          "This is root in a container. The number is 0, but only fourteen pieces are on.",
        ),
        frame(
          "mount /dev/sdb1 /mnt",
          ROOT,
          null,
          DOCKER,
          mount,
          true,
          "디스크를 붙이려면 21번이 필요합니다. 꺼져 있어 root 인데도 거절됩니다.",
          "Mounting a disk needs piece 21. It is off, so even root is refused.",
        ),
        frame(
          "date -s 12:00",
          ROOT,
          null,
          DOCKER,
          clock,
          true,
          "시계는 25번입니다. 컨테이너가 밖의 시계를 바꾸지 못하는 까닭입니다.",
          "The clock is piece 25. That is why a container cannot change the time outside.",
        ),
        frame(
          "touch /home/lee/x",
          ROOT,
          null,
          DOCKER.filter((bit) => bit !== 1),
          home,
          true,
          "1번까지 빼면 남의 집에도 못 들어갑니다. 커널이 보는 것은 이름이 아니라 조각입니다.",
          "Take piece 1 away and other homes close too. The kernel checks pieces, not the name.",
        ),
      ],
    },
  ];
}
