// 한 줄로 줄이기 (DSA-008). 바로 윗줄만 있으면 되는 까닭, 뒤에서부터 고치기, 앞에서부터 고치면 짐이 거듭 들어가는 모습.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ITEMS, LIMIT, bagTable } from "../knapsack-01/bag";
import { lineAfter, sweep, type Fix } from "./sweep";

export type RowState =
  | { view: "rows"; keep: "all" | "two" }
  | {
      view: "line";
      /** 줄의 값 */
      line: readonly number[];
      /** 지금 넣어 보는 짐. 없으면 -1 */
      item: number;
      /** 이번 짐으로 벌써 고친 칸 */
      fresh: readonly number[];
      /** 방금 고친 칸과 그러려고 본 칸. 없으면 -1 */
      wrote: number;
      read: number;
      /** 본 칸이 이번 짐으로 벌써 고친 칸인가 */
      twice: boolean;
      /** 마지막 칸의 답을 보이나: 하나씩일 때의 답인지, 얼마든지일 때의 답인지 */
      answer: "" | "once" | "many" | "wrong";
      /** 짐이 하나씩일 때의 답과 다른 칸 */
      wrong: readonly number[];
    };

export const BACK = sweep(ITEMS, LIMIT, true);
export const FRONT = sweep(ITEMS, LIMIT, false);
const ROWS = bagTable(ITEMS, LIMIT);

const all = (from: number) => Array.from({ length: LIMIT + 1 - from }, (_, i) => from + i);

export function scenarios(locale: Locale): Scenario<RowState>[] {
  const ko = locale === "ko";
  const f = (state: RowState, caption: string): Frame<RowState> => ({ state, caption });
  const fix = (run: readonly Fix[], n: number): RowState => {
    const x = run[n];
    return {
      view: "line",
      line: x.line,
      item: x.item,
      fresh: run
        .slice(0, n + 1)
        .filter((y) => y.item === x.item)
        .map((y) => y.room),
      wrote: x.room,
      read: x.read,
      twice: x.readIsNew,
      answer: "",
      wrong: [],
    };
  };
  /** 짐 하나를 다 훑은 뒤 */
  const done = (
    run: readonly Fix[],
    item: number,
    answer: "" | "once" | "many" | "wrong" = "",
  ): RowState => ({
    view: "line",
    line: lineAfter(run, item),
    item,
    fresh: all(ITEMS[item].weight),
    wrote: -1,
    read: -1,
    twice: false,
    answer,
    wrong:
      answer === "wrong" ? all(0).filter((c) => lineAfter(run, item)[c] !== ROWS[item + 1][c]) : [],
  });
  const still = (line: readonly number[], wrote: number, read: number): RowState => ({
    view: "line",
    line,
    item: 2,
    fresh: [],
    wrote,
    read,
    twice: false,
    answer: "",
    wrong: [],
  });
  return [
    {
      label: ko ? "바로 윗줄만 본다" : "Only the row above",
      frames: [
        f(
          { view: "rows", keep: "all" },
          ko
            ? "C 줄을 채울 때 보는 것은 바로 위 B 줄뿐입니다. 흐린 두 줄은 다시 보지 않습니다."
            : "Filling row C takes only row B, just above. The two faded rows are never read again.",
        ),
        f(
          { view: "rows", keep: "two" },
          ko
            ? "그러면 두 줄만 들면 됩니다. 아랫줄을 다 채우면 그것이 다음 짐의 윗줄이 됩니다."
            : "So two rows will do. Once the lower one is full, it is the upper row for the next item.",
        ),
        f(
          still(ROWS[2], -1, -1),
          ko
            ? "한 줄로도 됩니다. 뺄 때 볼 바로 위 칸이 곧 이 자리의 옛 값이니, 그 위에 덮어씁니다."
            : "One row can do it too. The cell above is just the old value here, so we overwrite it.",
        ),
        f(
          still(ROWS[2], 6, 2),
          ko
            ? "그런데 넣을 때는 왼쪽 칸도 봅니다. 그 칸이 아직 옛 값이어야 합니다. 어느 쪽부터 고칠까요?"
            : "But taking an item reads a cell to the left, and it must still be old. Which end first?",
        ),
      ],
    },
    {
      label: ko ? "뒤에서부터 고치면" : "From the back",
      frames: [
        f(
          fix(BACK, 0),
          ko
            ? "빈 줄에 A 를 뒤에서부터 넣어 봅니다. 6kg 칸은 4kg 칸의 옛 값 0 에 8 을 더합니다."
            : "We try A on the empty row, back to front. At 6 kg, the old 0 at 4 kg plus 8 is 8.",
        ),
        f(
          fix(BACK, 1),
          ko
            ? "5kg 칸은 3kg 칸을 봅니다. 왼쪽은 아직 손대지 않아 모두 옛 값입니다."
            : "5 kg reads 3 kg. Nothing on the left has been touched yet, so it is all old values.",
        ),
        f(
          done(BACK, 0),
          ko
            ? "2kg 까지 고쳤습니다. 표의 A 줄과 같습니다. A 는 어느 칸에도 한 번만 들어갔습니다."
            : "Down to 2 kg, all done. It matches row A of the table. No cell holds A more than once.",
        ),
        f(
          done(BACK, 1),
          ko
            ? "B 도 뒤에서부터 고치면 표의 B 줄이 됩니다."
            : "Do the same with B, back to front, and we get row B of the table.",
        ),
        f(
          done(BACK, 2, "once"),
          ko
            ? "C 까지 마치면 마지막 칸이 17 입니다. 표 전체를 쓴 답과 같습니다."
            : "After C, the last cell says 17, the same answer as with the whole table.",
        ),
      ],
    },
    {
      label: ko ? "앞에서부터 고치면" : "From the front",
      frames: [
        f(
          fix(FRONT, 0),
          ko
            ? "이번에는 A 를 앞에서부터 넣어 봅니다. 2kg 칸은 0kg 칸의 0 에 8 을 더해 8 입니다."
            : "Now we try A from the front. At 2 kg, the 0 at 0 kg plus 8 is 8.",
        ),
        f(
          fix(FRONT, 1),
          ko
            ? "3kg 칸은 1kg 칸의 0 을 봐서 8 입니다. 여기까지는 다를 것이 없습니다."
            : "3 kg reads the 0 at 1 kg, and gets 8. So far, no difference.",
        ),
        f(
          fix(FRONT, 2),
          ko
            ? "4kg 칸이 보는 2kg 칸은 방금 A 를 넣은 새 값입니다. 8 을 또 더해 16 이 됐습니다."
            : "4 kg reads 2 kg, but A has just gone in there. Adding 8 once more makes 16.",
        ),
        f(
          done(FRONT, 0, "wrong"),
          ko
            ? "끝까지 가면 24 입니다. 하나뿐인 A 를 세 번 넣었습니다. 4kg 부터는 모두 틀린 값입니다."
            : "At the end we have 24. That is A three times, and we only have one. From 4 kg on, all is wrong.",
        ),
        f(
          done(FRONT, 2, "many"),
          ko
            ? "B 와 C 까지 넣어도 24 입니다. 짐이 얼마든지라면 맞는 답입니다. 차례가 푸는 문제를 바꿉니다."
            : "After B and C too, it stays 24. With no end of each item, that is right. The direction decides.",
        ),
      ],
    },
  ];
}

export function describe(s: RowState): string {
  if (s.view === "rows") return `keep ${s.keep}`;
  return `${s.item < 0 ? "-" : ITEMS[s.item].name} | ${s.line.join(" ")} | wrote ${s.wrote} read ${s.read}${s.twice ? " (new)" : ""}${s.answer ? ` | ${s.answer}` : ""}`;
}
