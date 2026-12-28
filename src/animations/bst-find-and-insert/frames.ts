// 찾기와 넣기 (DSA-009). 견줄 때마다 한쪽을 버리며 내려가고, 멈춘 빈자리에 새 값을 잇는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { build, inOrder, insert, node, pathTo, spotsOf, type Node, type Spot } from "./tree";

export const TREE = build(50, 30, 70, 20, 40, 60, 80);
/** 60 이 50 의 왼쪽 아래에 잘못 달린 나무 */
export const BROKEN = node(50, node(30, node(20), node(60)), node(70));

export interface FindState {
  target: number;
  spots: readonly Spot[];
  /** 왼쪽부터 놓을 차례 */
  columns: readonly string[];
  /** 지금까지 견준 노드 */
  seen: readonly string[];
  /** 보지 않고 버린 노드 */
  dropped: readonly string[];
  /** 찾다가 멈춘 빈자리 */
  empty: { column: string; depth: number; parent: string } | null;
  result: "searching" | "found" | "missing" | "added" | "lost";
}

/** 견준 노드가 steps 개일 때 버린 것들 */
export function droppedAfter(t: Node, target: number, steps: number): string[] {
  return pathTo(t, target)
    .slice(0, steps)
    .filter((n) => n.key !== target)
    .flatMap((n) => inOrder(target < n.key ? n.right : n.left).map((x) => x.id));
}

export function scenarios(locale: Locale): Scenario<FindState>[] {
  const ko = locale === "ko";
  const step = (
    t: Node,
    target: number,
    steps: number,
    columns: readonly string[],
    result: FindState["result"],
    caption: string,
    empty: FindState["empty"] = null,
  ): Frame<FindState> => ({
    state: {
      target,
      spots: spotsOf(t),
      columns,
      seen: pathTo(t, target)
        .slice(0, steps)
        .map((n) => n.id),
      dropped: droppedAfter(t, target, steps),
      empty,
      result,
    },
    caption,
  });
  const seven = inOrder(TREE).map((n) => n.id);
  const grown = insert(TREE, 65);
  const eight = inOrder(grown).map((n) => n.id);
  const hole = { column: "n65", depth: 3, parent: "n60" };
  const wrong = inOrder(BROKEN).map((n) => n.id);
  const wrongFive = [...wrong.slice(0, 4), "gap", ...wrong.slice(4)];
  return [
    {
      label: ko ? "60 찾기" : "Finding 60",
      frames: [
        step(
          TREE,
          60,
          0,
          seven,
          "searching",
          ko
            ? "어느 노드든 왼쪽 아래는 모두 작고 오른쪽 아래는 모두 큽니다. 여기서 60 을 찾습니다."
            : "All below left of a node is less, all below right is greater. We look for 60 in this tree.",
        ),
        step(
          TREE,
          60,
          1,
          seven,
          "searching",
          ko
            ? "맨 위의 50 과 견줍니다. 60 이 크니 오른쪽입니다. 왼쪽의 셋은 볼 것도 없습니다."
            : "Compare with 50 at the top. 60 is greater, so go right. The three on the left are out.",
        ),
        step(
          TREE,
          60,
          2,
          seven,
          "searching",
          ko
            ? "70 보다는 작으니 왼쪽으로 갑니다. 80 도 버립니다."
            : "It is less than 70, so go left. Now 80 is out as well.",
        ),
        step(
          TREE,
          60,
          3,
          seven,
          "found",
          ko
            ? "60 을 찾았습니다. 일곱 개 가운데 세 개만 보았습니다."
            : "There is 60, found by looking at only three of seven.",
        ),
      ],
    },
    {
      label: ko ? "65 넣기" : "Inserting 65",
      frames: [
        step(
          TREE,
          65,
          0,
          eight,
          "searching",
          ko
            ? "65 를 넣으려고 합니다. 넣을 자리를 알려고 먼저 65 를 찾아봅니다."
            : "65 is to go in. To learn where, we first look for 65.",
        ),
        step(
          TREE,
          65,
          3,
          eight,
          "searching",
          ko
            ? "50 보다 커서 오른쪽, 70 보다 작아서 왼쪽, 60 까지 왔습니다."
            : "Greater than 50, so right. Less than 70, so left. That brings us to 60.",
        ),
        step(
          TREE,
          65,
          3,
          eight,
          "missing",
          ko
            ? "60 보다 크니 오른쪽인데, 그 자리가 비었습니다. 65 는 없는 값입니다."
            : "It is greater than 60, so right again. But that place is empty: 65 is not here.",
          hole,
        ),
        step(
          grown,
          65,
          4,
          eight,
          "added",
          ko
            ? "있었다면 바로 이 자리였을 것입니다. 그래서 새 노드를 여기에 잇습니다."
            : "Had it been here, this is where it would be. So the new node goes right here.",
        ),
        step(
          grown,
          65,
          0,
          eight,
          "added",
          ko
            ? "먼저 있던 일곱은 하나도 움직이지 않았습니다. 60 이 주소 하나를 더 적었을 뿐입니다."
            : "None of the seven has moved. All that changed is one address, written down in 60.",
        ),
      ],
    },
    {
      label: ko ? "규칙이 깨지면" : "A broken rule",
      frames: [
        step(
          BROKEN,
          60,
          0,
          wrongFive,
          "searching",
          ko
            ? "60 이 30 의 오른쪽에 있습니다. 바로 위의 30 보다 크니 맞아 보입니다."
            : "Here 60 is to the right of 30. It is greater than the 30 right above it, so it looks fine.",
        ),
        step(
          BROKEN,
          60,
          1,
          wrongFive,
          "searching",
          ko
            ? "60 을 찾습니다. 50 보다 크니 오른쪽입니다. 왼쪽은 모두 버립니다."
            : "Now look for 60. It is greater than 50, so go right and drop all of the left.",
        ),
        step(
          BROKEN,
          60,
          2,
          wrongFive,
          "missing",
          ko
            ? "70 보다 작으니 왼쪽인데 비었습니다. 60 은 없다고 답합니다."
            : "It is less than 70, so go left, and that is empty. The answer is that 60 is missing.",
          { column: "gap", depth: 2, parent: "n70" },
        ),
        step(
          BROKEN,
          60,
          2,
          wrongFive,
          "lost",
          ko
            ? "60 은 버린 쪽에 있었습니다. 50 의 왼쪽 아래는 끝까지 모두 50 보다 작아야 합니다."
            : "It was on the side we dropped. All below left of 50, to the very bottom, must be less than 50.",
        ),
      ],
    },
  ];
}

export function describe(s: FindState): string {
  return `target ${s.target}, compared ${s.seen.map((x) => x.slice(1)).join(" ") || "nothing"}, dropped ${s.dropped.length}, ${s.result}`;
}
