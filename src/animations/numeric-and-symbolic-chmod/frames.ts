// 8진수 권한 계산과 기호 모드 chmod (레슨 numeric-and-symbolic-chmod).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { applySymbolic, decodeNineBits, formatMode, formatOctal } from "../ls-and-mode-bits/model";

export interface ChmodOctalCell {
  id: string;
  digit: string;
  who: string;
  bits: string;
  rwx: string;
  tone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
}

export type ChmodState =
  | {
      mode: "octal";
      step: number;
      cells: ChmodOctalCell[];
      verdict: string;
      verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
    }
  | {
      mode: "symbolic";
      step: number;
      beforeLabel: string;
      beforeSub: string;
      beforeTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      cmdLabel: string;
      cmdSub: string;
      cmdTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      ruleLabel: string;
      ruleSub: string;
      ruleTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      afterLabel: string;
      afterSub: string;
      afterTone: "idle" | "active" | "done" | "focus" | "danger" | "dark";
      verdict: string;
      verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
    };

function buildOctal(ko: boolean): Frame<ChmodState>[] {
  const d = decodeNineBits(0o754);
  if (
    d.digits[0] !== 7 ||
    d.digits[1] !== 5 ||
    d.digits[2] !== 4 ||
    d.triples[0] !== "rwx" ||
    d.triples[1] !== "r-x" ||
    d.triples[2] !== "r--" ||
    formatMode(0o754) !== "-rwxr-xr--"
  ) {
    throw new Error();
  }

  const uLbl = ko ? "소유자 (u)" : "owner (u)";
  const gLbl = ko ? "그룹 (g)" : "group (g)";
  const oLbl = ko ? "그 밖 (o)" : "others (o)";

  return [
    {
      state: {
        mode: "octal",
        step: 0,
        cells: [
          { id: "u", digit: "7", who: uLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "active" },
          { id: "g", digit: "5", who: gLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "active" },
          { id: "o", digit: "4", who: oLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "active" },
        ],
        verdict: ko ? "754 의 세 자리: r=4, w=2, x=1 합" : "754 digits: sum of r=4, w=2, x=1",
        verdictTone: "active",
      },
      caption: ko
        ? "8진수 세 자리는 소유자, 그룹, 그 밖 순이며 각 자리는 r=4, w=2, x=1 의 합이다."
        : "Three octal digits map to owner, group, and others as sums of r=4, w=2, x=1.",
    },
    {
      state: {
        mode: "octal",
        step: 1,
        cells: [
          { id: "u", digit: "7", who: uLbl, bits: "4+2+1 = 111", rwx: "rwx", tone: "done" },
          { id: "g", digit: "5", who: gLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "dark" },
          { id: "o", digit: "4", who: oLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "dark" },
        ],
        verdict: ko ? "소유자 7 = 4+2+1 = 111 = rwx" : "Owner 7 = 4+2+1 = 111 = rwx",
        verdictTone: "done",
      },
      caption: ko
        ? "첫 자리 7 은 4+2+1 이라 2진수 111 이고 소유자에게 rwx 를 모두 켠다."
        : "The first digit 7 equals 4+2+1 (binary 111), granting owner rwx.",
    },
    {
      state: {
        mode: "octal",
        step: 2,
        cells: [
          { id: "u", digit: "7", who: uLbl, bits: "111", rwx: "rwx", tone: "done" },
          { id: "g", digit: "5", who: gLbl, bits: "4+0+1 = 101", rwx: "r-x", tone: "focus" },
          { id: "o", digit: "4", who: oLbl, bits: "r=4 w=2 x=1", rwx: "?", tone: "dark" },
        ],
        verdict: ko ? "그룹 5 = 4+0+1 = 101 = r-x" : "Group 5 = 4+0+1 = 101 = r-x",
        verdictTone: "focus",
      },
      caption: ko
        ? "둘째 자리 5 는 4+0+1 이라 2진수 101 이고 그룹에 r-x(읽기, 실행)를 준다."
        : "The second digit 5 equals 4+0+1 (binary 101), giving group r-x.",
    },
    {
      state: {
        mode: "octal",
        step: 3,
        cells: [
          { id: "u", digit: "7", who: uLbl, bits: "111", rwx: "rwx", tone: "done" },
          { id: "g", digit: "5", who: gLbl, bits: "101", rwx: "r-x", tone: "done" },
          { id: "o", digit: "4", who: oLbl, bits: "4+0+0 = 100", rwx: "r--", tone: "done" },
        ],
        verdict: ko ? "754 = 111 101 100 = -rwxr-xr--" : "754 = 111 101 100 = -rwxr-xr--",
        verdictTone: "done",
      },
      caption: ko
        ? "셋째 자리 4 는 100(r--) 이므로 754 전체는 -rwxr-xr-- 가 된다."
        : "The third digit 4 is 100 (r--), so 754 decodes to -rwxr-xr--.",
    },
  ];
}

function buildSymbolic(ko: boolean): Frame<ChmodState>[] {
  const m1 = applySymbolic(0o640, "u+x", 0o022);
  const m2 = applySymbolic(m1, "g-r,o=", 0o022);
  const m3 = applySymbolic(0o444, "+w", 0o022);
  const m4 = applySymbolic(0o444, "a+w", 0o022);

  if (m1 !== 0o740 || m2 !== 0o700 || m3 !== 0o644 || m4 !== 0o666) {
    throw new Error();
  }

  return [
    {
      state: {
        mode: "symbolic",
        step: 0,
        beforeLabel: formatMode(0o640),
        beforeSub: `0${formatOctal(0o640)}`,
        beforeTone: "dark",
        cmdLabel: "chmod u+x",
        cmdSub: ko ? "소유자 x 추가" : "add owner x",
        cmdTone: "active",
        ruleLabel: ko ? "지정 부류만 수정" : "Edit named class",
        ruleSub: ko ? "g, o 는 그대로" : "g, o untouched",
        ruleTone: "active",
        afterLabel: formatMode(m1),
        afterSub: `0${formatOctal(m1)}`,
        afterTone: "done",
        verdict: ko ? "u+x: 소유자 x 만 켜서 640 -> 740" : "u+x: sets owner x only, 640 -> 740",
        verdictTone: "done",
      },
      caption: ko
        ? "기호 모드 u+x 는 나머지 비트를 보존한 채 소유자 x 비트만 켠다."
        : "Symbolic u+x turns on owner x while preserving every other bit.",
    },
    {
      state: {
        mode: "symbolic",
        step: 1,
        beforeLabel: formatMode(m1),
        beforeSub: `0${formatOctal(m1)}`,
        beforeTone: "dark",
        cmdLabel: "chmod g-r,o=",
        cmdSub: ko ? "그룹 r 끄기, 그 밖 비우기" : "drop g r, clear o",
        cmdTone: "focus",
        ruleLabel: ko ? "쉼표로 연달아 적용" : "Chained clauses",
        ruleSub: ko ? "= 는 해당 자리 덮어쓰기" : "= replaces class",
        ruleTone: "focus",
        afterLabel: formatMode(m2),
        afterSub: `0${formatOctal(m2)}`,
        afterTone: "done",
        verdict: ko ? "g-r,o=: 그룹 r 끄고 그 밖 비워 700" : "g-r,o=: drops g r & clears o -> 700",
        verdictTone: "focus",
      },
      caption: ko
        ? "쉼표로 여러 절을 이어 쓰며, o= 처럼 권한을 비우면 그 부류 비트를 모두 끈다."
        : "Comma-separated clauses run in order; o= with nothing after clears other.",
    },
    {
      state: {
        mode: "symbolic",
        step: 2,
        beforeLabel: formatMode(0o444),
        beforeSub: `0${formatOctal(0o444)}`,
        beforeTone: "dark",
        cmdLabel: "chmod +w",
        cmdSub: ko ? "누구(u/g/o) 생략!" : "who omitted!",
        cmdTone: "danger",
        ruleLabel: "umask 0022",
        ruleSub: ko ? "g/o 의 w 가림" : "masks g/o w",
        ruleTone: "focus",
        afterLabel: formatMode(m3),
        afterSub: `0${formatOctal(m3)}`,
        afterTone: "focus",
        verdict: ko ? "생략 +w 는 umask 022 영향으로 644" : "Omitted +w respects umask 022 -> 644",
        verdictTone: "focus",
      },
      caption: ko
        ? "대상을 생략한 chmod +w 는 umask 영향을 받아 444 -> 644 가 된다."
        : "Without u/g/o/a, chmod +w respects umask 022, changing 444 to 644.",
    },
    {
      state: {
        mode: "symbolic",
        step: 3,
        beforeLabel: formatMode(0o444),
        beforeSub: `0${formatOctal(0o444)}`,
        beforeTone: "dark",
        cmdLabel: "chmod a+w",
        cmdSub: ko ? "a 를 명시함" : "explicit a",
        cmdTone: "done",
        ruleLabel: ko ? "umask 무시" : "ignores umask",
        ruleSub: ko ? "u, g, o 모두 적용" : "applies to u, g, o",
        ruleTone: "done",
        afterLabel: formatMode(m4),
        afterSub: `0${formatOctal(m4)}`,
        afterTone: "done",
        verdict: ko ? "a+w 는 umask 무시하고 444 -> 666" : "a+w ignores umask: 444 -> 666",
        verdictTone: "done",
      },
      caption: ko
        ? "a+w 처럼 대상을 명시하면 umask 를 따르지 않고 소유자, 그룹, 그 밖 모두에 w 를 켠다."
        : "Explicit a+w bypasses umask and sets write permission for all three classes.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<ChmodState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "8진수 754 풀기" : "Decode octal 754", frames: buildOctal(ko) },
    { label: ko ? "기호 모드와 생략 예외" : "Symbolic & omitted who", frames: buildSymbolic(ko) },
  ];
}

export function describe(s: ChmodState): string {
  if (s.mode === "octal") {
    return `octal step=${s.step} rwx=${s.cells.map((c) => c.rwx).join("|")}`;
  }
  return `symbolic step=${s.step} ${s.beforeSub} ${s.cmdLabel} -> ${s.afterSub}`;
}
