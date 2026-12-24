// ls -l 읽기와 9개 권한 비트 (레슨 ls-and-mode-bits).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { checkAccess, formatMode, type FsEntry, type ProcessCred } from "./model";

export interface LsModeState {
  mode: "ls-columns" | "root-symlink";
  step: number;
  // ls-columns fields
  cells: readonly {
    id: string;
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "violet" | "dark";
  }[];
  metaLabel: string;
  metaSub: string;
  // root-symlink fields
  actorLabel: string;
  actorSub: string;
  actorTone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark";
  targetLabel: string;
  targetSub: string;
  targetTone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark";
  resultLabel: string;
  resultSub: string;
  resultTone: "idle" | "active" | "done" | "focus" | "danger" | "violet" | "dark";
  blocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_RS = {
  actorLabel: "",
  actorSub: "",
  actorTone: "dark" as const,
  targetLabel: "",
  targetSub: "",
  targetTone: "dark" as const,
  resultLabel: "",
  resultSub: "",
  resultTone: "dark" as const,
  blocked: false,
};

const EMPTY_LS = {
  cells: [] as const,
  metaLabel: "",
  metaSub: "",
};

function buildLsColumns(ko: boolean): Frame<LsModeState>[] {
  const modeStr = formatMode(0o640, "file"); // "-rw-r-----"
  if (modeStr !== "-rw-r-----") throw new Error();

  return [
    {
      state: {
        mode: "ls-columns",
        step: 0,
        cells: [
          { id: "c0", label: "-", sub: ko ? "종류" : "type", tone: "focus" },
          { id: "c1", label: "rw-", sub: ko ? "소유자" : "owner", tone: "dark" },
          { id: "c2", label: "r--", sub: ko ? "그룹" : "group", tone: "dark" },
          { id: "c3", label: "---", sub: ko ? "그 밖" : "others", tone: "dark" },
        ],
        metaLabel: "1 sh dev 1024 report.txt",
        metaSub: ko ? "링크수 소유자 그룹 크기 이름" : "links owner group size name",
        ...EMPTY_RS,
        verdict: ko
          ? "1번째 글자: - 일반, d 디렉터리, l 링크"
          : "1st char: - file, d dir, l symlink",
        verdictTone: "focus",
      },
      caption: ko
        ? "ls -l 맨 앞 첫 글자는 파일 종류(-, d, l)를 나타낸다."
        : "The first character of ls -l tells the file type: - file, d directory, l symlink.",
    },
    {
      state: {
        mode: "ls-columns",
        step: 1,
        cells: [
          { id: "c0", label: "-", sub: ko ? "일반" : "file", tone: "dark" },
          { id: "c1", label: "rw-", sub: ko ? "소유자 u" : "owner u", tone: "active" },
          { id: "c2", label: "r--", sub: ko ? "그룹 g" : "group g", tone: "dark" },
          { id: "c3", label: "---", sub: ko ? "그 밖 o" : "others o", tone: "dark" },
        ],
        metaLabel: "owner = sh (rw-)",
        metaSub: ko ? "읽기(r), 쓰기(w) 가능, 실행(-) 꺼짐" : "read + write on, exec off",
        ...EMPTY_RS,
        verdict: ko ? "2~4번째 칸: 소유자(u) 권한 rw-" : "Chars 2-4: owner (u) perms rw-",
        verdictTone: "active",
      },
      caption: ko
        ? "2~4번째 세 글자는 소유자(user)의 읽기, 쓰기, 실행 권한이다."
        : "Characters 2 to 4 hold the owner's read, write, and execute permissions.",
    },
    {
      state: {
        mode: "ls-columns",
        step: 2,
        cells: [
          { id: "c0", label: "-", sub: ko ? "일반" : "file", tone: "dark" },
          { id: "c1", label: "rw-", sub: ko ? "소유자 u" : "owner u", tone: "dark" },
          { id: "c2", label: "r--", sub: ko ? "그룹 g" : "group g", tone: "violet" },
          { id: "c3", label: "---", sub: ko ? "그 밖 o" : "others o", tone: "dark" },
        ],
        metaLabel: "group = dev (r--)",
        metaSub: ko ? "그룹원은 읽기(r)만 가능" : "group members can only read",
        ...EMPTY_RS,
        verdict: ko ? "5~7번째 칸: 그룹(g) 권한 r--" : "Chars 5-7: group (g) perms r--",
        verdictTone: "violet",
      },
      caption: ko
        ? "5~7번째 세 글자는 파일 그룹(dev)에 속한 사용자의 권한이다."
        : "Characters 5 to 7 apply to users belonging to the file's group (dev).",
    },
    {
      state: {
        mode: "ls-columns",
        step: 3,
        cells: [
          { id: "c0", label: "-", sub: ko ? "일반" : "file", tone: "dark" },
          { id: "c1", label: "rw-", sub: ko ? "소유자 u" : "owner u", tone: "dark" },
          { id: "c2", label: "r--", sub: ko ? "그룹 g" : "group g", tone: "dark" },
          { id: "c3", label: "---", sub: ko ? "그 밖 o" : "others o", tone: "focus" },
        ],
        metaLabel: "others = --- (0)",
        metaSub: ko ? "나머지 사용자는 모두 거부" : "everyone else denied",
        ...EMPTY_RS,
        verdict: ko ? "8~10번째 칸: 그 밖(o) 권한 ---" : "Chars 8-10: others (o) perms ---",
        verdictTone: "focus",
      },
      caption: ko
        ? "8~10번째 세 글자는 소유자도 그룹원도 아닌 나머지(others) 권한이다."
        : "Characters 8 to 10 cover everyone who is neither the owner nor in the group.",
    },
    {
      state: {
        mode: "ls-columns",
        step: 4,
        cells: [
          { id: "c0", label: "-", sub: ko ? "일반" : "file", tone: "done" },
          { id: "c1", label: "rw-", sub: "6 (u)", tone: "done" },
          { id: "c2", label: "r--", sub: "4 (g)", tone: "done" },
          { id: "c3", label: "---", sub: "0 (o)", tone: "done" },
        ],
        metaLabel: "-rw-r----- (640)",
        metaSub: ko ? "1종류 + 9권한(rwx x 3묶음)" : "1 type + 9 perms (3 x rwx)",
        ...EMPTY_RS,
        verdict: ko ? "열 글자 = 종류 1 + u/g/o 9비트 (640)" : "10 chars = 1 type + 9 bits (640)",
        verdictTone: "done",
      },
      caption: ko
        ? "모든 묶음은 언제나 r, w, x 순서이며 꺼진 비트는 - 로 표시한다."
        : "Every class uses the fixed order r, w, x, showing - whenever a bit is off.",
    },
  ];
}

function buildRootSymlink(ko: boolean): Frame<LsModeState>[] {
  const root: ProcessCred = { uid: "root", gid: "root", groups: ["root"], privileged: true };
  const f000: FsEntry = { path: "secret", kind: "file", owner: "sh", group: "sh", mode: 0o000 };
  const f644: FsEntry = { path: "app", kind: "file", owner: "sh", group: "sh", mode: 0o644 };
  const f645: FsEntry = { path: "app", kind: "file", owner: "sh", group: "sh", mode: 0o645 };
  if (
    !checkAccess(root, f000, "r").ok ||
    checkAccess(root, f644, "x").ok ||
    !checkAccess(root, f645, "x").ok
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "root-symlink",
        step: 0,
        ...EMPTY_LS,
        actorLabel: "root (UID 0)",
        actorSub: "CAP_DAC_OVERRIDE",
        actorTone: "active",
        targetLabel: "secret (0000)",
        targetSub: formatMode(0o000, "file"),
        targetTone: "dark",
        resultLabel: ko ? "읽기/쓰기 통과" : "read/write OK",
        resultSub: ko ? "DAC 검사 건너뜀" : "bypasses DAC",
        resultTone: "done",
        blocked: false,
        verdict: ko ? "root: 0000 파일도 읽기/쓰기는 통과" : "root: reads/writes even a 0000 file",
        verdictTone: "done",
      },
      caption: ko
        ? "root(CAP_DAC_OVERRIDE) 는 읽기, 쓰기 권한 검사를 모두 건너뛴다."
        : "root (CAP_DAC_OVERRIDE) bypasses read and write permission checks even on 0000.",
    },
    {
      state: {
        mode: "root-symlink",
        step: 1,
        ...EMPTY_LS,
        actorLabel: "root (exec)",
        actorSub: "CAP_DAC_OVERRIDE",
        actorTone: "danger",
        targetLabel: "app (0644)",
        targetSub: formatMode(0o644, "file"),
        targetTone: "danger",
        resultLabel: "EACCES",
        resultSub: ko ? "x 비트가 0개!" : "zero x bits!",
        resultTone: "danger",
        blocked: true,
        verdict: ko
          ? "예외: x 비트가 하나도 없으면 root 도 실행 거부"
          : "Exception: no x bit -> even root denied",
        verdictTone: "danger",
      },
      caption: ko
        ? "단, 실행은 세 x 비트 중 하나도 켜져 있지 않으면 root 도 거부된다."
        : "Execution is the exception: if no execute bit is set anywhere, even root gets EACCES.",
    },
    {
      state: {
        mode: "root-symlink",
        step: 2,
        ...EMPTY_LS,
        actorLabel: "root (exec)",
        actorSub: "CAP_DAC_OVERRIDE",
        actorTone: "done",
        targetLabel: "app (0645)",
        targetSub: formatMode(0o645, "file"),
        targetTone: "focus",
        resultLabel: ko ? "실행 통과" : "exec allowed",
        resultSub: ko ? "x 비트 1개 이상 켜짐" : "at least one x bit on",
        resultTone: "done",
        blocked: false,
        verdict: ko
          ? "x 비트가 하나라도 켜지면 root 실행 허용"
          : "Any single x bit lets root execute",
        verdictTone: "done",
      },
      caption: ko
        ? "세 부류 중 어느 하나라도 x 비트가 켜지면(0645) root 는 실행할 수 있다."
        : "Once at least one execute bit is set (0645), root is allowed to execute the file.",
    },
    {
      state: {
        mode: "root-symlink",
        step: 3,
        ...EMPTY_LS,
        actorLabel: "chmod 644 link",
        actorSub: "link -> target",
        actorTone: "violet",
        targetLabel: "link (lrwxrwxrwx)",
        targetSub: ko ? "링크 권한 미사용" : "link mode unused",
        targetTone: "dark",
        resultLabel: "target: 600 -> 644",
        resultSub: ko ? "대상 파일만 바뀜" : "target updated",
        resultTone: "violet",
        blocked: false,
        verdict: ko
          ? "심볼릭 링크 권한은 안 쓰이고 chmod 는 대상 변경"
          : "Symlink mode unused; chmod edits target",
        verdictTone: "violet",
      },
      caption: ko
        ? "심볼릭 링크는 늘 lrwxrwxrwx 로 보이며 chmod 는 대상 파일의 권한을 바꾼다."
        : "Symlinks always show lrwxrwxrwx on Linux, and chmod changes the target file's mode.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<LsModeState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "ls -l 열 글자" : "ls -l 10 chars", frames: buildLsColumns(ko) },
    { label: ko ? "root 예외와 링크" : "root & symlinks", frames: buildRootSymlink(ko) },
  ];
}

export function describe(s: LsModeState): string {
  if (s.mode === "ls-columns") {
    return `ls-cols step=${s.step} meta=${s.metaLabel}`;
  }
  return `root-sym step=${s.step} target=${s.targetLabel} result=${s.resultLabel}`;
}
