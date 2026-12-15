// 리눅스 권한 애니메이션의 프레임 생성기 (OS-004, CASE-030, CASE-031).
// 1) 접근 검사: 커널이 /srv/team/report.txt 를 읽기로 열 때, 경로의 디렉터리마다 검색(x) 권한을, 마지막 파일에서 읽기(r)
//    권한을 본다. 칸마다 세 부류 중 하나만 고른다: 유효 사용자가 소유자면 소유자 묶음, 아니고 파일 그룹이 프로세스 그룹에
//    있으면 그룹 묶음, 둘 다 아니면 그 밖 묶음 (path_resolution(7) Permissions). 고른 묶음에 비트가 없으면 EACCES.
// 2) 숫자 모드와 umask: 754 를 4, 2, 1 비트로 풀고, 새 파일 모드 = 요청 & ~umask (open(2), umask(2)) 를 비트 칸으로 계산.
// 자바로 치면 (mode >> shift) & 7 로 묶음을 꺼내고 & 로 비트를 보는 정적 메서드 몇 개다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/* ---------- 공통: 모드 글자 ---------- */

export type Klass = "owner" | "group" | "other";
export const KLASS_SHIFT: Record<Klass, number> = { owner: 6, group: 3, other: 0 };

/** 3비트 묶음을 rwx 글자로 (없는 비트는 -) */
export function tripleString(bits: number): string {
  return `${bits & 4 ? "r" : "-"}${bits & 2 ? "w" : "-"}${bits & 1 ? "x" : "-"}`;
}

/** 9비트 모드를 rwxr-x--- 로 (특수 비트는 이 장면에서 다루지 않는다) */
export function modeString(mode: number): string {
  return [6, 3, 0].map((s) => tripleString((mode >> s) & 7)).join("");
}

export const octal = (mode: number, digits = 3) => mode.toString(8).padStart(digits, "0");

/* ---------- 1) 접근 검사 ---------- */

export type AccessScenario = "group" | "owner" | "dir";

export interface Proc {
  user: string;
  groups: readonly string[];
}

export interface Entry {
  /** 화면에 그릴 경로 (지금까지의 경로) */
  path: string;
  owner: string;
  group: string;
  mode: number;
  dir: boolean;
}

/** 예시 시스템. 레슨 본문의 세 경우와 같다 */
export const SYSTEMS: Record<AccessScenario, { proc: Proc; entries: readonly Entry[] }> = {
  group: {
    proc: { user: "sh", groups: ["sh", "dev"] },
    entries: [
      { path: "/", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv/team", owner: "root", group: "dev", mode: 0o750, dir: true },
      { path: "/srv/team/report.txt", owner: "alice", group: "dev", mode: 0o640, dir: false },
    ],
  },
  owner: {
    proc: { user: "sh", groups: ["sh", "dev"] },
    entries: [
      { path: "/", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv/team", owner: "root", group: "dev", mode: 0o750, dir: true },
      { path: "/srv/team/report.txt", owner: "sh", group: "dev", mode: 0o060, dir: false },
    ],
  },
  dir: {
    proc: { user: "kim", groups: ["kim"] },
    entries: [
      { path: "/", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv", owner: "root", group: "root", mode: 0o755, dir: true },
      { path: "/srv/team", owner: "root", group: "dev", mode: 0o754, dir: true },
      { path: "/srv/team/report.txt", owner: "alice", group: "dev", mode: 0o640, dir: false },
    ],
  },
};

export function pickClass(proc: Proc, e: Entry): Klass {
  if (proc.user === e.owner) return "owner";
  if (proc.groups.includes(e.group)) return "group";
  return "other";
}

export type RowStatus = "todo" | "current" | "pass" | "deny" | "skipped";
export type Need = "r" | "x";

export interface Decision {
  ownerMatch: boolean;
  /** 소유자면 그룹은 묻지 않는다 (null) */
  groupMatch: boolean | null;
  klass: Klass;
  triple: number;
  need: Need;
  ok: boolean;
}

export interface AccessState {
  scenario: AccessScenario;
  proc: Proc;
  entries: readonly Entry[];
  status: RowStatus[];
  /** 칸마다 고른 부류 (아직 안 봤으면 null) */
  klass: (Klass | null)[];
  current: number | null;
  decision: Decision | null;
  result: "pending" | "open" | "eacces";
}

const NEED_BIT: Record<Need, number> = { r: 4, x: 1 };

const ACCESS_TEXT = {
  ko: {
    klass: { owner: "소유자", group: "그룹", other: "그 밖" } as Record<Klass, string>,
    start: (p: Proc) =>
      `프로세스(사용자 ${p.user}, 그룹 ${p.groups.join(", ")})가 /srv/team/report.txt 를 읽기로 연다. 커널은 / 부터 경로를 한 칸씩 따라가며 디렉터리마다 검색(x) 권한을, 마지막 파일에서 읽기(r) 권한을 본다`,
    step: (e: Entry, d: Decision, k: string, next: string) => {
      const who = d.ownerMatch
        ? `사용자 ${e.owner} 가 소유자라 소유자 묶음만 본다`
        : d.groupMatch
          ? `소유자(${e.owner})가 아니고 파일 그룹 ${e.group} 이 프로세스 그룹에 있어 그룹 묶음을 본다`
          : `소유자(${e.owner})도 아니고 그룹 ${e.group} 에도 없어 그 밖 묶음을 본다`;
      const bit = d.ok
        ? `${k} 묶음 ${tripleString(d.triple)} 에 ${d.need} 가 있어 통과${next}`
        : `${k} 묶음 ${tripleString(d.triple)} 에 ${d.need} 가 없다. 거부`;
      return `${e.path} (${e.dir ? "디렉터리" : "파일"} ${e.owner}:${e.group} ${octal(e.mode)}): ${who}. ${bit}`;
    },
    nextDir: (name: string) => `. 다음 이름 ${name} 을 찾는다`,
    nextFile: ". 파일을 연다",
    open: "열기 성공: 커널이 파일 서술자를 돌려준다. 자바라면 new FileInputStream(...) 이 예외 없이 끝난다",
    eaccesFile:
      "EACCES (Permission denied). 소유자 묶음이 거부하면 그룹 묶음에 rw- 가 있어도 보지 않는다. 자바에서는 AccessDeniedException(NIO) 또는 FileNotFoundException(java.io)",
    eaccesDir: (path: string) =>
      `EACCES (Permission denied). ${path} 를 지나갈 수 없어 파일의 권한은 보지도 않는다. 디렉터리의 r 은 이름 목록만 허락하고, 안으로 들어가려면 x 가 있어야 한다`,
  },
  en: {
    klass: { owner: "owner", group: "group", other: "others" } as Record<Klass, string>,
    start: (p: Proc) =>
      `A process (user ${p.user}, groups ${p.groups.join(", ")}) opens /srv/team/report.txt for reading. Starting at /, the kernel walks the path one name at a time, checking search (x) on each directory and read (r) on the final file`,
    step: (e: Entry, d: Decision, k: string, next: string) => {
      const who = d.ownerMatch
        ? `user ${e.owner} is the owner, so only the owner class counts`
        : d.groupMatch
          ? `not the owner (${e.owner}), and the file group ${e.group} is one of the process groups, so the group class counts`
          : `neither the owner (${e.owner}) nor in group ${e.group}, so the others class counts`;
      const bit = d.ok
        ? `The ${k} class ${tripleString(d.triple)} has ${d.need}: pass${next}`
        : `The ${k} class ${tripleString(d.triple)} has no ${d.need}: refused`;
      return `${e.path} (${e.dir ? "directory" : "file"} ${e.owner}:${e.group} ${octal(e.mode)}): ${who}. ${bit}`;
    },
    nextDir: (name: string) => `. Next, look up ${name}`,
    nextFile: ". The file is opened",
    open: "Open succeeds: the kernel returns a file descriptor. In Java, new FileInputStream(...) returns without an exception",
    eaccesFile:
      "EACCES (Permission denied). Once the owner class refuses, the group class is not consulted even though it has rw-. In Java: AccessDeniedException (NIO) or FileNotFoundException (java.io)",
    eaccesDir: (path: string) =>
      `EACCES (Permission denied). ${path} cannot be passed, so the file's own bits are never examined. r on a directory only allows listing names; going inside needs x`,
  },
} as const;

export function accessFrames(scenario: AccessScenario, locale: Locale): Frame<AccessState>[] {
  const t = ACCESS_TEXT[locale];
  const { proc, entries } = SYSTEMS[scenario];
  const status: RowStatus[] = entries.map(() => "todo");
  const klass: (Klass | null)[] = entries.map(() => null);
  const frames: Frame<AccessState>[] = [];
  const push = (
    current: number | null,
    decision: Decision | null,
    result: AccessState["result"],
    caption: string,
  ) =>
    frames.push({
      state: {
        scenario,
        proc,
        entries,
        status: [...status],
        klass: [...klass],
        current,
        decision,
        result,
      },
      caption,
    });

  push(null, null, "pending", t.start(proc));
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const k = pickClass(proc, e);
    const need: Need = e.dir ? "x" : "r";
    const triple = (e.mode >> KLASS_SHIFT[k]) & 7;
    const ok = (triple & NEED_BIT[need]) !== 0;
    const decision: Decision = {
      ownerMatch: k === "owner",
      groupMatch: k === "owner" ? null : k === "group",
      klass: k,
      triple,
      need,
      ok,
    };
    status[i] = ok ? "pass" : "deny";
    klass[i] = k;
    const nextName = i + 1 < entries.length ? entries[i + 1].path.split("/").pop()! : "";
    const next = !ok ? "" : e.dir ? t.nextDir(nextName) : t.nextFile;
    push(i, decision, "pending", t.step(e, decision, t.klass[k], next));
    if (!ok) {
      for (let j = i + 1; j < entries.length; j++) status[j] = "skipped";
      push(i, decision, "eacces", e.dir ? t.eaccesDir(e.path) : t.eaccesFile);
      return frames;
    }
  }
  push(null, null, "open", t.open);
  return frames;
}

/* ---------- 2) 숫자 모드와 umask ---------- */

export type ModeScenario = "754" | "022" | "027" | "033";

export type BitRowKind =
  "digits" | "binary" | "request" | "umask" | "notUmask" | "result" | "minus";
export interface BitRow {
  kind: BitRowKind;
  /** 9비트 값 (빼기 줄은 틀린 결과 값) */
  bits: number;
  /** 이 줄이 이번 단계에 새로 나왔다 */
  fresh: boolean;
}

export interface ModeState {
  scenario: ModeScenario;
  /** 지금 보는 계산: 754 풀기, 파일(0666), 디렉터리(0777) */
  target: "decode" | "file" | "dir";
  rows: BitRow[];
  /** 끝 줄을 rwx 글자로 보여 줄 때 */
  showLetters: boolean;
}

export const FILE_REQUEST = 0o666;
export const DIR_REQUEST = 0o777;

/** 새 파일 모드: 요청 & ~umask (open(2)) */
export const applyUmask = (request: number, umask: number) => request & ~umask & 0o777;
/** 흔한 오해: 8진수 빼기 (umask 비트가 요청에 없으면 틀린 값) */
export const subtract = (request: number, umask: number) => request - umask;

const MODE_TEXT = {
  ko: {
    digits: "숫자 모드 754: 세 자리가 차례로 소유자, 그룹, 그 밖이다(앞에 0 이 생략된 0754)",
    bits: "자리마다 4(r), 2(w), 1(x)의 합으로 푼다: 7 = 4+2+1 -> 111, 5 = 4+1 -> 101, 4 = 4 -> 100",
    letters:
      "켜진 비트는 글자, 꺼진 비트는 - 로: 111 101 100 -> rwx r-x r--. ls -l 에는 rwxr-xr-- 로 보인다",
    umask: (u: number) =>
      `umask ${octal(u)}: 새로 만드는 파일과 디렉터리에서 끌 비트다. 프로세스마다 하나씩 있고 fork 한 자식이 물려받는다`,
    notUmask: (u: number) =>
      `~umask: ${octal(u)} 의 비트를 뒤집는다(9비트 안에서 ${octal(~u & 0o777)}). 이 값과 & 하면 1 인 자리만 살아남는다`,
    file: (u: number, r: number) =>
      `파일: 프로그램이 흔히 0666(rw-rw-rw-)을 요청한다. 0666 & ~${octal(u)} = ${octal(r)} (${modeString(r)}). 요청에 없던 비트는 끌 것도 없다`,
    dir: (u: number, r: number) =>
      `디렉터리: mkdir 은 0777 을 요청한다. 0777 & ~${octal(u)} = ${octal(r)} (${modeString(r)})`,
    minus: (u: number, wrong: number, right: number) =>
      `빼기로 계산하면 0666 - ${octal(u, 3)} = ${octal(wrong)} (${modeString(wrong)}): 틀리다. umask 의 x 비트는 0666 에 처음부터 없어서, 빼면 다른 자리에서 빌려 와 엉뚱한 비트가 켜진다. 비트로 끄면 ${octal(right)}`,
    same: (u: number) =>
      `이 umask 에서는 빼기로 해도 우연히 같다(0666 - ${octal(u)}). 끌 비트가 모두 요청에 켜져 있기 때문이다`,
  },
  en: {
    digits:
      "Numeric mode 754: the three digits are owner, group and others (0754 with the leading 0 omitted)",
    bits: "Each digit is a sum of 4 (r), 2 (w) and 1 (x): 7 = 4+2+1 -> 111, 5 = 4+1 -> 101, 4 = 4 -> 100",
    letters:
      "A set bit becomes its letter, a clear bit becomes -: 111 101 100 -> rwx r-x r--. ls -l shows rwxr-xr--",
    umask: (u: number) =>
      `umask ${octal(u)}: the bits to turn off in newly created files and directories. Each process has one, and a forked child inherits it`,
    notUmask: (u: number) =>
      `~umask: flip the bits of ${octal(u)} (${octal(~u & 0o777)} within 9 bits). ANDed with it, only positions holding 1 survive`,
    file: (u: number, r: number) =>
      `File: programs usually request 0666 (rw-rw-rw-). 0666 & ~${octal(u)} = ${octal(r)} (${modeString(r)}). A bit the request never had has nothing to turn off`,
    dir: (u: number, r: number) =>
      `Directory: mkdir requests 0777. 0777 & ~${octal(u)} = ${octal(r)} (${modeString(r)})`,
    minus: (u: number, wrong: number, right: number) =>
      `Subtracting gives 0666 - ${octal(u, 3)} = ${octal(wrong)} (${modeString(wrong)}): wrong. The umask's x bits were never in 0666, so subtraction borrows from other positions and turns on the wrong bits. Turning bits off gives ${octal(right)}`,
    same: (u: number) =>
      `With this umask, subtraction happens to agree (0666 - ${octal(u)}), because every bit to turn off is set in the request`,
  },
} as const;

export function modeFrames(scenario: ModeScenario, locale: Locale): Frame<ModeState>[] {
  const t = MODE_TEXT[locale];
  const frames: Frame<ModeState>[] = [];
  const push = (
    target: ModeState["target"],
    rows: BitRow[],
    showLetters: boolean,
    caption: string,
  ) => frames.push({ state: { scenario, target, rows, showLetters }, caption });
  const old = (rows: BitRow[]) => rows.map((r) => ({ ...r, fresh: false }));

  if (scenario === "754") {
    const mode = 0o754;
    const digits: BitRow = { kind: "digits", bits: mode, fresh: true };
    push("decode", [digits], false, t.digits);
    push(
      "decode",
      [
        { ...digits, fresh: false },
        { kind: "binary", bits: mode, fresh: true },
      ],
      false,
      t.bits,
    );
    push(
      "decode",
      [
        { ...digits, fresh: false },
        { kind: "binary", bits: mode, fresh: false },
      ],
      true,
      t.letters,
    );
    return frames;
  }
  // 줄 순서: umask, ~umask, 요청, 결과. 위에서 아래로 "요청 & ~umask = 결과" 가 이웃한 두 줄로 읽힌다
  const umask = parseInt(scenario, 8);
  const base: BitRow[] = [{ kind: "umask", bits: umask, fresh: true }];
  push("file", base, false, t.umask(umask));
  const withNot: BitRow[] = [...old(base), { kind: "notUmask", bits: ~umask & 0o777, fresh: true }];
  push("file", withNot, false, t.notUmask(umask));
  const fileResult = applyUmask(FILE_REQUEST, umask);
  const fileRows: BitRow[] = [
    ...old(withNot),
    { kind: "request", bits: FILE_REQUEST, fresh: true },
    { kind: "result", bits: fileResult, fresh: true },
  ];
  push("file", fileRows, true, t.file(umask, fileResult));
  const dirResult = applyUmask(DIR_REQUEST, umask);
  push(
    "dir",
    [
      ...old(withNot),
      { kind: "request", bits: DIR_REQUEST, fresh: true },
      { kind: "result", bits: dirResult, fresh: true },
    ],
    true,
    t.dir(umask, dirResult),
  );
  const wrong = subtract(FILE_REQUEST, umask);
  push(
    "file",
    [...old(fileRows), { kind: "minus", bits: wrong, fresh: true }],
    true,
    wrong === fileResult ? t.same(umask) : t.minus(umask, wrong, fileResult),
  );
  return frames;
}
