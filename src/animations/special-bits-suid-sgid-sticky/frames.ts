// 특수 비트 setuid, setgid, sticky 와 s/S, t/T, 해제 규칙 (레슨 special-bits-suid-sgid-sticky).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import {
  applyNumericChmod,
  canDeleteInDir,
  formatMode,
  formatOctal,
  type FsEntry,
  type ProcessCred,
} from "../ls-and-mode-bits/model";

export interface SpecialState {
  mode: "three-bits" | "st-clear";
  step: number;
  topLLabel: string;
  topLSub: string;
  topLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  topRLabel: string;
  topRSub: string;
  topRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botLLabel: string;
  botLSub: string;
  botLTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  botRLabel: string;
  botRSub: string;
  botRTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
  rightBlocked: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildThreeBits(ko: boolean): Frame<SpecialState>[] {
  const passwdMode = formatMode(0o4755, "file");
  const teamDirMode = formatMode(0o2775, "dir");
  const tmpMode = formatMode(0o1777, "dir");

  const kim: ProcessCred = { uid: "kim", gid: "kim", groups: ["kim"] };
  const tmpDir: FsEntry = { path: "/tmp", kind: "dir", owner: "root", group: "root", mode: 0o1777 };
  const shFile: FsEntry = { path: "/tmp/a", kind: "file", owner: "sh", group: "sh", mode: 0o644 };
  const delCheck = canDeleteInDir(kim, tmpDir, shFile);

  if (
    passwdMode !== "-rwsr-xr-x" ||
    teamDirMode !== "drwxrwsr-x" ||
    tmpMode !== "drwxrwxrwt" ||
    delCheck.ok ||
    delCheck.errno !== "EPERM"
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "three-bits",
        step: 0,
        topLLabel: ko ? "특수 3비트 (앞자리)" : "3 special bits (lead)",
        topLSub: "4000 / 2000 / 1000",
        topLTone: "active",
        topRLabel: ko ? "표시 자리 (x 위치)" : "Shown at x slots",
        topRSub: "u:s/S  g:s/S  o:t/T",
        topRTone: "focus",
        botLLabel: "setuid(4) / setgid(2)",
        botLSub: ko ? "실행 권한 / 그룹 상속" : "exec euid / dir group",
        botLTone: "active",
        botRLabel: "sticky(1)",
        botRSub: ko ? "공유 폴더 삭제 제한" : "restrict unlink",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "특수 비트: 4000 suid, 2000 sgid, 1000 sticky"
          : "Lead bits: 4000 suid, 2000 sgid, 1000 sticky",
        verdictTone: "active",
      },
      caption: ko
        ? "앞 3비트 setuid(4), setgid(2), sticky(1)는 x 자리에 s/t 로 보인다."
        : "Three leading bits (4000 setuid, 2000 setgid, 1000 sticky) appear as s or t in the x slots.",
    },
    {
      state: {
        mode: "three-bits",
        step: 1,
        topLLabel: "/usr/bin/passwd",
        topLSub: `${passwdMode} (4755)`,
        topLTone: "focus",
        topRLabel: ko ? "실행: sh -> euid=root" : "exec: sh -> euid=root",
        topRSub: ko ? "소유자 권한으로 실행" : "runs as file owner",
        topRTone: "active",
        botLLabel: "/etc/shadow (640)",
        botLSub: "root:shadow",
        botLTone: "done",
        botRLabel: ko ? "비밀번호 변경 OK" : "Password updated OK",
        botRSub: ko ? "종료 후 일반 권한" : "ordinary perms after",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "setuid 4755: passwd 실행 중 euid=root"
          : "setuid 4755: passwd runs with euid=root",
        verdictTone: "focus",
      },
      caption: ko
        ? "passwd(4755) 는 setuid 로 잠시 euid=root 가 되어 /etc/shadow 를 고친다."
        : "With setuid 4755, passwd temporarily runs with euid=root so a user can update /etc/shadow.",
    },
    {
      state: {
        mode: "three-bits",
        step: 2,
        topLLabel: "/srv/team (2775)",
        topLSub: `${teamDirMode} (root:dev)`,
        topLTone: "active",
        topRLabel: ko ? "sh: touch doc" : "sh: touch doc",
        topRSub: ko ? "주그룹 sh, 폴더 dev" : "gid sh, dir dev",
        topRTone: "focus",
        botLLabel: "/srv/team/doc",
        botLSub: ko ? "소유자 sh, 그룹 dev!" : "owner sh, group dev!",
        botLTone: "done",
        botRLabel: ko ? "하위 디렉터리" : "New subdirectory",
        botRSub: ko ? "setgid 비트도 상속" : "inherits setgid too",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "디렉터리 setgid 2775: 새 파일이 폴더 그룹 dev 상속"
          : "Dir setgid 2775: new files inherit group dev",
        verdictTone: "done",
      },
      caption: ko
        ? "공유 디렉터리에 setgid(2000) 가 켜지면 누가 파일을 만들어도 폴더의 그룹(dev)을 물려받는다."
        : "With setgid on a shared directory, new files inherit the directory group (dev).",
    },
    {
      state: {
        mode: "three-bits",
        step: 3,
        topLLabel: "/tmp (1777)",
        topLSub: `${tmpMode} (sticky)`,
        topLTone: "focus",
        topRLabel: ko ? "kim: rm /tmp/a" : "kim: rm /tmp/a",
        topRSub: ko ? "소유자 아님!" : "not owner!",
        topRTone: "danger",
        botLLabel: ko ? "/tmp/a (sh 소유)" : "/tmp/a (owner sh)",
        botLSub: ko ? "그대로 보존됨" : "kept safe",
        botLTone: "done",
        botRLabel: ko ? "rm 거부 (EPERM)" : "rm denied (EPERM)",
        botRSub: ko ? "주인/폴더주인/root만" : "owner / dir / root",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "sticky 1777: /tmp 에서 남의 파일 삭제 차단!"
          : "sticky 1777: blocks removing others' files!",
        verdictTone: "danger",
      },
      caption: ko
        ? "/tmp(1777) 는 모두에게 w+x 를 열되 sticky 비트로 남의 파일 삭제만 막는다(EPERM)."
        : "/tmp (1777) opens w+x to all, while sticky blocks unlinking another user's file (EPERM).",
    },
  ];
}

function buildStClear(ko: boolean): Frame<SpecialState>[] {
  const m4755 = formatMode(0o4755, "file");
  const m4644 = formatMode(0o4644, "file");
  const m1777 = formatMode(0o1777, "dir");
  const m1776 = formatMode(0o1776, "dir");
  const trapped = applyNumericChmod(0o2755, "1777", true);
  const cleared = applyNumericChmod(trapped, "00755", true);

  if (
    m4755 !== "-rwsr-xr-x" ||
    m4644 !== "-rwSr--r--" ||
    m1777 !== "drwxrwxrwt" ||
    m1776 !== "drwxrwxrwT" ||
    trapped !== 0o3777 ||
    cleared !== 0o0755
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "st-clear",
        step: 0,
        topLLabel: ko ? "4755 (x 있음)" : "4755 (with x)",
        topLSub: m4755,
        topLTone: "done",
        topRLabel: ko ? "4644 (x 없음)" : "4644 (no x)",
        topRSub: m4644,
        topRTone: "focus",
        botLLabel: ko ? "소문자 s" : "lowercase s",
        botLSub: ko ? "setuid + x 모두 켜짐" : "setuid + x both on",
        botLTone: "done",
        botRLabel: ko ? "대문자 S" : "uppercase S",
        botRSub: ko ? "setuid 만 켜지고 x 꺼짐" : "setuid on, x off",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "s 는 x 있음, 대문자 S 는 밑에 x 가 꺼짐"
          : "s has x set; uppercase S means x is off",
        verdictTone: "focus",
      },
      caption: ko
        ? "특수 비트가 켜진 자리의 x 비트가 함께 켜지면 소문자 s, x 가 꺼져 있으면 대문자 S 로 보인다."
        : "When setuid/setgid is on, lowercase s means x is on; uppercase S means x is off.",
    },
    {
      state: {
        mode: "st-clear",
        step: 1,
        topLLabel: ko ? "1777 (o x 있음)" : "1777 (with o:x)",
        topLSub: m1777,
        topLTone: "done",
        topRLabel: ko ? "1776 (o x 없음)" : "1776 (no o:x)",
        topRSub: m1776,
        topRTone: "focus",
        botLLabel: ko ? "소문자 t" : "lowercase t",
        botLSub: ko ? "sticky + 그 밖 x 켜짐" : "sticky + o:x on",
        botLTone: "done",
        botRLabel: ko ? "대문자 T" : "uppercase T",
        botRSub: ko ? "sticky 만 켜지고 x 꺼짐" : "sticky on, o:x off",
        botRTone: "focus",
        rightBlocked: false,
        verdict: ko
          ? "t 는 그 밖 x 있음, 대문자 T 는 그 밖 x 꺼짐"
          : "t has others x; uppercase T lacks others x",
        verdictTone: "focus",
      },
      caption: ko
        ? "sticky 도 그 밖 x 가 켜지면 소문자 t(1777), 꺼지면 대문자 T(1776) 로 보인다."
        : "Sticky follows the same rule: lowercase t (1777) with others x, uppercase T (1776) without.",
    },
    {
      state: {
        mode: "st-clear",
        step: 2,
        topLLabel: "sgdir (2755)",
        topLSub: formatMode(0o2755, "dir"),
        topLTone: "active",
        topRLabel: "chmod 1777 sgdir",
        topRSub: ko ? "4자리 숫자 모드" : "4-digit numeric mode",
        topRTone: "danger",
        botLLabel: ko ? "기대: 1777?" : "Expect 1777?",
        botLSub: ko ? "setgid 가 남는다!" : "setgid stays on!",
        botLTone: "focus",
        botRLabel: `${formatOctal(trapped, 4)} (${formatMode(trapped, "dir")})`,
        botRSub: ko ? "2000 유지 + 1000 추가!" : "keeps 2000 + 1000!",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "함정: 디렉터리 2755 에 chmod 1777 -> 3777!"
          : "Trap: chmod 1777 on 2755 dir -> 3777!",
        verdictTone: "danger",
      },
      caption: ko
        ? "GNU chmod 는 디렉터리 4자리 숫자에서 setgid 를 보존해 2755 가 3777 이 된다."
        : "GNU chmod preserves directory setuid/setgid on 3-4 digit numeric modes: 2755 becomes 3777.",
    },
    {
      state: {
        mode: "st-clear",
        step: 3,
        topLLabel: `sgdir (${formatOctal(trapped, 4)})`,
        topLSub: formatMode(trapped, "dir"),
        topLTone: "dark",
        topRLabel: "chmod 00755 sgdir",
        topRSub: ko ? "5자리 또는 =755" : "5 digits or =755",
        topRTone: "done",
        botLLabel: ko ? "특수 비트 해제" : "Special bits cleared",
        botLSub: ko ? "setgid, sticky 모두 0" : "setgid & sticky -> 0",
        botLTone: "done",
        botRLabel: `0${formatOctal(cleared)} (${formatMode(cleared, "dir")})`,
        botRSub: ko ? "깨끗이 755 됨" : "cleanly 755",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "해제: 5자리 00755 나 =755 (setgid만 g-s)"
          : "Clear all: 00755 or =755 (g-s for setgid)",
        verdictTone: "done",
      },
      caption: ko
        ? "디렉터리 특수 비트를 끄려면 00755, =755, 또는 기호 g-s 를 쓴다."
        : "Clear directory special bits with 5-digit 00755, =755, or symbolic g-s.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<SpecialState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "setuid, setgid, sticky" : "setuid, setgid, sticky", frames: buildThreeBits(ko) },
    { label: ko ? "대문자 S/T 와 해제 함정" : "S/T & clearing trap", frames: buildStClear(ko) },
  ];
}

export function describe(s: SpecialState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
