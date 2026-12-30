// 컨테이너의 root (OS-022, CASE-744): 디스크에는 번호만 적히고, 안과 밖이 저마다의 명단으로 이름을 붙인다.
// 사용자 이름공간이 있으면 적기 전에 표(/proc/self/uid_map)로 번호를 옮긴다. 번호는 우분투 26.04 와 docker 에서 확인했다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** /proc/self/uid_map 의 한 줄 */
export interface MapRow {
  inside: number;
  outside: number;
  count: number;
}
export interface Account {
  uid: number;
  /** 그쪽 명단에 없으면 null */
  name: string | null;
}
export interface ContainerState {
  command: string;
  map: readonly MapRow[];
  /** 방금 쓴 표의 줄 */
  used: number | null;
  inside: Account;
  file: { name: string; owner: number } | null;
  /** 밖의 명단으로 본 임자 */
  outside: Account | null;
  /** 안에서 하려다 막혔나 */
  blocked: boolean;
  verdict: { text: string; ok: boolean } | null;
}

/** 번호를 옮기지 않는 표. 도커의 처음 상태 */
export const SAME: readonly MapRow[] = [{ inside: 0, outside: 0, count: 4294967295 }];
/** lee(1002)가 띄운 이름공간. 둘째 줄은 /etc/subuid 의 lee:231072:65536 */
export const SHIFTED: readonly MapRow[] = [
  { inside: 0, outside: 1002, count: 1 },
  { inside: 1, outside: 231072, count: 65535 },
];

export const rowOf = (map: readonly MapRow[], uid: number) =>
  map.findIndex(({ inside, count }) => uid >= inside && uid < inside + count);

/** 안의 번호가 밖에서는 몇 번인가 */
export function toOutside(map: readonly MapRow[], uid: number): number {
  const row = map[rowOf(map, uid)];
  return row.outside + uid - row.inside;
}

const OUTSIDE: Record<number, string> = { 0: "root", 1001: "kim", 1002: "lee" };
const INSIDE: Record<number, string> = { 0: "root", 1000: "app" };
const seen = (list: Record<number, string>, uid: number): Account => ({
  uid,
  name: list[uid] ?? null,
});

const who = ({ uid, name }: Account) => `${uid}${name ? ` ${name}` : ""}`;
export const describe = (s: ContainerState): string =>
  [
    s.command,
    `inside ${who(s.inside)}`,
    `map ${s.map.map((r) => `${r.inside}:${r.outside}:${r.count}`).join(", ")}`,
    ...(s.file ? [`${s.file.name} of ${s.file.owner}${s.blocked ? " refused" : ""}`] : []),
    ...(s.outside ? [`outside ${who(s.outside)}`] : []),
    ...(s.verdict ? [s.verdict.text] : []),
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<ContainerState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frame = (
    command: string,
    map: readonly MapRow[],
    uid: number,
    part: {
      /** 안에서 만든 파일의 이름 */
      make?: string;
      /** 이미 있는 남의 파일 */
      touch?: { name: string; owner: number };
      look?: boolean;
      verdict?: ContainerState["verdict"];
    },
    ko: string,
    en: string,
  ): Frame<ContainerState> => {
    const real = toOutside(map, uid);
    const file = part.make ? { name: part.make, owner: real } : (part.touch ?? null);
    return {
      state: {
        command,
        map,
        used: file ? rowOf(map, uid) : null,
        inside: seen(INSIDE, uid),
        file,
        outside: part.look && file ? seen(OUTSIDE, file.owner) : null,
        blocked: !!part.touch && part.touch.owner !== real,
        verdict: part.verdict ?? null,
      },
      caption: say(ko, en),
    };
  };
  const PLAIN = "docker run -v $PWD:/work app";
  const MATCHED = "docker run -u 1001:1001 -v $PWD:/work app";
  const ROOTLESS = "unshare -U --map-root-user --map-auto";

  return [
    {
      label: say("그냥 띄우면", "Started plainly"),
      frames: [
        frame(
          PLAIN,
          SAME,
          0,
          {},
          "따로 정하지 않은 컨테이너의 프로그램은 root, 번호 0 으로 돕니다.",
          "Unless told otherwise, a program in a container runs as root, number 0.",
        ),
        frame(
          PLAIN,
          SAME,
          0,
          { make: "app.log" },
          "-v 로 밖과 함께 쓰는 폴더에 파일을 만듭니다. 디스크에는 번호 0 이 적힙니다.",
          "It creates a file in the folder shared with -v. The disk records the number 0.",
        ),
        frame(
          PLAIN,
          SAME,
          0,
          { make: "app.log", look: true },
          "밖에서 보아도 0 은 root 입니다. 표가 모든 번호를 그대로 두기 때문입니다.",
          "Seen from outside, 0 is root too, because the map leaves every number as it is.",
        ),
        frame(
          PLAIN,
          SAME,
          0,
          {
            make: "app.log",
            look: true,
            verdict: {
              text: say("밖의 kim (1001) 은 고치지 못한다", "kim (1001) outside cannot change it"),
              ok: false,
            },
          },
          "폴더의 임자는 kim 이지만 이 파일은 0 의 것이라, kim 은 고칠 수 없습니다.",
          "The folder belongs to kim, but this file belongs to 0, so kim cannot change it.",
        ),
      ],
    },
    {
      label: say("번호를 맞추면", "With a matching number"),
      frames: [
        frame(
          MATCHED,
          SAME,
          1001,
          {},
          "kim 의 번호로 띄웠습니다. 안의 명단에는 1001 이 없어 이름이 나오지 않습니다.",
          "Now it runs under kim's number. The list inside has no 1001, so there is no name.",
        ),
        frame(
          MATCHED,
          SAME,
          1001,
          { make: "app.log" },
          "이름이 없어도 파일은 잘 만들어집니다. 커널에는 번호만 있으면 됩니다.",
          "Without a name the file is still created. The number is all the kernel needs.",
        ),
        frame(
          MATCHED,
          SAME,
          1001,
          {
            make: "app.log",
            look: true,
            verdict: { text: say("밖의 kim 이 고친다", "kim outside can change it"), ok: true },
          },
          "밖의 명단에서 1001 은 kim 입니다. 제 파일이니 마음대로 고칩니다.",
          "On the list outside, 1001 is kim. It is their own file, so they can change it.",
        ),
        frame(
          MATCHED,
          SAME,
          1001,
          {
            touch: { name: "/root", owner: 0 },
            verdict: { text: say("거절: 1001 과 0", "refused: 1001 is not 0"), ok: false },
          },
          "대신 안에서도 root 의 자리에는 쓰지 못합니다. 그런 곳에 쓰는 프로그램은 실패합니다.",
          "In return, it cannot write to root's places inside either. A program that writes there will fail.",
        ),
      ],
    },
    {
      label: say("번호를 옮기면", "With shifted numbers"),
      frames: [
        frame(
          ROOTLESS,
          SHIFTED,
          0,
          {},
          "밖의 lee 가 띄웠습니다. 이번에는 표에 안의 번호와 밖의 번호가 다르게 적혔습니다.",
          "lee started this one. This time the map pairs inside numbers with other ones outside.",
        ),
        frame(
          ROOTLESS,
          SHIFTED,
          0,
          { make: "r" },
          "안의 root 가 파일을 만듭니다. 표의 첫 줄에 따라 1002 가 적힙니다.",
          "Root inside creates a file. By the first line of the map, 1002 is recorded.",
        ),
        frame(
          ROOTLESS,
          SHIFTED,
          0,
          { make: "r", look: true },
          "밖에서 1002 는 lee 입니다. 안에서 root 여도 밖에서는 띄운 사람일 뿐입니다.",
          "Outside, 1002 is lee. Root inside is only the person who started it, seen from outside.",
        ),
        frame(
          ROOTLESS,
          SHIFTED,
          1000,
          { make: "u1", look: true },
          "안의 1000 은 둘째 줄을 씁니다. 231072 에 999 를 더해 232071 이 적힙니다.",
          "1000 inside uses the second line: 231072 plus 999 makes 232071.",
        ),
        frame(
          ROOTLESS,
          SHIFTED,
          0,
          {
            touch: { name: "/etc/shadow", owner: 0 },
            verdict: { text: say("거절: 1002 와 0", "refused: 1002 is not 0"), ok: false },
          },
          "안의 root 가 밖의 비밀번호 파일을 열려 하면 거절됩니다. 커널은 1002 로 봅니다.",
          "Root inside is refused the password file outside. To the kernel it is 1002.",
        ),
      ],
    },
  ];
}
