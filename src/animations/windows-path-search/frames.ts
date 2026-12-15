// 윈도우 실행 파일 찾기 애니메이션의 프레임 생성기 (OS-005, CASE-037).
// 같은 폴더(레슨의 실험 폴더 C:\lab\cur, p1, p2, p3)에서 이름 tool 하나가 셸마다 다른 파일로 풀린다.
//   명령 프롬프트: 현재 디렉터리, 그다음 PATH. 폴더마다 PATHEXT 확장자를 차례로 (NeedCurrentDirectoryForExePath, path 문서, 관찰)
//   PowerShell: 별칭, 함수, cmdlet 먼저, 현재 디렉터리는 찾지 않고 PATH 만 (about_Command_Precedence, 관찰)
//   CreateProcess: 부모 폴더, 현재 디렉터리, System32, System, Windows, PATH. 확장자는 .exe 하나 (CreateProcessA, 관찰)
// 자바로 치면 "찾을 곳 목록 x 붙일 확장자 목록" 이중 for 문을 돌며 첫 번째로 있는 파일에서 return 하는 메서드다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type SearchScenario = "cmd" | "cmdEmpty" | "ps" | "create";

export const PATHEXT = [".COM", ".EXE", ".BAT", ".CMD"] as const;
export const PATH_DIRS = ["C:\\lab\\p1", "C:\\lab\\p2", "C:\\lab\\p3"] as const;
export const PARENT_EXE = "C:\\Jdk17\\bin\\java.exe";

/** 폴더마다 있는 tool.* 파일 (예시 시스템. 레슨의 실험 폴더와 같다) */
export const FILES: Record<string, readonly string[]> = {
  "C:\\lab\\cur": ["tool.bat"],
  "C:\\lab\\empty": [],
  "C:\\lab\\p1": [],
  "C:\\lab\\p2": ["tool.bat", "tool.cmd"],
  "C:\\lab\\p3": ["tool.com", "tool.exe"],
  "C:\\Jdk17\\bin": [],
  "C:\\Windows\\System32": [],
  "C:\\Windows\\System": [],
  "C:\\Windows": [],
};

export type Role = "names" | "cur" | "path" | "parent" | "sys32" | "sys16" | "win";

export interface Place {
  role: Role;
  /** PATH 의 몇 번째 폴더인지 (role 이 path 일 때) */
  pathIndex?: number;
  /** 폴더 (names 는 빈 문자열) */
  dir: string;
  /** 붙여 볼 확장자 */
  exts: readonly string[];
  /** PowerShell 의 현재 디렉터리처럼 아예 찾지 않는 곳 */
  skip?: boolean;
}

export type PlaceStatus = "todo" | "miss" | "hit" | "skip";

export interface SearchState {
  scenario: SearchScenario;
  places: readonly Place[];
  status: PlaceStatus[];
  /** 곳마다 몇 번째 확장자까지 붙여 봤는지 (hit 이면 찾은 확장자까지) */
  tried: number[];
  current: number | null;
  /** 끝: 실행할 파일 */
  result: string | null;
}

const path = (i: number): Place => ({
  role: "path",
  pathIndex: i + 1,
  dir: PATH_DIRS[i],
  exts: PATHEXT,
});

export const PLACES: Record<SearchScenario, readonly Place[]> = {
  cmd: [{ role: "cur", dir: "C:\\lab\\cur", exts: PATHEXT }, path(0), path(1), path(2)],
  cmdEmpty: [{ role: "cur", dir: "C:\\lab\\empty", exts: PATHEXT }, path(0), path(1), path(2)],
  ps: [
    { role: "names", dir: "", exts: [] },
    { role: "cur", dir: "C:\\lab\\cur", exts: PATHEXT, skip: true },
    path(0),
    path(1),
    path(2),
  ],
  create: [
    { role: "parent", dir: "C:\\Jdk17\\bin", exts: [".exe"] },
    { role: "cur", dir: "C:\\lab\\cur", exts: [".exe"] },
    { role: "sys32", dir: "C:\\Windows\\System32", exts: [".exe"] },
    { role: "sys16", dir: "C:\\Windows\\System", exts: [".exe"] },
    { role: "win", dir: "C:\\Windows", exts: [".exe"] },
    ...[0, 1, 2].map((i) => ({ ...path(i), exts: [".exe"] })),
  ],
};

/** 명령 줄 (장면 맨 위) */
export const COMMAND: Record<SearchScenario, string> = {
  cmd: "C:\\lab\\cur>tool",
  cmdEmpty: "C:\\lab\\empty>tool",
  ps: "PS C:\\lab\\cur> tool",
  create: 'new ProcessBuilder("tool").start()',
};

/** 파일 이름 비교는 대소문자를 가리지 않는다 (윈도우) */
const has = (dir: string, file: string) =>
  (FILES[dir] ?? []).some((f) => f.toLowerCase() === file.toLowerCase());

const join = (dir: string, file: string) => `${dir}\\${file}`;

const TEXT = {
  ko: {
    start: {
      cmd: "명령 프롬프트에서 tool 을 친다. cmd.exe 는 CreateProcess 를 부르기 전에 스스로 찾는다. 찾는 곳은 현재 디렉터리, 그다음 PATH 의 폴더들(.;%PATH%)이고, 폴더마다 PATHEXT 의 확장자를 차례로 붙여 본다",
      cmdEmpty:
        "현재 디렉터리를 빈 폴더 C:\\lab\\empty 로 바꾸고 다시 tool 을 친다. 찾는 순서는 같다: 현재 디렉터리, 그다음 PATH",
      ps: "PowerShell 에서 tool 을 친다. 이름이 같은 별칭, 함수, cmdlet 이 있는지 먼저 보고, 외부 실행 파일은 PATH 의 폴더에서만 찾는다",
      create: `자바 프로그램(${PARENT_EXE}, 현재 디렉터리 C:\\lab\\cur)이 new ProcessBuilder("tool").start() 를 부른다. 이름에 확장자가 없으니 .exe 하나만 붙이고, 문서의 여섯 곳을 차례로 본다`,
    },
    names: "별칭, 함수, cmdlet 가운데 tool 이라는 이름은 없다. 외부 실행 파일을 찾으러 간다",
    skip: (dir: string) =>
      `현재 디렉터리 ${dir} 는 찾지 않는다(보안 기능). 여기 있는 tool.bat 을 돌리려면 .\\tool 로 쳐야 한다`,
    miss: (where: string, names: string, ignored: string) =>
      `${where}: ${names} 모두 없다${ignored ? `. ${ignored} 파일이 있지만 붙여 본 이름이 아니라 건너뛴다` : ""}. 다음 곳으로`,
    hit: (where: string, misses: string, file: string) =>
      `${where}: ${misses ? `${misses} 는 없고 ` : ""}${file} 파일이 있다. 여기서 멈춘다`,
    result: {
      cmd: (file: string) =>
        `실행: ${file}. PATH 에 같은 이름이 더 있어도 보지 않는다. 현재 디렉터리가 PATH 보다 먼저다`,
      cmdEmpty: (file: string) =>
        `실행: ${file}. PATHEXT 에서는 .COM 이 .BAT 보다 앞이지만 폴더를 먼저 고르므로 p3 의 tool.com 까지 가지 않는다`,
      ps: (file: string) =>
        `실행: ${file}. 같은 폴더에서 명령 프롬프트는 cur 의 tool.bat 을 실행했다`,
      create: (file: string) =>
        `실행: ${file}. 같은 폴더들인데 명령 프롬프트는 cur 의 tool.bat, PowerShell 은 p2 의 tool.bat, CreateProcess 는 p3 의 tool.exe 를 고른다`,
    },
    role: {
      names: "명령 이름",
      cur: "현재 디렉터리",
      path: (i: number) => `PATH ${i}`,
      parent: "부모 폴더",
      sys32: "시스템 폴더",
      sys16: "16비트 시스템",
      win: "윈도우 폴더",
    },
  },
  en: {
    start: {
      cmd: "Type tool at the Command Prompt. cmd.exe searches on its own before calling CreateProcess: the current directory, then the PATH folders (.;%PATH%), trying the PATHEXT extensions in order in each folder",
      cmdEmpty:
        "Switch the current directory to the empty folder C:\\lab\\empty and type tool again. Same order: the current directory, then PATH",
      ps: "Type tool in PowerShell. It first checks for an alias, function or cmdlet with that name, and looks for external programs only in the PATH folders",
      create: `A Java program (${PARENT_EXE}, current directory C:\\lab\\cur) calls new ProcessBuilder("tool").start(). The name has no extension, so only .exe is appended, and the six places from the documentation are tried in order`,
    },
    names: "No alias, function or cmdlet is named tool. On to external programs",
    skip: (dir: string) =>
      `The current directory ${dir} is not searched (a security feature). To run the tool.bat here, type .\\tool`,
    miss: (where: string, names: string, ignored: string) =>
      `${where}: none of ${names}${ignored ? `. ${ignored} is here but is not a name being tried, so it is skipped` : ""}. Next place`,
    hit: (where: string, misses: string, file: string) =>
      `${where}: ${misses ? `no ${misses}, but ` : ""}${file} is here. The search stops`,
    result: {
      cmd: (file: string) =>
        `Run: ${file}. Same-named files further along PATH are never looked at. The current directory comes before PATH`,
      cmdEmpty: (file: string) =>
        `Run: ${file}. .COM comes before .BAT in PATHEXT, but the folder is chosen first, so the search never reaches tool.com in p3`,
      ps: (file: string) =>
        `Run: ${file}. With the same folders, the Command Prompt ran tool.bat in cur`,
      create: (file: string) =>
        `Run: ${file}. Same folders, three answers: the Command Prompt picks tool.bat in cur, PowerShell picks tool.bat in p2, CreateProcess picks tool.exe in p3`,
    },
    role: {
      names: "command names",
      cur: "current dir",
      path: (i: number) => `PATH ${i}`,
      parent: "parent folder",
      sys32: "system folder",
      sys16: "16-bit system",
      win: "Windows folder",
    },
  },
} as const;

export function roleLabel(p: Place, locale: Locale): string {
  const r = TEXT[locale].role;
  return p.role === "path" ? r.path(p.pathIndex!) : r[p.role];
}

export function pathSearchFrames(scenario: SearchScenario, locale: Locale): Frame<SearchState>[] {
  const t = TEXT[locale];
  const places = PLACES[scenario];
  const status: PlaceStatus[] = places.map(() => "todo");
  const tried: number[] = places.map(() => 0);
  const frames: Frame<SearchState>[] = [];
  const push = (current: number | null, result: string | null, caption: string) =>
    frames.push({
      state: { scenario, places, status: [...status], tried: [...tried], current, result },
      caption,
    });

  push(null, null, t.start[scenario]);
  for (let i = 0; i < places.length; i++) {
    const p = places[i];
    const where = p.role === "names" ? roleLabel(p, locale) : `${roleLabel(p, locale)} ${p.dir}`;
    if (p.role === "names") {
      status[i] = "miss";
      push(i, null, t.names);
      continue;
    }
    if (p.skip) {
      status[i] = "skip";
      push(i, null, t.skip(p.dir));
      continue;
    }
    const names = p.exts.map((e) => `tool${e}`);
    const hitAt = names.findIndex((n) => has(p.dir, n));
    if (hitAt < 0) {
      status[i] = "miss";
      tried[i] = names.length;
      const ignored = (FILES[p.dir] ?? []).join(", ");
      push(i, null, t.miss(where, names.join(", "), ignored));
      continue;
    }
    status[i] = "hit";
    tried[i] = hitAt + 1;
    const file = (FILES[p.dir] ?? []).find((f) => f.toLowerCase() === names[hitAt].toLowerCase())!;
    push(i, null, t.hit(where, names.slice(0, hitAt).join(", "), file));
    const run = join(p.dir, file);
    for (let j = i + 1; j < places.length; j++) status[j] = "todo";
    push(null, run, t.result[scenario](run));
    return frames;
  }
  throw new Error(`no match in ${scenario}`);
}
