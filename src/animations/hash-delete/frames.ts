// 열린 주소법에서 지우기 (DSA-006). 그냥 비우기, 지움 표시 남기기, 뒤의 키를 당겨 메우기를 같은 표에서 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { entryOf, sumOf } from "../hash-table-slots/hash";
import { GONE, add, flatOf, look, mark, pullBack, wipe, type Flat } from "../open-addressing/flat";

export const SLOTS = 8;
export const KEYS = ["pear", "kiwi", "fig", "plum", "lime"] as const;

export interface DeleteState {
  flat: Flat;
  /** 찾거나 넣거나 살피는 키 */
  key: string | null;
  path: readonly number[];
  result: "put" | "found" | "none" | "wrong" | null;
  /** 메워야 할 빈 자리 */
  hole: number | null;
  /** 당길지 살핀 결과 */
  pull: "stay" | "moved" | "end" | null;
}

export function scenarios(locale: Locale): Scenario<DeleteState>[] {
  const ko = locale === "ko";
  const f = (flat: Flat, s: Partial<DeleteState>, caption: string): Frame<DeleteState> => ({
    state: { flat, key: null, path: [], result: null, hole: null, pull: null, ...s },
    caption,
  });
  const full = flatOf(KEYS, SLOTS);
  const wiped = wipe(full, "plum");
  const marked = mark(full, "plum");
  const reused = add(marked, entryOf("olive"));
  const worn = ["fig", "pear", "kiwi"].reduce(mark, reused);
  const pulls = pullBack(full, "plum");
  return [
    {
      label: ko ? "그냥 비우기" : "Just emptying",
      frames: [
        f(
          full,
          { key: "lime", path: look(full, "lime").path, result: "found" },
          ko
            ? "lime 의 제 칸은 7번입니다. 7번과 0번이 차 있어 1번까지 밀려나 있습니다."
            : "The own cell of lime is 7. Cells 7 and 0 were taken, so it was pushed on to cell 1.",
        ),
        f(
          wiped,
          { hole: 7 },
          ko
            ? "이제 plum 을 지웁니다. 7번 칸을 그냥 비웠습니다."
            : "Now plum is deleted. Cell 7 was simply emptied.",
        ),
        f(
          wiped,
          { key: "lime", path: look(wiped, "lime").path, result: "none", hole: 7 },
          ko
            ? "lime 을 찾습니다. 제 칸인 7번이 비었으니 거기서 멈추고 없다고 답합니다."
            : "We look for lime. Its own cell, number 7, is empty, so the search stops: not here.",
        ),
        f(
          wiped,
          { key: "lime", path: look(wiped, "lime").path, result: "wrong", hole: 7 },
          ko
            ? "틀렸습니다. lime 은 1번에 그대로 있습니다. 거기까지 가는 길이 끊긴 것입니다."
            : "That is wrong. lime is still in cell 1. Only the path leading there was cut.",
        ),
      ],
    },
    {
      label: ko ? "표시 남기기" : "Leaving a mark",
      frames: [
        f(
          marked,
          {},
          ko
            ? "이번에는 7번에 지웠다는 표시를 남깁니다. 비었다가 아니라 지나가라는 뜻입니다."
            : "This time cell 7 gets a mark: deleted. It does not mean empty. It means keep going.",
        ),
        f(
          marked,
          { key: "lime", path: look(marked, "lime").path, result: "found" },
          ko
            ? "lime 을 찾으면 표시를 지나 0번, 1번으로 이어 갑니다. 이제 찾습니다."
            : "The search for lime passes the mark and goes on to cells 0 and 1. Now it is found.",
        ),
        f(
          reused,
          { key: "olive", path: look(marked, "olive").path, result: "put" },
          ko
            ? "olive 를 넣습니다. 2번까지 보아 없는 키임을 확인하고, 표시가 있던 7번에 넣습니다."
            : "olive goes in. Looking as far as cell 2 shows it is new, so it takes the marked cell 7.",
        ),
        f(
          worn,
          { key: "plum", path: look(worn, "plum").path, result: "none" },
          ko
            ? "셋을 더 지웠습니다. 키는 둘뿐인데 plum 이 없음을 알려고 다섯 칸을 봅니다."
            : "Three more were deleted. Just two keys are left, yet missing plum takes five looks.",
        ),
      ],
    },
    {
      label: ko ? "당겨 메우기" : "Pulling back",
      frames: [
        f(
          wiped,
          { hole: 7 },
          ko
            ? "표시 없이 지우는 방법도 있습니다. 7번을 비우고, 바로 뒤의 칸부터 살핍니다."
            : "There is also a way without marks. Empty cell 7, then check the cells right after it.",
        ),
        f(
          pulls[0].after,
          { key: "pear", path: [0], hole: 7, pull: "stay" },
          ko
            ? "0번의 pear 는 제 칸이 0번입니다. 7번으로 당기면 찾을 수 없으니 그대로 둡니다."
            : "pear in cell 0 belongs there. Moved to cell 7 it could never be found, so it stays.",
        ),
        f(
          pulls[1].after,
          { key: "lime", path: [1], hole: 1, pull: "moved" },
          ko
            ? "1번의 lime 은 제 칸이 7번입니다. 빈 7번으로 당깁니다. 이제 1번이 비었습니다."
            : "lime in cell 1 belongs to cell 7. It moves back there, which leaves cell 1 empty.",
        ),
        f(
          pulls[1].after,
          { path: [2], hole: 1, pull: "end" },
          ko
            ? "다음 2번은 비어 있으니 끝입니다. 표시도 남지 않고 어느 길도 끊기지 않았습니다."
            : "The next cell, 2, is empty, so we are done. No mark is left and no path is cut.",
        ),
      ],
    },
  ];
}

export function describe(s: DeleteState): string {
  const cells = s.flat
    .map((c, i) => (c === null ? null : c === GONE ? `${i} deleted` : `${i} ${c.key}`))
    .filter(Boolean)
    .join(", ");
  const key = s.key ? `, ${s.key} belongs to ${sumOf(s.key) % s.flat.length}` : "";
  return `${cells}${key}${s.path.length ? `, looked at ${s.path.join(" ")}` : ""}${s.result ? `, ${s.result}` : ""}${s.pull ? `, ${s.pull}` : ""}`;
}
