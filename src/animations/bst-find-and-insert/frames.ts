// 찾기와 넣기 (DSA-009). 견줄 때마다 한쪽을 버리며 내려가고, 멈춘 빈자리에 새 값을 잇는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { josa } from "@/lib/josa";
import { number, numbers, sceneInput } from "@/lib/player/input";
import type { Frame } from "@/lib/player/player";
import {
  build,
  height,
  inOrder,
  insert,
  node,
  pathTo,
  spotsOf,
  type Node,
  type Spot,
} from "./tree";

export const TREE = build(50, 30, 70, 20, 40, 60, 80);
/** 60 이 50 의 왼쪽 아래에 잘못 달린 나무 */
export const BROKEN = node(50, node(30, node(20), node(60)), node(70));

export interface FindState {
  target: number;
  spots: readonly Spot[];
  /** 왼쪽부터 놓을 차례 */
  columns: readonly string[];
  /** 가장 깊은 층(맨 위가 0). 새 노드가 달릴 자리까지 처음부터 잡아 둔다 */
  deep: number;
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

const step = (
  t: Node,
  target: number,
  steps: number,
  columns: readonly string[],
  result: FindState["result"],
  caption: string,
  empty: FindState["empty"] = null,
  deep = columns.length > 7 ? 3 : 2,
): Frame<FindState> => ({
  state: {
    target,
    spots: spotsOf(t),
    columns,
    deep,
    seen: pathTo(t, target)
      .slice(0, steps)
      .map((n) => n.id),
    dropped: droppedAfter(t, target, steps),
    empty,
    result,
  },
  caption,
});

/** 직접 입력: 적은 차례대로 넣어 만든 나무에서 찾고, 없으면 멈춘 빈자리에 넣는다. 견줄 때마다 한 단계다 */
export const input = sceneInput({
  fields: [
    numbers({
      label: { ko: "나무에 넣은 값", en: "Tree values" },
      start: "50 30 70 20 40 60 80",
      count: [1, 7],
      range: [0, 99],
    }),
    number({ label: { ko: "찾는 값", en: "Look for" }, start: "45", range: [0, 99] }),
  ],
  samples: [
    ["5", "5"],
    ["5", "4"],
    ["10 20 30 40 50 60 70", "80"],
    ["70 60 50 40 30 20 10", "5"],
    ["10 90 20 80 30 70 40", "50"],
    ["50 30 70 30 50", "30"],
    ["40 20 60 10 30 50 70", "70"],
  ],
  // 무작위로는 일곱 개를 채우고, 찾는 값은 두 번에 한 번쯤 그 안에서 고른다
  any: (below) => {
    const keys = Array.from({ length: 7 }, () => below(100));
    return [keys.join(" "), String(below(2) ? keys[below(7)] : below(100))];
  },
  frames: (locale, keys, key) => {
    const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
    const tree = build(...keys);
    const grown = insert(tree, key);
    const columns = inOrder(grown).map((n) => n.id);
    const deep = height(grown) - 1;
    const path = pathTo(tree, key);
    const n = inOrder(tree).length;
    const last = path[path.length - 1];
    const show = (
      t: Node,
      steps: number,
      result: FindState["result"],
      caption: string,
      empty: FindState["empty"] = null,
    ) => step(t, key, steps, columns, result, caption, empty, deep);
    const looks = path.map((at, i) => {
      const k = i + 1;
      if (at.key === key)
        return show(
          tree,
          k,
          "found",
          k === 1
            ? say(
                `맨 위가 바로 ${key} 입니다. 한 번 만에 찾았습니다.`,
                `The one at the top is ${key} itself. Found at the first look.`,
              )
            : k < n
              ? say(
                  `${josa(key, "을", "를")} 찾았습니다. ${n}개 가운데 ${k}개만 보았습니다.`,
                  `There is ${key}, found by looking at only ${k} of ${n} nodes.`,
                )
              : say(
                  `${josa(key, "을", "를")} 찾았습니다. 그런데 ${n}개를 모두 보아야 했습니다.`,
                  `There is ${key}, but we had to look at ${n === 2 ? "both" : `all ${n}`} nodes.`,
                ),
        );
      const less = key < at.key;
      const out = inOrder(less ? at.right : at.left).length;
      return show(
        tree,
        k,
        "searching",
        say(
          `${i === 0 ? "맨 위의 " : ""}${josa(at.key, "과", "와")} 견줍니다. ${josa(key, "이", "가")} ${less ? "작으니 왼쪽" : "크니 오른쪽"}입니다. ` +
            (out
              ? `${less ? "오른쪽" : "왼쪽"}의 ${out}개는 볼 것도 없습니다.`
              : `${less ? "오른쪽" : "왼쪽"}에는 버릴 것이 없습니다.`),
          `${key} is ${less ? "less" : "greater"} than ${i === 0 ? `the ${at.key} at the top` : at.key}, so go ${less ? "left" : "right"}. ` +
            (out === 0
              ? `There is nothing on the ${less ? "right" : "left"} to drop.`
              : `The ${out === 1 ? "one" : `${out} nodes`} on the ${less ? "right" : "left"} ${out === 1 ? "is" : "are"} out.`),
        ),
      );
    });
    const once = n < keys.length;
    const start = show(
      tree,
      0,
      "searching",
      say(
        `적은 차례대로 ${once ? "넣되 같은 값은 한 번만 넣은" : "넣어 만든"} 나무입니다. 여기서 ${josa(key, "을", "를")} 찾습니다.`,
        `This tree was built from your values in order${once ? ", each value once" : ""}. We look for ${key} in it.`,
      ),
    );
    if (last.key === key) return [start, ...looks];
    const hole = { column: `n${key}`, depth: path.length, parent: last.id };
    return [
      start,
      ...looks,
      show(
        tree,
        path.length,
        "missing",
        say(
          `그런데 그 ${key < last.key ? "왼쪽" : "오른쪽"} 자리가 비었습니다. ${josa(key, "은", "는")} 없는 값입니다.`,
          `But that place is empty. ${key} is not in this tree.`,
        ),
        hole,
      ),
      show(
        grown,
        path.length + 1,
        "added",
        say(
          `있었다면 바로 여기였을 것입니다. 그 빈자리에 ${josa(key, "을", "를")} 잇습니다.`,
          `Had it been here, this is where it would be. So ${key} goes right there.`,
        ),
      ),
    ];
  },
});

export function scenarios(locale: Locale): Scenario<FindState>[] {
  const ko = locale === "ko";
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
