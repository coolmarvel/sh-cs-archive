// 레드블랙 트리에 넣기 (DSA-009). 빨강으로 넣고, 빨강이 겹치면 삼촌의 색을 보고 고친다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { inOrder, spotsOf, type Node, type Spot } from "../bst-find-and-insert/tree";
import { blackCounts, broken, grow, insertSteps } from "../red-black-rules/red-black";

export interface InsertState {
  spots: readonly Spot[];
  columns: readonly string[];
  /** 이번에 넣은 노드 */
  fresh: string | null;
  /** 삼촌: 노드이거나 빈자리 */
  uncle: string | null;
  uncleGap: { column: string; depth: number; parent: string } | null;
  /** 빨강이 겹친 두 노드 */
  clash: readonly string[];
  /** 빈자리까지의 검정 수. 모두 같을 때만 적는다 */
  blacks: number | null;
  ok: boolean;
}

/** 빨강 아래에 빨강이 있으면 그 둘의 이름표 */
export const clashOf = (spots: readonly Spot[]): string[] =>
  spots.flatMap((x) => {
    const parent = spots.find((p) => p.id === x.parent);
    return x.color === "red" && parent?.color === "red" ? [parent.id, x.id] : [];
  });

export function scenarios(locale: Locale): Scenario<InsertState>[] {
  const ko = locale === "ko";
  const frame = (
    columns: readonly string[],
    t: Node,
    s: Partial<InsertState>,
    caption: string,
  ): Frame<InsertState> => {
    const counts = new Set(blackCounts(t));
    return {
      state: {
        spots: spotsOf(t),
        columns,
        fresh: null,
        uncle: null,
        uncleGap: null,
        clash: clashOf(spotsOf(t)),
        blacks: counts.size === 1 ? [...counts][0] : null,
        ok: broken(t).length === 0,
        ...s,
      },
      caption,
    };
  };
  const ids = (t: Node, gap = false) => [...(gap ? ["gap"] : []), ...inOrder(t).map((n) => n.id)];

  const two = grow(10, 20);
  const [put30, raise30, paint30] = insertSteps(two, 30).map((x) => x.tree);
  const c1 = ids(paint30, true);
  const three = paint30;
  const [put40, recolor40, root40] = insertSteps(three, 40).map((x) => x.tree);
  const c2 = ids(root40);
  const four = root40;
  const [put35, turn35, raise35, paint35] = insertSteps(four, 35).map((x) => x.tree);
  const five = ids(paint35);
  const c3 = [five[0], five[1], "gap", ...five.slice(2)];
  return [
    {
      label: ko ? "삼촌이 검정이면 돌린다" : "Black uncle: rotate",
      frames: [
        frame(
          c1,
          two,
          { fresh: "n20" },
          ko
            ? "10 다음에 20 을 넣었습니다. 새 노드는 빨강이라 검정 수가 그대로입니다."
            : "20 went in after 10. A new node is red, so the black counts stay the same.",
        ),
        frame(
          c1,
          put30,
          {
            fresh: "n30",
            uncleGap: { column: "gap", depth: 1, parent: "n10" },
          },
          ko
            ? "30 을 넣자 빨강 아래에 빨강입니다. 부모의 형제, 곧 삼촌은 빈자리라 검정입니다."
            : "30 goes in, and a red is below a red. Its uncle, the parent's sibling, is empty: black.",
        ),
        frame(
          c1,
          raise30,
          { fresh: "n30" },
          ko
            ? "삼촌이 검정이면 돌립니다. 부모 20 이 올라가고 할아버지 10 이 내려갑니다."
            : "With a black uncle, rotate. The parent 20 goes up and the grandparent 10 goes down.",
        ),
        frame(
          c1,
          paint30,
          { fresh: "n30" },
          ko
            ? "둘의 색을 맞바꾸면 끝입니다. 빈자리까지의 검정은 전과 같이 하나씩입니다."
            : "Swap the colors of those two, and it is done. Every way down has one black, as before.",
        ),
      ],
    },
    {
      label: ko ? "삼촌이 빨강이면 칠한다" : "Red uncle: recolor",
      frames: [
        frame(
          c2,
          three,
          {},
          ko
            ? "방금 만든 나무에 40 을 넣겠습니다."
            : "Now 40 is to go into the tree we have just made.",
        ),
        frame(
          c2,
          put40,
          { fresh: "n40", uncle: "n10" },
          ko
            ? "또 빨강이 겹쳤습니다. 이번에는 삼촌 10 이 빨강입니다."
            : "Red below red again. But this time the uncle, 10, is red.",
        ),
        frame(
          c2,
          recolor40,
          { fresh: "n40", uncle: "n10" },
          ko
            ? "부모와 삼촌을 검정으로, 할아버지 20 을 빨강으로 칠합니다. 돌리지는 않습니다."
            : "Paint the parent and the uncle black and the grandparent 20 red. No rotation at all.",
        ),
        frame(
          c2,
          root40,
          { fresh: "n40" },
          ko
            ? "20 은 맨 위라 검정으로 되돌립니다. 모든 길에 검정이 하나씩 늘어 수가 여전히 같습니다."
            : "20 is the top, so it turns black again. Every way gains one black, and they still agree.",
        ),
      ],
    },
    {
      label: ko ? "꺾였으면 두 번 돌린다" : "Bent: rotate twice",
      frames: [
        frame(
          c3,
          put35,
          {
            fresh: "n35",
            uncleGap: { column: "gap", depth: 2, parent: "n30" },
          },
          ko
            ? "35 를 넣었습니다. 삼촌은 빈자리, 곧 검정입니다. 그런데 줄이 안쪽으로 꺾였습니다."
            : "35 goes in. Its uncle is an empty place, so black. But the line has a bend in it.",
        ),
        frame(
          c3,
          turn35,
          { fresh: "n35" },
          ko
            ? "먼저 35 를 40 위로 올려 줄을 폅니다. 빨강은 아직 겹쳐 있습니다."
            : "First raise 35 above 40 to straighten the line. The two reds are still together.",
        ),
        frame(
          c3,
          raise35,
          { fresh: "n35" },
          ko ? "그다음 35 를 30 위로 올립니다." : "Then raise 35 above 30.",
        ),
        frame(
          c3,
          paint35,
          { fresh: "n35" },
          ko
            ? "35 는 검정, 30 은 빨강으로 맞바꿉니다. 다섯 개를 넣었고 높이는 3 입니다."
            : "Swap colors: 35 black, 30 red. Five values are in, and the height is 3.",
        ),
      ],
    },
  ];
}

export function describe(s: InsertState): string {
  const colors = s.spots.map((x) => `${x.key} ${x.color}`).join(", ");
  return `${colors}; new ${s.fresh?.slice(1) ?? "-"}; uncle ${s.uncle?.slice(1) ?? (s.uncleGap ? "empty" : "-")}; reds together ${s.clash.map((x) => x.slice(1)).join(" ") || "none"}; ${s.ok ? "rules kept" : "being repaired"}`;
}
