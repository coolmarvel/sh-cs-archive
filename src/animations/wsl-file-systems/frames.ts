// WSL 의 두 파일 나무 (OS-003). 첫 시나리오는 도구와 파일이 다른 쪽에 있을 때 파일 서버를 지나는 모습,
// 둘째는 대소문자만 다른 두 이름, 셋째는 chmod 가 두 쪽에서 다르게 듣는 까닭이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Side = "windows" | "linux";

/** 경로가 가리키는 파일이 실제로 있는 쪽 */
export function sideOf(path: string): Side {
  if (/^\/mnt\/[a-z](\/|$)/.test(path)) return "windows";
  if (path.startsWith("/")) return "linux";
  if (/^\\\\wsl(\$|\.localhost)\\/i.test(path)) return "linux";
  return "windows";
}

/** 도구가 그 경로를 열 때 파일 서버를 지나나 */
export const crosses = (tool: Side, path: string) => sideOf(path) !== tool;

export interface GateState {
  kind: "gate";
  tool: Side | null;
  path: string | null;
  /** 여는 파일의 수 */
  files: number;
}

/** 파일 서버를 오간 횟수의 아래 한계: 파일마다 적어도 한 번 묻고 한 번 듣는다 */
export const trips = (s: GateState) => (s.tool && s.path && crosses(s.tool, s.path) ? s.files : 0);

export interface File {
  name: string;
  text: string;
}

/** 저장: 같은 이름이 있으면 내용만 바뀌고 이름은 처음 것 그대로다. 윈도우 쪽은 대소문자를 같은 글자로 본다 */
export function save(folder: readonly File[], file: File, side: Side): File[] {
  const key = (name: string) => (side === "windows" ? name.toLowerCase() : name);
  const at = folder.findIndex((f) => key(f.name) === key(file.name));
  return at < 0
    ? [...folder, file]
    : folder.map((f, i) => (i === at ? { ...f, text: file.text } : f));
}

export interface NamesState {
  kind: "names";
  windows: File[];
  linux: File[];
  /** 이번에 저장하는 것과 지금 보는 쪽 */
  writing: File | null;
  look: Side | "both";
}

export interface RightsState {
  kind: "rights";
  windows: number;
  linux: number;
  command: string | null;
  look: Side | "both";
  /** ssh 가 열쇠를 살펴보나 */
  ssh: boolean;
}

/** 윈도우에서 내가 할 수 있는 일(rwx)을 나, 그룹, 남에 똑같이 보여 준다 (메타데이터를 켜지 않은 기본값) */
export const shownMode = (mine: number) => mine * 0o111;

/** chmod: 리눅스 쪽은 적은 그대로, 윈도우 쪽은 기본값이면 쓰기 권한을 모두 뺄 때만 읽기 전용이 된다 */
export function chmod(side: Side, now: number, to: number): number {
  if (side === "linux") return to;
  return to & 0o222 ? now : now & ~0o222;
}

/** ssh 는 그룹이나 남에게 열린 개인 열쇠를 쓰지 않는다 */
export const sshAccepts = (mode: number) => (mode & 0o077) === 0;

/** 0o640 -> ["rw-", "r--", "---"] */
export const triads = (mode: number) =>
  [6, 3, 0].map((shift) =>
    ["r", "w", "x"].map((c, i) => ((mode >> shift) & (4 >> i) ? c : "-")).join(""),
  );

export type WslState = GateState | NamesState | RightsState;

export function scenarios(locale: Locale): Scenario<WslState>[] {
  const ko = locale === "ko";
  const gate = (
    tool: Side | null,
    path: string | null,
    files: number,
    caption: string,
  ): Frame<WslState> => ({ state: { kind: "gate", tool, path, files }, caption });

  const A: File = { name: "Makefile", text: "A" };
  const B: File = { name: "makefile", text: "B" };
  const first = { windows: save([], A, "windows"), linux: save([], A, "linux") };
  const names = (state: Omit<NamesState, "kind">, caption: string): Frame<WslState> => ({
    state: { kind: "names", ...state },
    caption,
  });

  const mounted = shownMode(7);
  const rights = (state: Omit<RightsState, "kind">, caption: string): Frame<WslState> => ({
    state: { kind: "rights", ...state },
    caption,
  });
  const after = {
    windows: chmod("windows", mounted, 0o600),
    linux: chmod("linux", 0o644, 0o600),
  };

  return [
    {
      label: ko ? "두 나무 사이의 문" : "The gate between",
      frames: [
        gate(
          null,
          null,
          0,
          ko
            ? "WSL 2 는 윈도우 옆에서 리눅스 커널을 따로 돌립니다. 파일 나무도 둘입니다."
            : "WSL 2 runs a Linux kernel of its own next to Windows. There are two file trees as well.",
        ),
        gate(
          "linux",
          "/home/sh/app/a.txt",
          1,
          ko
            ? "리눅스 도구가 /home 의 파일을 엽니다. 리눅스 안에서 끝납니다."
            : "A Linux tool opens a file under /home. Everything stays on the Linux side.",
        ),
        gate(
          "linux",
          "/mnt/c/app/a.txt",
          1,
          ko
            ? "/mnt/c 의 파일은 윈도우에 있습니다. 파일 서버가 문처럼 서서 대신 열어 줍니다."
            : "A file under /mnt/c lives in Windows. A file server stands between and opens it for us.",
        ),
        gate(
          "windows",
          "\\\\wsl$\\Ubuntu\\home\\sh\\app\\a.txt",
          1,
          ko
            ? "거꾸로도 됩니다. 윈도우 프로그램은 \\\\wsl$ 로 리눅스의 파일을 엽니다."
            : "It works the other way around too: Windows programs reach Linux files through \\\\wsl$.",
        ),
        gate(
          "linux",
          "/mnt/c/app",
          1000,
          ko
            ? "작은 파일 천 개를 /mnt/c 에서 열면 문을 적어도 천 번 오갑니다."
            : "Opening a thousand small files under /mnt/c takes at least a thousand trips through the gate.",
        ),
        gate(
          "linux",
          "/home/sh/app",
          1000,
          ko
            ? "같은 파일이 /home 에 있으면 한 번도 지나지 않습니다. 도구 옆에 파일을 둡니다."
            : "With the same files under /home there is not one trip. Keep the files next to the tool.",
        ),
      ],
    },
    {
      label: ko ? "대소문자" : "Letter case",
      frames: [
        names(
          { ...first, writing: A, look: "both" },
          ko
            ? "두 폴더에 같은 일을 합니다. 먼저 Makefile 에 A 를 적어 저장합니다."
            : "The same work in both folders. First save an A in a file named Makefile.",
        ),
        names(
          {
            windows: first.windows,
            linux: save(first.linux, B, "linux"),
            writing: B,
            look: "linux",
          },
          ko
            ? "이번에는 makefile 에 B 를 저장합니다. 리눅스 쪽에는 둘째 파일이 생깁니다."
            : "Now save a B in makefile. On the Linux side a second file appears.",
        ),
        names(
          {
            windows: save(first.windows, B, "windows"),
            linux: save(first.linux, B, "linux"),
            writing: B,
            look: "windows",
          },
          ko
            ? "윈도우 쪽에서는 같은 이름입니다. 새 파일 대신 Makefile 의 내용이 B 가 됩니다."
            : "On the Windows side it is the same name. No new file: the text of Makefile becomes B.",
        ),
        names(
          {
            windows: save(first.windows, B, "windows"),
            linux: save(first.linux, B, "linux"),
            writing: null,
            look: "both",
          },
          ko
            ? "파일 둘이 한쪽에서는 하나입니다. 대소문자만 다른 이름은 짓지 않는 것이 안전합니다."
            : "Two files on one side, one on the other. Avoid names that differ only in case.",
        ),
      ],
    },
    {
      label: ko ? "권한" : "Permissions",
      frames: [
        rights(
          { windows: mounted, linux: 0o644, command: null, look: "both", ssh: false },
          ko
            ? "열쇠 파일을 두 쪽에 둡니다. 권한은 나, 그룹, 다른 사람의 차례로 적습니다."
            : "A key file on each side. Permissions are written for me, the group and others.",
        ),
        rights(
          { ...after, command: "chmod 600 key", look: "linux", ssh: false },
          ko
            ? "나만 읽고 쓰게 바꿉니다. 리눅스 쪽은 파일에 그대로 적힙니다."
            : "Let only me read and write. On the Linux side the file takes it over as written.",
        ),
        rights(
          { ...after, command: "chmod 600 key", look: "windows", ssh: false },
          ko
            ? "/mnt/c 쪽은 그대로입니다. 보이는 값은 윈도우의 권한에서 셈해 낸 것입니다."
            : "Under /mnt/c nothing changes. What it shows is worked out from the Windows permissions.",
        ),
        rights(
          { ...after, command: "ssh -i key", look: "both", ssh: true },
          ko
            ? "ssh 는 다른 사람에게 열린 열쇠를 쓰지 않습니다. 열쇠는 리눅스 쪽에 둡니다."
            : "ssh refuses a key that is open to others. Keep keys on the Linux side.",
        ),
      ],
    },
  ];
}

export function describe(s: WslState): string {
  if (s.kind === "gate") {
    if (!s.tool || !s.path) return "Windows tree and Linux tree, nothing open";
    return `${s.tool} tool opens ${s.path} (${s.files} files on the ${sideOf(s.path)} side): ${trips(s)} trips through the gate`;
  }
  if (s.kind === "names") {
    const list = (files: File[]) => files.map((f) => `${f.name}=${f.text}`).join(", ");
    return `${s.writing ? `save ${s.writing.name}=${s.writing.text}; ` : ""}Windows side: ${list(s.windows)}; Linux side: ${list(s.linux)}`;
  }
  const say = (mode: number) =>
    `${triads(mode).join("")}${s.ssh ? (sshAccepts(mode) ? " accepted by ssh" : " refused by ssh") : ""}`;
  return `${s.command ? `${s.command}; ` : ""}Windows side ${say(s.windows)}; Linux side ${say(s.linux)}`;
}
