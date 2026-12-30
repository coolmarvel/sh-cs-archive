// PATH 로 명령 찾기 (OS-021, CASE-731). 적힌 차례대로 디렉터리를 뒤져 처음 나온 실행 파일을 띄운다.
// 디스크와 PATH 를 두고 찾기를 실제로 돌린다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

const HOME_BIN = "/home/kim/bin";
const LOCAL = "/usr/local/bin";
const USR = "/usr/bin";
/** 지금 폴더 */
export const HERE = "/home/kim/work";

/** 디렉터리마다 든 파일과 실행 권한 */
export const DISK: Readonly<Record<string, readonly { file: string; exec: boolean }[]>> = {
  [HOME_BIN]: [{ file: "report", exec: true }],
  [LOCAL]: [{ file: "notes", exec: false }],
  [USR]: [
    { file: "ls", exec: true },
    { file: "report", exec: true },
  ],
  [HERE]: [{ file: "tool", exec: true }],
};

export type Outcome = "run" | "none" | "denied";

export interface Found {
  /** 뒤진 디렉터리의 수. 이름에 / 가 있으면 0 */
  looked: number;
  /** 찾은 디렉터리 */
  dir: string | null;
  outcome: Outcome;
}

/** 셸이 하는 찾기. 이름에 / 가 있으면 PATH 를 보지 않고 그 자리의 파일을 연다. PATH 의 빈 칸은 지금 폴더다 */
export function lookUp(name: string, path: readonly string[]): Found {
  if (name.startsWith("./")) {
    const here = DISK[HERE].some(({ file, exec }) => exec && file === name.slice(2));
    return { looked: 0, dir: here ? HERE : null, outcome: here ? "run" : "none" };
  }
  let denied: string | null = null;
  for (const [i, entry] of path.entries()) {
    const dir = entry || HERE;
    const hit = DISK[dir].find(({ file }) => file === name);
    if (hit?.exec) return { looked: i + 1, dir, outcome: "run" };
    if (hit) denied ??= dir;
  }
  return { looked: path.length, dir: denied, outcome: denied ? "denied" : "none" };
}

/** 못 띄웠을 때 bash 가 돌려주는 종료 코드 */
export const EXIT: Record<Exclude<Outcome, "run">, number> = { none: 127, denied: 126 };

export interface PathState {
  /** 방금 친 명령 */
  command: string;
  path: readonly string[];
  /** 디스크에는 있지만 PATH 에는 없는 디렉터리 */
  others: readonly string[];
  /** 지금까지 뒤진 디렉터리 수 */
  looked: number;
  /** 다 찾았으면 결과 */
  found: Found | null;
  /** 방금 바뀐 것은 PATH 다 */
  changed: boolean;
}

export const describe = ({ command, path, others, looked, found }: PathState): string =>
  [
    command || "quiet",
    `PATH=${path.join(":")}`,
    ...(others.length ? [`not on PATH: ${others.join(" ")}`] : []),
    found
      ? found.outcome === "run"
        ? `runs ${found.dir}/${command.replace("./", "")}`
        : `exit ${EXIT[found.outcome]}`
      : `${looked} looked`,
  ].join(" | ");

export function scenarios(locale: Locale): Scenario<PathState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const usual = [LOCAL, USR];
  const front = [HOME_BIN, LOCAL, USR];
  const back = [LOCAL, USR, HOME_BIN];
  const frame = (part: Partial<PathState>, ko: string, en: string): Frame<PathState> => ({
    state: {
      command: "",
      path: front,
      others: [],
      looked: 0,
      found: null,
      changed: false,
      ...part,
    },
    caption: say(ko, en),
  });
  /** 끝까지 찾아 본 결과 */
  const end = (command: string, part: Partial<PathState>, ko: string, en: string) => {
    const found = lookUp(command, part.path ?? front);
    return frame({ command, looked: found.looked, found, ...part }, ko, en);
  };

  return [
    {
      label: say("앞에서부터", "From the front"),
      frames: [
        frame(
          {},
          "PATH 에 디렉터리 셋이 차례대로 적혀 있습니다. 오른쪽은 그 안에 든 파일입니다.",
          "PATH lists three directories in order. On the right are the files inside them.",
        ),
        frame(
          { command: "ls", looked: 1 },
          "ls 를 쳤습니다. 셸은 첫 디렉터리부터 봅니다. 여기에는 없습니다.",
          "We type ls. The shell looks in the first directory. It is not there.",
        ),
        frame(
          { command: "ls", looked: 2 },
          "둘째에도 없습니다. 다음으로 넘어갑니다.",
          "Not in the second either. On to the next.",
        ),
        end(
          "ls",
          {},
          "셋째에서 찾았습니다. 셸은 /usr/bin/ls 를 띄웁니다.",
          "Found in the third. The shell starts /usr/bin/ls.",
        ),
        end(
          "report",
          {},
          "report 는 두 곳에 있습니다. 첫 디렉터리에서 찾았으니 거기서 멈춥니다.",
          "report is in two places. It is found in the first directory, so the search stops there.",
        ),
        end(
          "report",
          { path: back },
          "내 디렉터리를 맨 뒤로 옮기면 /usr/bin 의 것이 먼저입니다. 차례가 곧 우선순위입니다.",
          "Move my directory to the end and the one in /usr/bin wins. Order is priority.",
        ),
      ],
    },
    {
      label: say("찾지 못할 때", "When it is not found"),
      frames: [
        frame(
          { path: usual, others: [HERE] },
          "지금 폴더에 tool 이 있습니다. PATH 에는 이 폴더가 적혀 있지 않습니다.",
          "The current folder has a file called tool. PATH does not list this folder.",
        ),
        end(
          "tool",
          { path: usual, others: [HERE] },
          "PATH 의 두 곳에 없으니 없는 명령입니다. 지금 폴더는 보지 않습니다. 종료 코드 127.",
          "It is in neither directory on PATH, and the current folder is not searched: exit code 127.",
        ),
        end(
          "./tool",
          { path: usual, others: [HERE] },
          "이름에 / 가 있으면 찾지 않습니다. 적힌 자리의 파일을 그대로 띄웁니다.",
          "A name with a slash is not searched for. The file at that place is started.",
        ),
        end(
          "notes",
          { path: usual, others: [HERE] },
          "notes 는 찾았지만 실행 권한(x)이 없습니다. bash 의 종료 코드는 126 입니다.",
          "notes is found but has no execute permission (x). In bash the exit code is 126.",
        ),
      ],
    },
    {
      label: say("PATH 를 고칠 때", "Changing PATH"),
      frames: [
        frame(
          { path: usual, others: [HOME_BIN] },
          "내 프로그램을 넣어 둔 /home/kim/bin 을 PATH 에 더하려고 합니다.",
          "We want to add /home/kim/bin, where my own programs live, to PATH.",
        ),
        frame(
          { command: "PATH=/home/kim/bin", path: [HOME_BIN], others: usual, changed: true },
          "이렇게 적으면 더하는 것이 아니라 덮어씁니다. 원래 있던 둘이 빠졌습니다.",
          "Written this way it does not add. It overwrites, and the two old ones are gone.",
        ),
        end(
          "ls",
          { path: [HOME_BIN], others: usual },
          "이제 ls 도 찾지 못합니다. 파일은 디스크에 그대로 있고, 찾을 곳만 잃었습니다.",
          "Now even ls is not found. The file is still on disk; only the place to look is lost.",
        ),
        frame(
          { command: "PATH=/home/kim/bin:$PATH", changed: true },
          "새 창입니다. $PATH 자리에 원래 값이 들어가 앞에 하나가 더해집니다. 내 것이 먼저입니다.",
          "A new window. The old value goes where $PATH is, so one is added in front. Mine come first.",
        ),
        frame(
          { command: "PATH=$EXTRA:$PATH", path: ["", LOCAL, USR], changed: true },
          "또 새 창입니다. EXTRA 가 비어 있으면 맨 앞에 : 만 남고, 빈 칸은 지금 폴더입니다.",
          "Another new window. If EXTRA is empty, a lone colon is left in front: the current folder.",
        ),
        end(
          "tool",
          { path: ["", LOCAL, USR] },
          "남이 둔 파일이 먼저 실행될 수 있습니다. 빈 칸과 점(.) 은 넣지 않습니다.",
          "A file left there by someone else could run first. Keep empty entries and dots out.",
        ),
      ],
    },
  ];
}
