// umask 비트 마스킹과 상속, 기본 ACL 예외 (레슨 umask-bit-masking).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { applyUmask, formatMode, formatOctal } from "../ls-and-mode-bits/model";

export interface UmaskState {
  mode: "bitmask" | "inherit";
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

function buildBitmask(ko: boolean): Frame<UmaskState>[] {
  const f033 = applyUmask(0o666, 0o033);
  const d033 = applyUmask(0o777, 0o033);
  if (
    f033.inverted !== 0o744 ||
    f033.result !== 0o644 ||
    f033.wrongSub !== 0o633 ||
    f033.subMatches ||
    d033.result !== 0o744
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "bitmask",
        step: 0,
        topLLabel: ko ? "파일 요청 0666" : "File req 0666",
        topLSub: "rw- rw- rw-",
        topLTone: "active",
        topRLabel: "umask 0033",
        topRSub: "--- -wx -wx",
        topRTone: "focus",
        botLLabel: ko ? "반전 ~0033" : "Invert ~0033",
        botLSub: `0${formatOctal(f033.inverted)} (rwx r-- r--)`,
        botLTone: "dark",
        botRLabel: ko ? "계산 전" : "Pending",
        botRSub: "mode & ~umask",
        botRTone: "dark",
        rightBlocked: false,
        verdict: ko
          ? "open 은 0666 요청, umask 033 이 비트를 끔"
          : "open asks 0666; umask 033 clears bits",
        verdictTone: "active",
      },
      caption: ko
        ? "새 파일은 0666 을 요청하고 umask 033 은 끌 비트(g, o 의 wx)를 가리킨다."
        : "New files start from 0666, while umask 033 marks which bits (g/o w and x) to turn off.",
    },
    {
      state: {
        mode: "bitmask",
        step: 1,
        topLLabel: "0666 (rw-rw-rw-)",
        topLSub: ko ? "원래 x 가 없음" : "no x bits set",
        topLTone: "active",
        topRLabel: "~0033 = 0744",
        topRSub: "rwx r-- r--",
        topRTone: "focus",
        botLLabel: "0666 & ~0033",
        botLSub: ko ? "비트 AND 연산" : "bitwise AND",
        botLTone: "done",
        botRLabel: formatMode(f033.result),
        botRSub: `0${formatOctal(f033.result)} (OK)`,
        botRTone: "done",
        rightBlocked: false,
        verdict: ko ? "비트 AND 결과: 0666 & ~0033 = 644" : "Bitwise AND: 0666 & ~0033 = 644",
        verdictTone: "done",
      },
      caption: ko
        ? "0666 에 x 가 없어 ~0033 과 AND 하면 w 만 꺼져 644 가 된다."
        : "Since 0666 has no x bits, AND with ~0033 only drops w, giving 644 (-rw-r--r--).",
    },
    {
      state: {
        mode: "bitmask",
        step: 2,
        topLLabel: ko ? "실제 0666 & ~0033" : "Real 0666 & ~0033",
        topLSub: `0${formatOctal(f033.result)} (${formatMode(f033.result)})`,
        topLTone: "done",
        topRLabel: ko ? "잘못된 빼기 666-033" : "Wrong 666 - 033",
        topRSub: `0${formatOctal(f033.wrongSub)} (${formatMode(f033.wrongSub)})`,
        topRTone: "danger",
        botLLabel: ko ? "정답 644" : "Actual 644",
        botLSub: ko ? "없는 x 는 안 생김" : "no phantom x",
        botLTone: "done",
        botRLabel: ko ? "오답 633!" : "Wrong 633!",
        botRSub: ko ? "유령 x 비트가 생김!" : "creates phantom x!",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "단순 빼기 666-033=633 은 없는 x 를 만드는 오류!"
          : "666 - 033 = 633 is wrong: phantom x!",
        verdictTone: "danger",
      },
      caption: ko
        ? "단순 빼기 666 - 033 = 633 은 없던 x 비트까지 생기는 계산이라 umask 에 쓸 수 없다."
        : "Simple subtraction 666 - 033 = 633 invents x bits; umask always masks bits off.",
    },
    {
      state: {
        mode: "bitmask",
        step: 3,
        topLLabel: ko ? "디렉터리 요청 0777" : "Dir req 0777",
        topLSub: "rwx rwx rwx",
        topLTone: "active",
        topRLabel: "umask 0033",
        topRSub: "~0033 = 0744",
        topRTone: "focus",
        botLLabel: "0777 & ~0033",
        botLSub: ko ? "g, o 의 w 와 x 모두 끔" : "drops g/o w & x",
        botLTone: "done",
        botRLabel: formatMode(d033.result, "dir"),
        botRSub: `0${formatOctal(d033.result)} (OK)`,
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "디렉터리는 0777 시작: 0777 & ~0033 = 744"
          : "Dirs start at 0777: 0777 & ~0033 = 744",
        verdictTone: "done",
      },
      caption: ko
        ? "디렉터리는 0777 시작이라 umask 033 에 g, o 의 w 와 x 가 다 꺼져 744 다."
        : "Directories start from 0777, so umask 033 clears both w and x for g/o -> 744.",
    },
  ];
}

function buildInherit(ko: boolean): Frame<UmaskState>[] {
  const f022 = applyUmask(0o666, 0o022);
  const d022 = applyUmask(0o777, 0o022);
  const f027 = applyUmask(0o666, 0o027);
  const d027 = applyUmask(0o777, 0o027);
  if (
    f022.result !== 0o644 ||
    d022.result !== 0o755 ||
    f027.result !== 0o640 ||
    d027.result !== 0o750
  ) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "inherit",
        step: 0,
        topLLabel: "umask 0022",
        topLSub: ko ? "일반 기본값" : "common default",
        topLTone: "active",
        topRLabel: ko ? "끌 비트: g=w, o=w" : "off: g=w, o=w",
        topRSub: "--- -w- -w-",
        topRTone: "active",
        botLLabel: `${ko ? "파일" : "file"} ${formatOctal(f022.result)}`,
        botLSub: formatMode(f022.result),
        botLTone: "done",
        botRLabel: `${ko ? "디렉터리" : "dir"} ${formatOctal(d022.result)}`,
        botRSub: formatMode(d022.result, "dir"),
        botRTone: "done",
        rightBlocked: false,
        verdict: ko ? "umask 022: 파일 644, 디렉터리 755" : "umask 022: file 644, dir 755",
        verdictTone: "active",
      },
      caption: ko
        ? "기본 umask 022 는 그룹과 그 밖의 쓰기만 꺼서 파일 644, 디렉터리 755 를 만든다."
        : "Default umask 022 clears group and others write, giving file 644 and dir 755.",
    },
    {
      state: {
        mode: "inherit",
        step: 1,
        topLLabel: "umask 0027",
        topLSub: ko ? "그 밖 접근 전면 차단" : "block all others",
        topLTone: "focus",
        topRLabel: ko ? "끌 비트: g=w, o=rwx" : "off: g=w, o=rwx",
        topRSub: "--- -w- rwx",
        topRTone: "focus",
        botLLabel: `${ko ? "파일" : "file"} ${formatOctal(f027.result)}`,
        botLSub: formatMode(f027.result),
        botLTone: "done",
        botRLabel: `${ko ? "디렉터리" : "dir"} ${formatOctal(d027.result)}`,
        botRSub: formatMode(d027.result, "dir"),
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "umask 027: 파일 640, 디렉터리 750 (그 밖 ---)"
          : "umask 027: file 640, dir 750 (others ---)",
        verdictTone: "focus",
      },
      caption: ko
        ? "umask 027 로 바꾸면 그 밖의 rwx 를 모두 꺼서 파일 640, 디렉터리 750 이 된다."
        : "Setting umask 027 strips all others bits, producing file 640 and dir 750.",
    },
    {
      state: {
        mode: "inherit",
        step: 2,
        topLLabel: ko ? "부모 셸 (022)" : "Parent shell (022)",
        topLSub: ko ? "바깥 셸은 유지" : "unchanged outside",
        topLTone: "dark",
        topRLabel: ko ? "서브셸 (umask 027)" : "Subshell (umask 027)",
        topRSub: "fork + execve",
        topRTone: "active",
        botLLabel: ko ? "바깥 셸 0022 유지" : "Outer stays 0022",
        botLSub: ko ? "부모에는 영향 없음" : "no parent effect",
        botLTone: "dark",
        botRLabel: ko ? "자식 프로세스" : "Child process",
        botRSub: ko ? "umask 0027 상속" : "inherits 0027",
        botRTone: "done",
        rightBlocked: false,
        verdict: ko
          ? "umask 는 프로세스 속성: fork/exec 로 자식 상속"
          : "Per-process umask inherits across fork/exec",
        verdictTone: "done",
      },
      caption: ko
        ? "umask 는 프로세스마다 따로 가지며 fork 와 execve 를 거쳐 자식에게 상속된다."
        : "Each process stores its own umask and passes it down through fork and execve.",
    },
    {
      state: {
        mode: "inherit",
        step: 3,
        topLLabel: ko ? "부모 디렉터리" : "Parent directory",
        topLSub: ko ? "기본 ACL 설정됨" : "default ACL set",
        topLTone: "focus",
        topRLabel: "umask 0027",
        topRSub: ko ? "이 폴더에선 무시됨!" : "ignored here!",
        topRTone: "danger",
        botLLabel: ko ? "새 파일 권한" : "New file perms",
        botLSub: ko ? "기본 ACL 이 결정" : "set by default ACL",
        botLTone: "focus",
        botRLabel: ko ? "umask(2) 예외" : "umask(2) rule",
        botRSub: ko ? "umask 대신 ACL 적용" : "ACL overrides umask",
        botRTone: "danger",
        rightBlocked: true,
        verdict: ko
          ? "예외: 부모에 기본 ACL 있으면 umask 무시"
          : "Exception: default ACL overrides umask",
        verdictTone: "focus",
      },
      caption: ko
        ? "부모 디렉터리에 기본 ACL 이 걸려 있으면 umask 는 적용되지 않고 기본 ACL 이 우선한다."
        : "When the parent directory has a default ACL, it overrides umask for new entries.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<UmaskState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "umask 033 비트 마스킹" : "umask 033 bitmask", frames: buildBitmask(ko) },
    { label: ko ? "027, 상속, 기본 ACL" : "027, inherit & ACL", frames: buildInherit(ko) },
  ];
}

export function describe(s: UmaskState): string {
  return `${s.mode} step=${s.step} topL=${s.topLLabel} botR=${s.botRLabel}`;
}
