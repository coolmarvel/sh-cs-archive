// 디렉터리의 r, w, x 와 파일 삭제 권한 (레슨 directory-rwx-and-delete).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  canDeleteInDir,
  checkAccess,
  formatMode,
  type FsEntry,
  type ProcessCred,
} from "../ls-and-mode-bits/model";

export interface DirRwxState {
  mode: "r-w-x" | "delete-dir";
  step: number;
  dirLabel: string;
  dirSub: string;
  dirTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  fileLabel: string;
  fileSub: string;
  fileTone: "idle" | "active" | "done" | "focus" | "danger" | "dark" | "ghost";
  opALabel: string;
  opASub: string;
  opATone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  opBLabel: string;
  opBSub: string;
  opBTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  opABlocked: boolean;
  opBBlocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildRwx(ko: boolean): Frame<DirRwxState>[] {
  const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh"] };
  const rdir: FsEntry = { path: "rdir", kind: "dir", owner: "sh", group: "sh", mode: 0o400 };
  const xdir: FsEntry = { path: "xdir", kind: "dir", owner: "sh", group: "sh", mode: 0o100 };
  const wdir: FsEntry = { path: "wdir", kind: "dir", owner: "sh", group: "sh", mode: 0o600 };
  const f: FsEntry = { path: "f", kind: "file", owner: "sh", group: "sh", mode: 0o644 };

  if (
    !checkAccess(sh, rdir, "r").ok ||
    checkAccess(sh, rdir, "x").ok ||
    checkAccess(sh, xdir, "r").ok ||
    !checkAccess(sh, xdir, "x").ok ||
    canDeleteInDir(sh, wdir, f).ok
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "r-w-x",
        step: 0,
        dirLabel: "rdir (0400)",
        dirSub: formatMode(0o400, "dir"),
        dirTone: "active",
        fileLabel: "rdir/f (644)",
        fileSub: ko ? "안의 파일" : "file inside",
        fileTone: "dark",
        opALabel: "ls rdir",
        opASub: ko ? "이름 f 보임 (OK)" : "lists f (OK)",
        opATone: "done",
        opBLabel: "cat rdir/f",
        opBSub: ko ? "x 없어 EACCES!" : "no x -> EACCES!",
        opBTone: "danger",
        opABlocked: false,
        opBBlocked: true,
        verdict: ko
          ? "r 만 있음: ls 이름만 OK, cat/ls -l 거부"
          : "r only: ls names OK, cat & ls -l fail",
        verdictTone: "focus",
      },
      caption: ko
        ? "디렉터리에 r 만 있으면 이름 목록은 보이지만 x 가 없어 안의 파일에 못 닿는다."
        : "With r only on a directory, ls shows names, yet cat and ls -l fail without x.",
    },
    {
      state: {
        mode: "r-w-x",
        step: 1,
        dirLabel: "xdir (0100)",
        dirSub: formatMode(0o100, "dir"),
        dirTone: "focus",
        fileLabel: "xdir/f (644)",
        fileSub: '"hello"',
        fileTone: "done",
        opALabel: "ls xdir",
        opASub: ko ? "r 없어 EACCES!" : "no r -> EACCES!",
        opATone: "danger",
        opBLabel: "cat xdir/f",
        opBSub: ko ? "이름 알면 읽힘!" : "opens by name!",
        opBTone: "done",
        opABlocked: true,
        opBBlocked: false,
        verdict: ko
          ? "x 만 있음: ls 거부, 이름을 아는 파일은 열림"
          : "x only: ls denied, known path opens",
        verdictTone: "active",
      },
      caption: ko
        ? "x 만 있으면 ls 목록은 못 보지만, 이름을 아는 파일은 지나가서 읽을 수 있다."
        : "With x only, listing is denied, but opening a file whose name you know succeeds.",
    },
    {
      state: {
        mode: "r-w-x",
        step: 2,
        dirLabel: "wdir (0600)",
        dirSub: formatMode(0o600, "dir"),
        dirTone: "danger",
        fileLabel: "wdir/f (644)",
        fileSub: ko ? "지나가지 못함" : "unreachable",
        fileTone: "dark",
        opALabel: "touch wdir/new",
        opASub: ko ? "x 없어 EACCES!" : "no x -> EACCES!",
        opATone: "danger",
        opBLabel: "rm wdir/f",
        opBSub: ko ? "x 없어 EACCES!" : "no x -> EACCES!",
        opBTone: "danger",
        opABlocked: true,
        opBBlocked: true,
        verdict: ko
          ? "rw 만 있고 x 없음: 생성도 삭제도 불가!"
          : "rw without x: create & rm both fail!",
        verdictTone: "danger",
      },
      caption: ko
        ? "디렉터리에 w 가 있어도 x 가 없으면 안으로 못 들어가 생성과 삭제 모두 거부된다."
        : "Write permission on a directory needs x too: without x, both touch and rm fail.",
    },
    {
      state: {
        mode: "r-w-x",
        step: 3,
        dirLabel: "dir (0700)",
        dirSub: formatMode(0o700, "dir"),
        dirTone: "done",
        fileLabel: "dir/f",
        fileSub: ko ? "모든 작업 가능" : "all ops OK",
        fileTone: "done",
        opALabel: "r = ls",
        opASub: ko ? "이름 목록 읽기" : "list names",
        opATone: "done",
        opBLabel: "w+x = touch/rm",
        opBSub: ko ? "지나가기 + 변경" : "enter + modify",
        opBTone: "done",
        opABlocked: false,
        opBBlocked: false,
        verdict: ko
          ? "정리: r 목록, x 지나가기, w+x 생성/삭제"
          : "Summary: r list, x enter, w+x add/rm",
        verdictTone: "done",
      },
      caption: ko
        ? "디렉터리는 r 이 목록 읽기, x 가 진입, w+x 가 이름 추가와 삭제를 뜻한다."
        : "On directories: r lists names, x traverses, and w+x creates or removes entries.",
    },
  ];
}

function buildDeleteDir(ko: boolean): Frame<DirRwxState>[] {
  const sh: ProcessCred = { uid: "sh", gid: "sh", groups: ["sh"] };
  const rodir: FsEntry = { path: "rodir", kind: "dir", owner: "sh", group: "sh", mode: 0o555 };
  const okdir: FsEntry = { path: "okdir", kind: "dir", owner: "sh", group: "sh", mode: 0o700 };
  const f666: FsEntry = { path: "f", kind: "file", owner: "sh", group: "sh", mode: 0o666 };
  const f000: FsEntry = { path: "f", kind: "file", owner: "sh", group: "sh", mode: 0o000 };

  if (
    !checkAccess(sh, f666, "w").ok ||
    canDeleteInDir(sh, rodir, f666).ok ||
    checkAccess(sh, f000, "r").ok ||
    !canDeleteInDir(sh, okdir, f000).ok
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "delete-dir",
        step: 0,
        dirLabel: "rodir (0555)",
        dirSub: "dr-xr-xr-x (no w)",
        dirTone: "dark",
        fileLabel: "f (0666)",
        fileSub: "-rw-rw-rw-",
        fileTone: "done",
        opALabel: "echo >> rodir/f",
        opASub: ko ? "파일 w 로 성공" : "file w -> OK",
        opATone: "done",
        opBLabel: "rm rodir/f",
        opBSub: ko ? "아직 시도 전" : "next step",
        opBTone: "dark",
        opABlocked: false,
        opBBlocked: false,
        verdict: ko
          ? "555 디렉터리 안 666 파일: 내용 쓰기는 OK"
          : "666 file in 555 dir: append works",
        verdictTone: "active",
      },
      caption: ko
        ? "쓰기 없는 디렉터리(555) 안이라도 파일이 666 이면 내용 덧붙이기는 된다."
        : "Inside a read-only 555 directory, appending to a 666 file still succeeds.",
    },
    {
      state: {
        mode: "delete-dir",
        step: 1,
        dirLabel: "rodir (0555)",
        dirSub: "no w -> EACCES!",
        dirTone: "danger",
        fileLabel: "f (0666)",
        fileSub: ko ? "지워지지 않음" : "still there",
        fileTone: "dark",
        opALabel: "echo >> rodir/f",
        opASub: ko ? "파일 내용 쓰기 OK" : "write data OK",
        opATone: "done",
        opBLabel: "rm rodir/f",
        opBSub: ko ? "디렉터리 w 없음!" : "dir lacks w!",
        opBTone: "danger",
        opABlocked: false,
        opBBlocked: true,
        verdict: ko
          ? "666 파일도 디렉터리 555 에 w 없어 rm 거부!"
          : "rm fails: dir 555 lacks w despite 666!",
        verdictTone: "danger",
      },
      caption: ko
        ? "삭제는 디렉터리 표에서 이름을 빼는 일이라 555 디렉터리에서는 666 도 못 지운다."
        : "Unlinking edits the directory table, so 555 blocks rm even on a 666 file.",
    },
    {
      state: {
        mode: "delete-dir",
        step: 2,
        dirLabel: "okdir (0700)",
        dirSub: "drwx------ (w+x)",
        dirTone: "active",
        fileLabel: "f (0000)",
        fileSub: "----------",
        fileTone: "danger",
        opALabel: "cat okdir/f",
        opASub: ko ? "파일 r 없어 거부" : "no file r -> fail",
        opATone: "danger",
        opBLabel: "rm -f okdir/f",
        opBSub: ko ? "다음 단계" : "next step",
        opBTone: "dark",
        opABlocked: true,
        opBBlocked: false,
        verdict: ko
          ? "700 디렉터리 안 000 파일: 읽기는 거부"
          : "000 file in 700 dir: cat is denied",
        verdictTone: "focus",
      },
      caption: ko
        ? "반대로 700 디렉터리 안의 000 파일은 파일 권한이 없어 읽지 못한다."
        : "Conversely, a 000 file inside a 700 directory cannot be read.",
    },
    {
      state: {
        mode: "delete-dir",
        step: 3,
        dirLabel: "okdir (0700)",
        dirSub: "w+x -> unlink OK",
        dirTone: "done",
        fileLabel: "-",
        fileSub: ko ? "000 파일 삭제됨!" : "000 file deleted!",
        fileTone: "ghost",
        opALabel: "cat okdir/f",
        opASub: ko ? "읽기는 불가" : "read denied",
        opATone: "dark",
        opBLabel: "rm -f okdir/f",
        opBSub: ko ? "디렉터리 w+x 성공!" : "dir w+x -> OK!",
        opBTone: "done",
        opABlocked: false,
        opBBlocked: false,
        verdict: ko
          ? "디렉터리 700 에 w+x 있으면 000 파일도 삭제!"
          : "Dir 700 w+x deletes even a 000 file!",
        verdictTone: "done",
      },
      caption: ko
        ? "하지만 디렉터리에 w+x 가 있으면 000 파일도 rm -f 로 지울 수 있다."
        : "Yet with w+x on the directory, rm -f removes even a 000 file.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<DirRwxState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "디렉터리 r, w, x" : "Dir r, w, x", frames: buildRwx(ko) },
    { label: ko ? "삭제는 디렉터리 권한" : "Delete is dir perm", frames: buildDeleteDir(ko) },
  ];
}

export function describe(s: DirRwxState): string {
  return `${s.mode} step=${s.step} dir=${s.dirLabel} opB=${s.opBSub}`;
}
