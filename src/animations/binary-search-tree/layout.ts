// 이진 탐색 트리 장면의 배치 값(viewBox 단위). 코드 패널 옆과 아래 모두 400 폭 하나로 그린다. 노드의 가로 자리는 키의 차례,
// 세로 자리는 깊이다. 맨 아래 중위 순회 줄은 노드를 그대로 아래로 내린 것이라, 회전해도 이 줄이 바뀌지 않는 것이 보인다.
import type { Locale } from "@/lib/i18n/config";
import {
  SLOTS,
  type BstScenario,
  type BstState,
  type Chip,
  type Mark,
  type NodeView,
} from "./frames";

export const VIEW_W = 400;
export const MARGIN = 8;
export const NODE_R = 17;
export const CALL_Y = 18;
export const CHIP_Y = 27;
export const CHIP_H = 20;
/** 뿌리의 가운데 y 와 가장 깊은 층의 가운데 y 사이를 층 수로 나눈다 */
export const ROOT_Y = 76;
export const TREE_H = 200;
export const MAX_GAP = 56;
export const WALK_LABEL_Y = 312;
export const WALK_Y = 331;
export const LEGEND_Y = 354;
export const VIEW_H = 364;

/** 시나리오에서 가장 깊은 나무의 층 수. 모든 단계에서 같은 간격을 써서 자리가 흔들리지 않게 한다 */
export const LEVELS: Record<BstScenario, number> = { search: 4, remove: 4, sorted: 6, redblack: 4 };

export const levelGap = (sc: BstScenario) => Math.min(MAX_GAP, TREE_H / (LEVELS[sc] - 1));
export const depthY = (sc: BstScenario, depth: number) => ROOT_Y + depth * levelGap(sc);

/** 키의 가로 자리: 양 끝 노드가 여백 안에 들게 고르게 */
export function keyX(sc: BstScenario, key: number): number {
  const slots = SLOTS[sc];
  const x0 = MARGIN + NODE_R + 8;
  return x0 + (slots.indexOf(key) * (VIEW_W - 2 * x0)) / (slots.length - 1);
}

export const at = (sc: BstScenario, n: Pick<NodeView, "key" | "depth">) => ({
  x: keyX(sc, n.key),
  y: depthY(sc, n.depth),
});

/** 글자 폭 어림 (한글 1em, 그 밖 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[가-힣]/.test(c) ? px : px * 0.6), 0);
/** 칩 폭: 12px 고정폭 라벨 + 좌우 여백 8 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

export const LABEL_PX = 11;

/** 노드 옆 이름표 자리: 오른쪽. 오른쪽에 자리가 없으면 왼쪽(끝 맞춤) */
export function labelAt(sc: BstScenario, n: NodeView, text: string) {
  const { x, y } = at(sc, n);
  const right = x + NODE_R + 5;
  const fits = right + textW(text, LABEL_PX) <= VIEW_W - MARGIN;
  return fits
    ? { x: right, y: y + 4, anchor: "start" as const }
    : { x: x - NODE_R - 5, y: y + 4, anchor: "end" as const };
}

export const SCENE_TEXT: Record<
  Locale,
  {
    height: (h: number, compares: number | null) => string;
    walk: string;
    chips: Record<Chip, string>;
    marks: Record<Mark, string>;
    legend: string;
    legendColors: string;
  }
> = {
  ko: {
    height: (h, c) => `높이 ${h}${c === null ? "" : `, 견줌 ${c}`}`,
    walk: "중위 순회 (왼쪽, 나, 오른쪽)",
    chips: {
      found: "찾음",
      missing: "없음",
      added: "넣음",
      leaf: "자식 없음",
      one: "자식 하나",
      two: "자식 둘",
      copied: "키를 베낌",
      linked: "자식을 이음",
      cut: "떼어 냄",
      chain: "한 줄 나무",
      bushy: "높이 3",
      recolor: "삼촌 빨강: 색만 바꾸기",
      outer: "바깥쪽 손자: 한 번 돌리기",
      inner: "안쪽 손자: 두 번 돌리기",
      uneven: "검정 수가 어긋남",
      up: "x 를 조부모로",
      ok: "규칙을 지킴",
    },
    marks: {
      p: "p",
      s: "s",
      x: "x",
      g: "조부모",
      y: "삼촌",
      floor: "floor",
      ceiling: "ceiling",
    },
    legend: "파란 바탕: 지금 노드, 점선 원: 빈자리",
    legendColors: "점선 테두리: 빨강, 실선 테두리: 검정, 파란 바탕: x",
  },
  en: {
    height: (h, c) => `height ${h}${c === null ? "" : `, compares ${c}`}`,
    walk: "in-order walk (left, self, right)",
    chips: {
      found: "found",
      missing: "not found",
      added: "added",
      leaf: "no child",
      one: "one child",
      two: "two children",
      copied: "key copied",
      linked: "child linked",
      cut: "removed",
      chain: "a chain",
      bushy: "height 3",
      recolor: "red uncle: recolor only",
      outer: "outer grandchild: one rotation",
      inner: "inner grandchild: two rotations",
      uneven: "black counts differ",
      up: "x moves up",
      ok: "rules hold",
    },
    marks: {
      p: "p",
      s: "s",
      x: "x",
      g: "grandparent",
      y: "uncle",
      floor: "floor",
      ceiling: "ceiling",
    },
    legend: "blue fill: current node, dashed circle: empty spot",
    legendColors: "dashed edge: red, solid edge: black, blue fill: x",
  },
};

/** 이름표 글자. 레드블랙 시나리오의 p 는 부모다 */
export const markText = (s: BstState, mark: Mark, locale: Locale): string =>
  s.scenario === "redblack" && mark === "p"
    ? locale === "ko"
      ? "부모"
      : "parent"
    : SCENE_TEXT[locale].marks[mark];

/** 한 노드에 이름표가 둘이면 쉼표로 잇는다 */
export function labels(s: BstState, locale: Locale): { node: NodeView; text: string }[] {
  const byNode = new Map<number, string[]>();
  for (const [mark, id] of Object.entries(s.marks) as [Mark, number][])
    byNode.set(id, [...(byNode.get(id) ?? []), markText(s, mark, locale)]);
  return [...byNode].map(([id, texts]) => ({
    node: s.nodes.find((n) => n.id === id) as NodeView,
    text: texts.join(", "),
  }));
}

/** 지금 노드(파란 바탕): 레드블랙은 x, 찾기와 지우기는 p */
export const currentId = (s: BstState): number | undefined =>
  s.scenario === "redblack" ? s.marks.x : s.marks.p;

/** 중위 순회 줄: 자리마다 글자 하나. 베낀 단계처럼 같은 키가 둘이면 "60 60" */
export function walkRow(s: BstState): { key: number; text: string }[] {
  const keys = s.nodes.map((n) => n.key);
  return [...new Set(keys)].map((key) => ({
    key,
    text: keys.filter((k) => k === key).join(" "),
  }));
}
