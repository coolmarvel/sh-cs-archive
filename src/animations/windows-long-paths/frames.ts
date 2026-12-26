// 긴 경로와 260자 한도 (OS-003). 첫 시나리오는 안쪽이 그대로인 폴더를 점점 깊은 곳에 옮겨 놓고 길이를 센다.
// 둘째는 한도를 없애는 두 스위치와, 스위치 없이 지나가는 앞머리 \\?\ 를 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** MAX_PATH. 끝의 보이지 않는 NUL 까지 센 수다 */
export const LIMIT = 260;
/** 옮긴 폴더 안쪽의 길이: 폴더 이름들과 파일 이름 */
export const INSIDE = 230;
/** 둘째 시나리오에서 여는 경로의 길이 */
export const LONG = 293;

export const PLACES = {
  root: "C:\\src\\",
  work: "C:\\Users\\sh\\Documents\\work\\",
  year: "C:\\Users\\sh\\Documents\\work\\2026\\",
  short: "C:\\w\\",
} as const;

/** 윈도우가 세는 길이: 놓은 곳, 그 안쪽, 끝 표시 하나 */
export const counted = (place: string, inside = INSIDE) => place.length + inside + 1;

export interface LengthState {
  kind: "length";
  place: string;
  /** 디스크에 적힌 파일을 가리키는 중 */
  disk: boolean;
}

export interface SwitchState {
  kind: "switch";
  /** 컴퓨터의 스위치: 레지스트리의 LongPathsEnabled */
  computer: boolean;
  /** 프로그램이 긴 경로를 쓸 준비가 되었다고 밝혔나: longPathAware */
  program: boolean;
  /** 경로 앞에 \\?\ 를 붙였나 */
  prefix: boolean;
}

export type LongPathState = LengthState | SwitchState;

/** 이 상태에서 파일이 열리나 */
export function opens(s: LongPathState): boolean {
  if (s.kind === "length") return counted(s.place) <= LIMIT;
  return s.prefix || (s.computer && s.program) || LONG + 1 <= LIMIT;
}

export function scenarios(locale: Locale): Scenario<LongPathState>[] {
  const ko = locale === "ko";
  const length = (place: string, disk: boolean, caption: string): Frame<LongPathState> => ({
    state: { kind: "length", place, disk },
    caption,
  });
  const at = (
    computer: boolean,
    program: boolean,
    prefix: boolean,
    caption: string,
  ): Frame<LongPathState> => ({ state: { kind: "switch", computer, program, prefix }, caption });
  const n = (place: string) => counted(place);
  return [
    {
      label: ko ? "더 깊은 자리" : "A deeper place",
      frames: [
        length(
          PLACES.root,
          false,
          ko
            ? `놓은 곳 ${PLACES.root.length}자, 안쪽 ${INSIDE}자, 끝 표시 1자. 모두 ${n(PLACES.root)}자라 열립니다.`
            : `${PLACES.root.length} for the place, ${INSIDE} for what is inside, 1 for the end mark: ${n(PLACES.root)} in all. It opens.`,
        ),
        length(
          PLACES.work,
          false,
          ko
            ? `폴더를 통째로 옮겼습니다. 안쪽은 그대로인데 ${n(PLACES.work)}자가 되었습니다.`
            : `The whole folder is moved. Nothing inside has changed, yet the path now counts ${n(PLACES.work)}.`,
        ),
        length(
          PLACES.year,
          false,
          ko
            ? `한 단계 더 깊이 옮기니 ${n(PLACES.year)}자입니다. ${LIMIT}을 넘어 열리지 않습니다.`
            : `One folder deeper it counts ${n(PLACES.year)}. That is more than ${LIMIT}, and it does not open.`,
        ),
        length(
          PLACES.year,
          true,
          ko
            ? "파일은 디스크에 멀쩡히 있습니다. 막은 것은 경로를 받는 쪽의 한도입니다."
            : "The file is still on the disk, unharmed. What stops us is the limit of those who take the path.",
        ),
        length(
          PLACES.short,
          false,
          ko
            ? `짧은 곳으로 옮기니 ${n(PLACES.short)}자입니다. 가장 쉬운 해결은 얕은 곳에 두는 것입니다.`
            : `Moved to a short place it counts ${n(PLACES.short)}. The easiest cure is to keep things near the root.`,
        ),
      ],
    },
    {
      label: ko ? "스위치 둘" : "Two switches",
      frames: [
        at(
          false,
          false,
          false,
          ko
            ? `${LONG}자짜리 경로입니다. 스위치가 둘 다 꺼져 있으면 ${LIMIT}에서 막힙니다.`
            : `This path has ${LONG} characters. With both switches off it is stopped at ${LIMIT}.`,
        ),
        at(
          true,
          false,
          false,
          ko
            ? "컴퓨터의 스위치만 켰습니다. 프로그램이 준비되지 않아 그대로 막힙니다."
            : "Only the switch of the computer is on. The program is not ready, so nothing changes.",
        ),
        at(
          false,
          true,
          false,
          ko
            ? "이번에는 프로그램만 준비되었습니다. 컴퓨터가 꺼 두어 역시 막힙니다."
            : "Now only the program is ready. The computer has it switched off, so it is stopped again.",
        ),
        at(
          true,
          true,
          false,
          ko
            ? "둘 다 켜졌습니다. 이제 이 프로그램에는 260이라는 한도가 없습니다."
            : "Both are on. For this program the limit of 260 is gone.",
        ),
        at(
          false,
          false,
          true,
          ko
            ? "앞머리를 붙이면 스위치 없이도 열립니다. 대신 이미 다듬은 완전한 경로여야 합니다."
            : "With the prefix it opens without any switch, but the path must be complete and already tidy.",
        ),
      ],
    },
  ];
}

export function describe(s: LongPathState): string {
  const result = opens(s) ? "opens" : "blocked";
  if (s.kind === "length")
    return `length ${counted(s.place)} of ${LIMIT} at ${s.place}: ${result}${s.disk ? "; still on disk" : ""}`;
  return `path of ${LONG}; LongPathsEnabled ${s.computer ? 1 : 0}; longPathAware ${s.program ? "yes" : "no"}; prefix ${s.prefix ? "yes" : "no"}: ${result}`;
}
