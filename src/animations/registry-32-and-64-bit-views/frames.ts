// 32비트 보기와 64비트 보기 (OS-008). 첫 시나리오는 32비트 설치 프로그램이 적은 키를 64비트 도구가 못 찾는 까닭,
// 둘째는 둘로 갈라지는 키와 함께 쓰는 키를 하나씩 견준다. 경로를 바꾸는 규칙은 resolve 하나가 정한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Bits = 32 | 64;

/** 갈라지거나 함께 쓰는 키의 앞부분. 긴 것이 먼저 맞는다 (윈도우 7 이후의 표에서 장면에 쓰는 것만) */
const RULES: readonly { prefix: string; real: string | null }[] = [
  {
    prefix: "HKLM\\SOFTWARE\\Classes\\CLSID",
    real: "HKLM\\SOFTWARE\\Classes\\WOW6432Node\\CLSID",
  },
  { prefix: "HKLM\\SOFTWARE\\Classes", real: null },
  { prefix: "HKLM\\SOFTWARE", real: "HKLM\\SOFTWARE\\WOW6432Node" },
];

/** 어느 보기로 여느냐에 따라 실제로 닿는 자리 */
export function resolve(path: string, view: Bits): string {
  if (view === 64) return path;
  const low = path.toLowerCase();
  const rule = RULES.find(({ prefix }) => {
    const p = prefix.toLowerCase();
    return low === p || low.startsWith(`${p}\\`);
  });
  return rule?.real ? rule.real + path.slice(rule.prefix.length) : path;
}

export const NAME = "HKLM\\SOFTWARE\\App";
export const REAL = { 32: resolve(NAME, 32), 64: resolve(NAME, 64) } as const;

export interface FindState {
  kind: "find";
  /** 이번에 여는 프로그램과 고른 보기 */
  who: Bits | null;
  view: Bits;
  act: "ask" | "write" | "read";
  /** 값이 적힌 실제 자리 */
  written: readonly string[];
}

export interface SplitState {
  kind: "split";
  /** 지금까지 살펴본 줄 수 */
  shown: number;
}

export type ViewState = FindState | SplitState;

/** 이번에 연 자리에 값이 있나 */
export const found = (s: FindState) => s.written.includes(resolve(NAME, s.view));

/** 둘째 시나리오에서 살펴보는 이름 다섯 */
export const NAMES: readonly string[] = [
  "HKLM\\SOFTWARE\\App",
  "HKCU\\Software\\App",
  "HKLM\\SYSTEM\\Setup",
  "HKLM\\SOFTWARE\\Classes\\.abc",
  "HKLM\\SOFTWARE\\Classes\\CLSID",
];
export const isSplit = (path: string) => resolve(path, 32) !== resolve(path, 64);

export function scenarios(locale: Locale): Scenario<ViewState>[] {
  const ko = locale === "ko";
  const find = (
    who: Bits | null,
    view: Bits,
    act: FindState["act"],
    written: readonly string[],
    caption: string,
  ): Frame<ViewState> => ({ state: { kind: "find", who, view, act, written }, caption });
  const split = (shown: number, caption: string): Frame<ViewState> => ({
    state: { kind: "split", shown },
    caption,
  });
  const done = [REAL[32]];
  return [
    {
      label: ko ? "안 보이는 키" : "The key that is not there",
      frames: [
        find(
          32,
          32,
          "ask",
          [],
          ko
            ? "32비트 설치 프로그램이 HKLM\\SOFTWARE\\App 에 설정을 적으려고 합니다."
            : "A 32-bit setup program wants to write its settings into HKLM\\SOFTWARE\\App.",
        ),
        find(
          32,
          32,
          "write",
          done,
          ko
            ? "윈도우가 중간에서 WOW6432Node 아래로 돌려 적습니다. 프로그램은 모릅니다."
            : "Windows steps in and writes it below WOW6432Node. The program does not notice.",
        ),
        find(
          32,
          32,
          "read",
          done,
          ko
            ? "32비트 프로그램이 같은 이름으로 읽습니다. 또 돌려지므로 적은 값이 나옵니다."
            : "A 32-bit program reads the same name. It is sent the same way and finds the value.",
        ),
        find(
          64,
          64,
          "read",
          done,
          ko
            ? "64비트 도구가 같은 이름을 열면 이름 그대로의 자리로 갑니다. 거기에는 없습니다."
            : "A 64-bit tool opens the same name and lands exactly there. Nothing is found.",
        ),
        find(
          64,
          32,
          "read",
          done,
          ko
            ? "64비트 도구도 32비트 보기를 고르면 찾습니다. reg 명령에서는 /reg:32 입니다."
            : "The 64-bit tool finds it once it picks the 32-bit view. For reg that is /reg:32.",
        ),
      ],
    },
    {
      label: ko ? "갈라지는 키, 하나인 키" : "Split or shared",
      frames: [
        split(
          1,
          ko
            ? "갈라지는 대표는 HKLM\\SOFTWARE 입니다. 32비트 프로그램만 돌려집니다."
            : "The main key that is split is HKLM\\SOFTWARE. Only 32-bit programs are redirected.",
        ),
        split(
          2,
          ko
            ? "HKCU\\Software 는 하나뿐입니다. 두 종류의 프로그램이 같은 키를 봅니다."
            : "HKCU\\Software exists once. Both kinds of programs see the same key.",
        ),
        split(
          3,
          ko
            ? "HKLM\\SYSTEM 도 하나입니다. 갈라지는 것은 SOFTWARE 쪽의 일입니다."
            : "HKLM\\SYSTEM exists once as well. The split concerns SOFTWARE.",
        ),
        split(
          4,
          ko
            ? "SOFTWARE 아래라고 다 갈라지지는 않습니다. Classes 의 확장자는 함께 씁니다."
            : "Not everything below SOFTWARE is split. The extensions in Classes are shared.",
        ),
        split(
          5,
          ko
            ? "그런데 Classes 안의 CLSID 는 다시 갈라집니다. 외우지 말고 문서의 표에서 찾습니다."
            : "Inside Classes, CLSID is split again. Do not memorize it: look it up in the official table.",
        ),
      ],
    },
  ];
}

export function describe(s: ViewState): string {
  if (s.kind === "split") {
    return NAMES.slice(0, s.shown)
      .map((n) => `${n}: ${isSplit(n) ? `32-bit programs reach ${resolve(n, 32)}` : "shared"}`)
      .join("; ");
  }
  const where = resolve(NAME, s.view);
  if (s.act === "ask") return `a ${s.who}-bit program asks for ${NAME}`;
  const result = s.act === "write" ? "written" : found(s) ? "found" : "not there";
  return `a ${s.who}-bit program opens ${NAME} in the ${s.view}-bit view: ${where}, ${result}`;
}
