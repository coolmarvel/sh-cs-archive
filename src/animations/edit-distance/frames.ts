// 편집 거리 (DSA-008). 같은 자리끼리 견줄 때와 한 자리 당길 때, 앞 글자들의 답으로 채우는 표, 거꾸로 읽어 찾는 고친 일.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { FROM, TO, distanceTable, edits, type Op } from "./edit";

export type Spot = readonly [number, number];

export type EditState =
  | {
      view: "line";
      /** 두 글을 어떻게 맞춰 놓았나 */
      align: "same" | "shifted";
      /** 견준 결과를 보이나 */
      judged: boolean;
      /** 끝에 N 을 넣었나 */
      inserted: boolean;
    }
  | {
      view: "table";
      /** 채운 칸. "edge" 면 첫 줄과 첫 칸만, "rest" 면 마지막 칸만 빼고 모두 */
      filled: "edge" | "rest" | "all" | readonly Spot[];
      wrote: readonly Spot[];
      /** 셈하려고 본 칸 */
      read: readonly Spot[];
    }
  | {
      view: "trace";
      at: Spot;
      been: readonly Spot[];
      /** 알아낸 일. 앞 글자의 것부터 */
      found: readonly { op: Op; letter: string }[];
    };

export const TABLE = distanceTable(FROM, TO);
const STEPS = edits(FROM, TO);

export function scenarios(locale: Locale): Scenario<EditState>[] {
  const ko = locale === "ko";
  const f = (state: EditState, caption: string): Frame<EditState> => ({ state, caption });
  const table = (
    filled: "edge" | "rest" | "all" | readonly Spot[],
    wrote: readonly Spot[] = [],
    read: readonly Spot[] = [],
  ): EditState => ({ view: "table", filled, wrote, read });
  /** 뒤에서부터 n 걸음을 알아낸 모습 */
  const back = (n: number): EditState => {
    const known = STEPS.slice(STEPS.length - n);
    const at = n < STEPS.length ? STEPS[STEPS.length - 1 - n].at : ([0, 0] as const);
    return {
      view: "trace",
      at,
      been: known.map((s) => s.at),
      found: known.map(({ op, letter }) => ({ op, letter })),
    };
  };
  return [
    {
      label: ko ? "자리마다 견주면" : "Place by place",
      frames: [
        f(
          { view: "line", align: "same", judged: false, inserted: false },
          ko
            ? "위의 FLAW 를 아래의 LAWN 으로 고칩니다. 한 번에 한 글자를 지우거나 넣거나 바꿉니다."
            : "Let's turn FLAW into LAWN. One edit deletes, inserts or replaces a single letter.",
        ),
        f(
          { view: "line", align: "same", judged: true, inserted: false },
          ko
            ? "같은 자리끼리 견주면 네 자리가 모두 다릅니다. 하나씩 바꾸면 네 번입니다."
            : "Compared place by place, all four differ. Replacing each one takes four edits.",
        ),
        f(
          { view: "line", align: "shifted", judged: true, inserted: false },
          ko
            ? "F 를 지우고 한 자리 당겨 봅니다. L, A, W 가 그대로 맞습니다."
            : "Delete the F and shift the rest by one place. L, A and W line up as they are.",
        ),
        f(
          { view: "line", align: "shifted", judged: true, inserted: true },
          ko
            ? "끝에 N 을 넣으면 끝입니다. 두 번이면 됩니다. 이 가장 적은 횟수가 편집 거리입니다."
            : "Insert an N at the end and we are done, in two edits. That least number is the distance.",
        ),
      ],
    },
    {
      label: ko ? "표로 채우면" : "Filling the table",
      frames: [
        f(
          table("edge", [
            ...TABLE[0].map((_, c) => [0, c] as const),
            ...TABLE.slice(1).map((_, r) => [r + 1, 0] as const),
          ]),
          ko
            ? "칸마다 왼쪽 글을 위쪽 글로 고치는 가장 적은 횟수를 적습니다. 빈 글과는 글자 수만큼입니다."
            : "Each cell: the fewest edits from the text on the left to the one above. Against empty, its length.",
        ),
        f(
          table(
            [[1, 1]],
            [[1, 1]],
            [
              [0, 0],
              [0, 1],
              [1, 0],
            ],
          ),
          ko
            ? "F 를 L 로 고칩니다. 끝 글자가 다르니 파란 칸 0, 1, 1 가운데 작은 0 에 1 을 더합니다."
            : "F to L. The last letters differ, so we take the least of the blue 0, 1 and 1, plus one.",
        ),
        f(
          table(
            [
              [1, 1],
              [2, 1],
            ],
            [[2, 1]],
            [[1, 0]],
          ),
          ko
            ? "FL 을 L 로 고칩니다. 끝 글자가 L 로 같으니 왼쪽 위 칸의 1 을 그대로 씁니다."
            : "FL to L. The last letters are both L, so we copy the 1 from the upper left.",
        ),
        f(
          table("rest", [
            [3, 2],
            [4, 3],
          ]),
          ko
            ? "나머지도 두 규칙으로 채웁니다. A 와 A, W 와 W 도 같은 글자라 1 이 그대로 내려옵니다."
            : "The same two rules fill the rest. A meets A and W meets W, so the 1 comes down unchanged.",
        ),
        f(
          table(
            "all",
            [[4, 4]],
            [
              [3, 3],
              [3, 4],
              [4, 3],
            ],
          ),
          ko
            ? "마지막 칸은 W 와 N 이 달라 2, 3, 1 을 견줍니다. 1 에 1 을 더한 2 가 편집 거리입니다."
            : "In the last cell W and N differ. Of 2, 3 and 1 we take the 1, plus one: a distance of 2.",
        ),
      ],
    },
    {
      label: ko ? "거꾸로 읽으면" : "Reading backwards",
      frames: [
        f(
          back(0),
          ko
            ? "무엇을 고쳤는지 찾으려면 답 2 에서 거꾸로 갑니다. W 와 N 은 다른 글자입니다."
            : "To see which edits were made, we go back from the 2. W and N are different letters.",
        ),
        f(
          back(1),
          ko
            ? "왼쪽 칸의 1 에 1 을 더한 값이었습니다. 왼쪽으로 가면 N 을 넣었다는 뜻입니다."
            : "It was the 1 on the left plus one. A move to the left means that N was inserted.",
        ),
        f(
          back(4),
          ko
            ? "W, A, L 은 글자가 같아 왼쪽 위로 세 번 갑니다. 고친 것이 없습니다."
            : "W, A and L match, so we move to the upper left three times. No edits there.",
        ),
        f(
          back(5),
          ko
            ? "위로 가면 지웠다는 뜻이라 F 를 지웠습니다. 앞에서부터 읽으면 고칠 차례가 나옵니다."
            : "A move up means a deletion: the F. Read from the front, these are the edits in order.",
        ),
      ],
    },
  ];
}

export function describe(s: EditState): string {
  if (s.view === "line")
    return `${FROM} -> ${TO} | ${s.align}${s.judged ? " judged" : ""}${s.inserted ? " +N" : ""}`;
  if (s.view === "table")
    return `wrote ${s.wrote.map(([r, c]) => `${r},${c}=${TABLE[r][c]}`).join(" ")} | read ${s.read.map(([r, c]) => TABLE[r][c]).join(",") || "-"}`;
  return `at ${s.at.join(",")} | ${s.found.map((x) => `${x.op} ${x.letter}`).join(", ") || "-"}`;
}
