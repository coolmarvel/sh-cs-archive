// 한 부류만 본다: 커널의 권한 검사 순서 (레슨 permission-check-order).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { checkAccess, walkPath, type FsEntry, type ProcessCred } from "../ls-and-mode-bits/model";

export interface PermOrderState {
  mode: "no-fallthrough" | "path-walk";
  step: number;
  // no-fallthrough fields
  procLabel: string;
  procSub: string;
  ownerBox: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  groupBox: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  otherBox: {
    label: string;
    sub: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  };
  ownerDenied: boolean;
  // path-walk fields
  whoLabel: string;
  hops: readonly {
    id: string;
    path: string;
    info: string;
    tone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  }[];
  blockedHopIdx: number | null;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

const EMPTY_WALK = {
  whoLabel: "",
  hops: [] as const,
  blockedHopIdx: null,
};

const EMPTY_NF = {
  procLabel: "",
  procSub: "",
  ownerBox: { label: "", sub: "", tone: "dark" as const },
  groupBox: { label: "", sub: "", tone: "dark" as const },
  otherBox: { label: "", sub: "", tone: "dark" as const },
  ownerDenied: false,
};

function buildNoFallthrough(ko: boolean): Frame<PermOrderState>[] {
  const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh", "dev"] };
  const own060: FsEntry = { path: "own", kind: "file", owner: "sh", group: "dev", mode: 0o060 };
  const res = checkAccess(sh, own060, "r");
  if (res.ok || res.chosenClass !== "owner" || res.errno !== "EACCES") throw new Error();

  return [
    {
      state: {
        mode: "no-fallthrough",
        step: 0,
        procLabel: "sh (groups: sh, dev)",
        procSub: ko ? "읽기 요청: own (sh:dev 0060)" : "read own (sh:dev 0060)",
        ownerBox: { label: "u: ---", sub: "owner = sh", tone: "dark" },
        groupBox: { label: "g: rw-", sub: "group = dev", tone: "dark" },
        otherBox: { label: "o: ---", sub: ko ? "그 밖" : "others", tone: "dark" },
        ownerDenied: false,
        ...EMPTY_WALK,
        verdict: ko ? "0060 파일: 소유자 ---, 그룹 rw-" : "Mode 0060: owner ---, group rw-",
        verdictTone: "active",
      },
      caption: ko
        ? "소유자 sh 가 dev 그룹에도 속해 있을 때 0060 파일을 읽으려 한다."
        : "Owner sh is also in group dev and tries to read a 0060 file (--- rw- ---).",
    },
    {
      state: {
        mode: "no-fallthrough",
        step: 1,
        procLabel: "sh (fsuid == sh)",
        procSub: ko ? "1단계: 소유자 일치!" : "Step 1: owner matches!",
        ownerBox: { label: "u: ---", sub: ko ? "이 묶음 선택" : "chosen class", tone: "focus" },
        groupBox: { label: "g: rw-", sub: ko ? "묻지 않음" : "not asked", tone: "ghost" },
        otherBox: { label: "o: ---", sub: ko ? "묻지 않음" : "not asked", tone: "ghost" },
        ownerDenied: false,
        ...EMPTY_WALK,
        verdict: ko
          ? "fsuid == sh -> 소유자 묶음 하나만 선택"
          : "fsuid == sh -> locks onto owner class",
        verdictTone: "focus",
      },
      caption: ko
        ? "프로세스 fsuid 가 파일 소유자와 같으므로 커널은 소유자 묶음만 고른다."
        : "Because fsuid matches the file owner, the kernel selects the owner class only.",
    },
    {
      state: {
        mode: "no-fallthrough",
        step: 2,
        procLabel: "check r in u: ---",
        procSub: ko ? "그룹 rw- 로 안 내려감" : "never falls through",
        ownerBox: { label: "u: ---", sub: ko ? "r 없음!" : "no r bit!", tone: "danger" },
        groupBox: { label: "g: rw-", sub: ko ? "무시됨" : "skipped", tone: "ghost" },
        otherBox: { label: "o: ---", sub: ko ? "무시됨" : "skipped", tone: "ghost" },
        ownerDenied: true,
        ...EMPTY_WALK,
        verdict: ko
          ? "소유자 --- 에 r 없음 -> 그룹 안 보고 거부"
          : "No r in owner --- -> denied immediately",
        verdictTone: "danger",
      },
      caption: ko
        ? "소유자 묶음 --- 에 r 이 없어도 그룹 묶음 rw- 로 내려가지 않는다."
        : "Even though group has rw-, the check never falls through once owner is chosen.",
    },
    {
      state: {
        mode: "no-fallthrough",
        step: 3,
        procLabel: "result: EACCES",
        procSub: "Permission denied",
        ownerBox: { label: "u: ---", sub: "EACCES", tone: "danger" },
        groupBox: {
          label: "g: rw-",
          sub: ko ? "열려 있어도 불가" : "not used",
          tone: "dark",
        },
        otherBox: { label: "o: ---", sub: "-", tone: "ghost" },
        ownerDenied: true,
        ...EMPTY_WALK,
        verdict: ko
          ? "한 부류 규칙: 소유자 막히면 끝 (EACCES)"
          : "One-class rule: owner fails -> EACCES",
        verdictTone: "danger",
      },
      caption: ko
        ? "커널은 세 부류 중 처음 맞은 한 묶음만으로 최종 허가 여부를 확정한다."
        : "The first matching class is final, returning EACCES (Permission denied).",
    },
  ];
}

function buildPathWalk(ko: boolean): Frame<PermOrderState>[] {
  const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh", "dev"] };
  const kim: ProcessCred = { uid: "kim", gid: "kim", groups: ["kim"] };
  const okEntries: FsEntry[] = [
    { path: "/", kind: "dir", owner: "root", group: "root", mode: 0o755 },
    { path: "/srv", kind: "dir", owner: "root", group: "root", mode: 0o755 },
    { path: "/srv/team", kind: "dir", owner: "root", group: "dev", mode: 0o750 },
    { path: "report.txt", kind: "file", owner: "alice", group: "dev", mode: 0o640 },
  ];
  const blockedEntries: FsEntry[] = [
    okEntries[0],
    okEntries[1],
    { ...okEntries[2], mode: 0o754 },
    okEntries[3],
  ];
  const wOk = walkPath(sh, okEntries, "r");
  const wBlk = walkPath(kim, blockedEntries, "r");
  if (!wOk.ok || wBlk.ok || wBlk.steps[3].decision !== null) throw new Error();

  return [
    {
      state: {
        mode: "path-walk",
        step: 0,
        ...EMPTY_NF,
        whoLabel: ko
          ? "sh (sh, dev): /srv/team/report.txt 열기"
          : "sh (groups sh, dev): open report.txt",
        hops: [
          { id: "h0", path: "/ (755)", info: "o:x OK", tone: "done" },
          { id: "h1", path: "/srv (755)", info: "o:x OK", tone: "done" },
          { id: "h2", path: "/srv/team", info: "root:dev 750", tone: "dark" },
          { id: "h3", path: "report.txt", info: "alice:dev 640", tone: "dark" },
        ],
        blockedHopIdx: null,
        verdict: ko ? "/ 와 /srv: 그 밖(o) 묶음의 x 로 통과" : "/ and /srv: pass via others x bit",
        verdictTone: "active",
      },
      caption: ko
        ? "sh 는 / 와 /srv 에서 소유자도 그룹도 아니므로 그 밖 묶음의 x 로 지나간다."
        : "On / and /srv, sh uses the others class (x bit) to pass through.",
    },
    {
      state: {
        mode: "path-walk",
        step: 1,
        ...EMPTY_NF,
        whoLabel: ko
          ? "sh (보조 그룹 dev): /srv/team 검사"
          : "sh (supp group dev): check /srv/team",
        hops: [
          { id: "h0", path: "/ (755)", info: "o:x OK", tone: "done" },
          { id: "h1", path: "/srv (755)", info: "o:x OK", tone: "done" },
          { id: "h2", path: "/srv/team", info: "g(dev):x OK", tone: "focus" },
          { id: "h3", path: "report.txt", info: "alice:dev 640", tone: "dark" },
        ],
        blockedHopIdx: null,
        verdict: ko
          ? "/srv/team (750): 보조 그룹 dev 의 x 로 통과"
          : "/srv/team (750): passes via group dev x",
        verdictTone: "focus",
      },
      caption: ko
        ? "/srv/team 은 그룹이 dev 라서 sh 의 보조 그룹과 일치해 그룹 묶음 x 로 통과한다."
        : "sh's supplementary group dev matches /srv/team (750), passing on group x.",
    },
    {
      state: {
        mode: "path-walk",
        step: 2,
        ...EMPTY_NF,
        whoLabel: ko
          ? "sh (그룹 dev): report.txt (640) 읽기"
          : "sh (group dev): read report.txt (640)",
        hops: [
          { id: "h0", path: "/ (755)", info: "o:x OK", tone: "done" },
          { id: "h1", path: "/srv (755)", info: "o:x OK", tone: "done" },
          { id: "h2", path: "/srv/team", info: "g:x OK", tone: "done" },
          { id: "h3", path: "report.txt", info: "g:r OK (open)", tone: "done" },
        ],
        blockedHopIdx: null,
        verdict: ko
          ? "report.txt (640): 그룹 묶음 r 로 열림!"
          : "report.txt (640): opens via group r!",
        verdictTone: "done",
      },
      caption: ko
        ? "마지막 report.txt(alice:dev 640) 도 그룹 묶음의 r 이 켜져 있어 정상 열림."
        : "At report.txt (alice:dev 640), the group class has r set, so open succeeds.",
    },
    {
      state: {
        mode: "path-walk",
        step: 3,
        ...EMPTY_NF,
        whoLabel: ko
          ? "kim (dev 아님): /srv/team 이 754 일 때"
          : "kim (not in dev): /srv/team is 754",
        hops: [
          { id: "h0", path: "/ (755)", info: "o:x OK", tone: "done" },
          { id: "h1", path: "/srv (755)", info: "o:x OK", tone: "done" },
          { id: "h2", path: "/srv/team", info: "754 o:r-- no x", tone: "danger" },
          { id: "h3", path: "report.txt", info: ko ? "검사 안 함" : "not checked", tone: "ghost" },
        ],
        blockedHopIdx: 2,
        verdict: ko ? "kim: /srv/team 에 x 없어 길목 EACCES!" : "kim: no x on /srv/team -> EACCES!",
        verdictTone: "danger",
      },
      caption: ko
        ? "dev 에 없는 kim 은 /srv/team(754) 그 밖 r-- 에 x 가 없어 길목에서 막힌다."
        : "kim hits /srv/team (754) under others r-- (no x) and is blocked immediately.",
    },
    {
      state: {
        mode: "path-walk",
        step: 4,
        ...EMPTY_NF,
        whoLabel: ko ? "경로 길목마다 x 필수 (path_resolution)" : "Every prefix dir needs x",
        hops: [
          { id: "h0", path: "/", info: "x OK", tone: "dark" },
          { id: "h1", path: "/srv", info: "x OK", tone: "dark" },
          { id: "h2", path: "/srv/team", info: "EACCES (no x)", tone: "danger" },
          {
            id: "h3",
            path: "report.txt",
            info: ko ? "도달 못 함" : "never reached",
            tone: "ghost",
          },
        ],
        blockedHopIdx: 2,
        verdict: ko
          ? "앞 디렉터리 x 없으면 파일 권한은 보지도 않음"
          : "Missing dir x stops before checking file",
        verdictTone: "danger",
      },
      caption: ko
        ? "앞선 디렉터리에서 x 가 거부되면 마지막 파일의 권한은 검사조차 하지 않는다."
        : "When a prefix directory denies search (x), the target file is never even checked.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<PermOrderState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "0060 소유자 거부" : "0060 owner denied", frames: buildNoFallthrough(ko) },
    { label: ko ? "경로 칸마다 검사" : "Per-hop path check", frames: buildPathWalk(ko) },
  ];
}

export function describe(s: PermOrderState): string {
  if (s.mode === "no-fallthrough") {
    return `nofall step=${s.step} proc=${s.procLabel} denied=${s.ownerDenied}`;
  }
  return `walk step=${s.step} blocked=${s.blockedHopIdx} who=${s.whoLabel}`;
}
