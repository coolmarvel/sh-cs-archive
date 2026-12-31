// 한 줄 속에 숨은 반복 (DSA-011). 글을 이어 붙이는 일과 글의 길이를 묻는 일이 안에서 몇 글자를 옮기고 몇 칸을 세는지 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { number, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";

/** 두 글자짜리 조각들 */
export const PIECES: readonly string[] = ["AB", "CD", "EF", "GH", "IJ", "KL", "MN", "OP"];
/** 길이를 묻는 글. 맨 뒤의 0 은 글이 끝난다는 표시다 */
export const WORD: readonly string[] = ["H", "E", "L", "L", "O", "0"];

/** 붙일 때마다 새 자리에 처음부터 옮긴다 */
export interface JoinState {
  kind: "join";
  /** 이을 조각의 수 */
  count: number;
  /** 지금까지 붙인 조각의 수 */
  joined: number;
  done: boolean;
}
/** 조각을 모아 두었다가 한 번에 옮긴다 */
export interface OnceState {
  kind: "once";
  count: number;
  /** 새 자리를 잡았나 */
  room: boolean;
  /** 옮긴 조각의 수 */
  moved: number;
  done: boolean;
}
/** 글자를 볼 때마다 길이를 다시 묻는다 */
export interface AskState {
  kind: "ask";
  /** 길이를 물은 횟수 */
  asks: number;
  /** 한 번만 물을 때로 바꾼 모습 */
  once: boolean;
}
export type HiddenState = JoinState | OnceState | AskState;

/** 조각 k 개를 이었을 때의 글자 수 */
export const lengthAt = (k: number) => k * 2;
/** 붙일 때마다 새로 옮길 때, 조각 k 개까지 옮긴 글자 */
export const movedBy = (k: number) =>
  Array.from({ length: k }, (_, i) => lengthAt(i + 1)).reduce((a, b) => a + b, 0);

export const total = (s: HiddenState) =>
  s.kind === "join"
    ? movedBy(s.joined)
    : s.kind === "once"
      ? lengthAt(s.moved)
      : s.asks * WORD.length;

export function scenarios(locale: Locale): Scenario<HiddenState>[] {
  const ko = locale === "ko";
  const join = (joined: number, caption: string, done = false): Frame<HiddenState> => ({
    state: { kind: "join", count: 5, joined, done },
    caption,
  });
  const once = (more: Partial<OnceState>, caption: string): Frame<HiddenState> => ({
    state: { kind: "once", count: 5, room: true, moved: 0, done: false, ...more },
    caption,
  });
  const ask = (asks: number, caption: string, one = false): Frame<HiddenState> => ({
    state: { kind: "ask", asks, once: one },
    caption,
  });
  return [
    {
      label: ko ? "붙일 때마다 새로" : "A new copy each time",
      frames: [
        join(
          1,
          ko
            ? "조각 다섯을 하나의 글로 잇습니다. 첫 조각 AB 는 두 글자만 옮기면 됩니다."
            : "We join five pieces into one text. The first, AB, takes two letters to move.",
        ),
        join(
          2,
          ko
            ? "CD 를 붙이려고 더 큰 자리를 잡습니다. AB 부터 다시 옮겨 네 글자입니다."
            : "To add CD we take a larger place and start over from AB. That is four letters.",
        ),
        join(
          3,
          ko
            ? "EF 를 붙일 때도 처음부터 다시 옮깁니다. 파랑은 앞에서 이미 옮겼던 글자입니다."
            : "For EF it all starts over again. Blue letters are ones we had already moved before.",
        ),
        join(
          5,
          ko
            ? "다 이었습니다. 열 글자를 만드는 데 서른 글자를 옮겼습니다."
            : "All five are joined. To make ten letters we moved thirty.",
        ),
        join(
          5,
          ko
            ? "'붙인다' 는 한 줄이지만 그 안에서 글자를 옮기는 반복이 돌았습니다."
            : "Adding a piece is one line to write, but a loop that moves letters runs inside it.",
          true,
        ),
      ],
    },
    {
      label: ko ? "모아서 한 번에" : "All at once",
      frames: [
        once(
          { room: false },
          ko
            ? "이번에는 붙이지 않고 조각 다섯을 그대로 모아 둡니다. 아직 아무것도 옮기지 않았습니다."
            : "This time we do not join anything yet. The five pieces just wait, and nothing has moved.",
        ),
        once(
          {},
          ko
            ? "길이를 모두 더하면 10 입니다. 그만큼의 자리를 한 번에 잡습니다."
            : "Their lengths add up to 10, so we take a place of that size, once.",
        ),
        once(
          { moved: 3 },
          ko
            ? "앞에서부터 차례로 옮깁니다. 이미 옮긴 글자는 다시 건드리지 않습니다."
            : "We move the pieces in order. Letters already in place are never touched again.",
        ),
        once(
          { moved: 5, done: true },
          ko
            ? "열 글자를 옮겨 끝났습니다. 같은 글을 만드는 데 서른이 열로 줄었습니다."
            : "Ten letters moved and it is done. The same text took ten instead of thirty.",
        ),
      ],
    },
    {
      label: ko ? "길이를 매번 물으면" : "Asking for the length",
      frames: [
        ask(
          1,
          ko
            ? "HELLO 를 한 글자씩 봅니다. 끝인지 알려고 길이를 물으니 끝 표시까지 여섯 칸을 셉니다."
            : "We go through HELLO letter by letter. To know where it ends we ask for its length: six cells.",
        ),
        ask(
          2,
          ko
            ? "둘째 글자로 가기 전에 또 묻습니다. 길이는 그대로인데 처음부터 다시 셉니다."
            : "Before the second letter we ask again. The length has not changed, yet it is counted all over.",
        ),
        ask(
          6,
          ko
            ? "다섯 글자를 다 보고 끝이라는 답을 듣기까지 여섯 번 물었습니다. 모두 36칸입니다."
            : "By the time we hear that we are at the end, we have asked six times. That is 36 cells.",
        ),
        ask(
          1,
          ko
            ? "길이를 한 번만 묻고 적어 두면 됩니다. 36칸이 여섯 칸이 됩니다."
            : "Ask once and write the answer down. The 36 cells become six.",
          true,
        ),
      ],
    },
  ];
}

/** 끝 글자를 소리 내 읽을 때 받침이 있나: 엘, 엠, 엔, 아르(알) */
const wo = (piece: string) => `${piece} ${/[LMNR]$/.test(piece) ? "을" : "를"}`;

/** 직접 입력 (ADR-0024): 조각의 수 */
export const input = sceneInput({
  fields: [number({ label: { ko: "조각 수", en: "Pieces" }, start: "4", range: [2, 8] })],
  samples: [["2"], ["8"], ["6"]],
  frames: (locale, count): Frame<HiddenState>[] => {
    const ko = locale === "ko";
    const of = (joined: number, done = false): JoinState => ({ kind: "join", count, joined, done });
    return [
      {
        state: of(1),
        caption: ko
          ? `두 글자짜리 조각 ${count}개를 잇습니다. 첫 조각 ${PIECES[0]} 는 두 글자만 옮깁니다.`
          : `We join ${count} pieces of two letters each. The first, ${PIECES[0]}, takes two letters to move.`,
      },
      ...PIECES.slice(1, count).map((piece, i) => ({
        state: of(i + 2),
        caption: ko
          ? `${wo(piece)} 붙이며 ${lengthAt(i + 2)}글자를 옮깁니다. 지금까지 ${movedBy(i + 2)}글자입니다.`
          : `Adding ${piece} moves ${lengthAt(i + 2)} letters. That makes ${movedBy(i + 2)} so far.`,
      })),
      {
        state: of(count, true),
        caption: ko
          ? `${lengthAt(count)}글자를 만드는 데 ${movedBy(count)}글자를 옮겼습니다. 한 번에 옮기면 ${lengthAt(count)}글자입니다.`
          : `We moved ${movedBy(count)} letters to make ${lengthAt(count)}. Moving them all at once would take ${lengthAt(count)}.`,
      },
    ];
  },
});

export function describe(s: HiddenState): string {
  if (s.kind === "join")
    return `조각 ${s.joined}/${s.count} 붙임, 옮긴 글자 ${total(s)}${s.done ? ", 끝" : ""}`;
  if (s.kind === "once")
    return `모아 두기, ${s.room ? "자리를 잡음" : "아직 자리 없음"}, 옮긴 글자 ${total(s)}${s.done ? ", 끝" : ""}`;
  return `길이를 ${s.asks}번 물음, 센 칸 ${total(s)}${s.once ? ", 한 번만" : ""}`;
}
