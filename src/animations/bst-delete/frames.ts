// 지우기 (DSA-009). 자식이 없거나 하나면 바로 떼고, 둘이면 다음 값을 베낀 뒤 다음 값이 있던 노드를 뗀다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TREE } from "../bst-find-and-insert/frames";
import {
  inOrder,
  insert,
  pathTo,
  replace,
  spotsOf,
  type Node,
  type Spot,
} from "../bst-find-and-insert/tree";

export const START = insert(TREE, 65);

export interface DeleteState {
  spots: readonly Spot[];
  /** 뺄 노드 */
  going: string | null;
  /** 다음 값이 든 노드 */
  next: string | null;
  /** 다음 값을 찾아간 길 */
  path: readonly string[];
  /** 이번에 자리를 옮기거나 값이 바뀐 노드 */
  changed: string | null;
  /** 차례로 읽은 값과 그 값이 든 노드 */
  order: readonly { id: string; key: number }[];
}

/** 값을 뺀 나무 */
export function remove(t: Node | null, key: number): Node | null {
  if (!t) return null;
  if (key < t.key) return { ...t, left: remove(t.left, key) };
  if (key > t.key) return { ...t, right: remove(t.right, key) };
  if (!t.left) return t.right;
  if (!t.right) return t.left;
  let next = t.right;
  while (next.left) next = next.left;
  return { ...t, key: next.key, right: remove(t.right, next.key) };
}

export function scenarios(locale: Locale): Scenario<DeleteState>[] {
  const ko = locale === "ko";
  const f = (t: Node, s: Partial<DeleteState>, caption: string): Frame<DeleteState> => ({
    state: {
      spots: spotsOf(t),
      going: null,
      next: null,
      path: [],
      changed: null,
      order: inOrder(t).map((n) => ({ id: n.id, key: n.key })),
      ...s,
    },
    caption,
  });
  const no20 = remove(START, 20) as Node;
  const no30 = remove(no20, 30) as Node;
  const copied = replace(START, "n50", (n) => ({ ...n, key: 60 })) as Node;
  const no50 = remove(START, 50) as Node;
  const down = pathTo(START, 60).map((n) => n.id);
  return [
    {
      label: ko ? "없거나 하나" : "None or one",
      frames: [
        f(
          START,
          { going: "n20" },
          ko
            ? "20 을 빼려고 합니다. 아래에 달린 것이 없습니다."
            : "20 is to go. Nothing hangs below it.",
        ),
        f(
          no20,
          { changed: "n30" },
          ko
            ? "30 이 적어 둔 왼쪽 주소를 지우면 끝입니다. 다른 노드는 그대로입니다."
            : "Wipe the left address written in 30, and that is all. The other nodes stay as they are.",
        ),
        f(
          no20,
          { going: "n30" },
          ko
            ? "이번에는 30 을 뺍니다. 남은 자식은 40 하나입니다."
            : "Now 30 goes. It has one child left, 40.",
        ),
        f(
          no30,
          { changed: "n40" },
          ko
            ? "50 의 왼쪽에 40 을 바로 잇습니다. 40 도 50 보다 작으니 규칙이 지켜집니다."
            : "Link 40 straight to the left of 50. It is less than 50 too, so the rule still holds.",
        ),
      ],
    },
    {
      label: ko ? "자식이 둘" : "Two children",
      frames: [
        f(
          START,
          { going: "n50" },
          ko
            ? "맨 위의 50 을 빼려고 합니다. 양쪽에 달린 것이 있어 그냥 떼어 낼 수 없습니다."
            : "The 50 at the top is to go. There is something on both sides, so it cannot just be cut out.",
        ),
        f(
          START,
          { going: "n50", next: "n60", path: down },
          ko
            ? "50 의 다음 값을 찾습니다. 오른쪽으로 한 번, 그 뒤로 왼쪽 끝까지 가면 60 입니다."
            : "Find the value after 50. One step right, then left as far as it goes: 60.",
        ),
        f(
          copied,
          { next: "n60", changed: "n50" },
          ko
            ? "노드는 두고 값만 60 으로 바꿉니다. 왼쪽은 모두 작고, 오른쪽에는 더 작은 것이 없습니다."
            : "Keep the node and copy 60 into it. All on its left is less, and nothing on its right is.",
        ),
        f(
          copied,
          { going: "n60" },
          ko
            ? "이제 60 이 둘이니 아래쪽을 뺍니다. 왼쪽 끝이라 왼쪽 자식이 없어 쉬운 경우입니다."
            : "There are two 60s now, so the lower one goes. It has no left child, so this is the easy case.",
        ),
        f(
          no50,
          { changed: "n65" },
          ko
            ? "65 를 70 의 왼쪽에 이으면 끝입니다. 차례로 읽어도 여전히 정렬되어 있습니다."
            : "Link 65 to the left of 70, and it is done. Read in order, the values are still sorted.",
        ),
      ],
    },
  ];
}

/** 자리를 잡아 둘 이름표 차례 */
export const COLUMNS = inOrder(START).map((n) => n.id);

export function describe(s: DeleteState): string {
  return `${s.spots.length} nodes, top ${s.spots[0].key}, removing ${s.going?.slice(1) ?? "nothing"}, next ${s.next?.slice(1) ?? "-"}, changed ${s.changed?.slice(1) ?? "-"}`;
}
