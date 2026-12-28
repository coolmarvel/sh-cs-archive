// 연결 리스트: 다음 자리를 적어 둔 노드 (DSA-010). 노드는 메모리 여기저기에 있고, 차례는 적힌 주소만이 안다.
// 첫 시나리오는 맨 앞에서 따라가기, 둘째는 앞 노드의 주소도 적어 양쪽에서 걷기다. 주소는 예로 든 값이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface ListNode {
  at: number;
  value: number;
  /** 다음 노드의 주소. 마지막은 null */
  next: number | null;
}

/** 목록의 차례로 적은 노드 넷. 주소의 차례와 다르다 */
export const NODES: readonly ListNode[] = [
  { at: 2040, value: 31, next: 2008 },
  { at: 2008, value: 7, next: 2072 },
  { at: 2072, value: 52, next: 2024 },
  { at: 2024, value: 18, next: null },
];
/** 목록이 기억하는 단 하나, 맨 앞 노드의 주소 */
export const HEAD = NODES[0].at;

/** 맨 앞에서 주소를 따라 steps 걸음 간 노드 */
export function follow(steps: number): ListNode {
  let node = NODES.find((n) => n.at === HEAD)!;
  for (let i = 0; i < steps; i++) node = NODES.find((n) => n.at === node.next)!;
  return node;
}

export interface OneWayState {
  kind: "one";
  /** 지금까지 걸은 걸음. 아직 출발하지 않았으면 null */
  hops: number | null;
  /** 맨 앞 주소를 보고 있나 */
  head: boolean;
}

/** 양쪽 주소를 적은 노드의 값 다섯 */
export const BOTH = [31, 7, 52, 18, 90] as const;
/** 가까운 끝에서 i 번까지의 걸음 */
export const nearHops = (n: number, i: number) => Math.min(i, n - 1 - i);

export interface TwoWayState {
  kind: "two";
  /** 찾는 번호 */
  want: number | null;
  /** 지금 있는 번호 */
  at: number | null;
  hops: number;
}

export type LinkedState = OneWayState | TwoWayState;

export function scenarios(locale: Locale): Scenario<LinkedState>[] {
  const ko = locale === "ko";
  const one = (hops: number | null, caption: string, head = false): Frame<LinkedState> => ({
    state: { kind: "one", hops, head },
    caption,
  });
  const two = (
    want: number | null,
    at: number | null,
    hops: number,
    caption: string,
  ): Frame<LinkedState> => ({ state: { kind: "two", want, at, hops }, caption });
  return [
    {
      label: ko ? "따라가기" : "Following",
      frames: [
        one(
          null,
          ko
            ? "값마다 노드가 하나씩 있습니다. 노드에는 값과 다음 노드의 주소가 함께 들어 있습니다."
            : "Every value has a node of its own. A node holds the value and the address of the next node.",
        ),
        one(
          null,
          ko
            ? `목록이 기억하는 것은 맨 앞 노드의 주소 ${HEAD} 뿐입니다. 2번 값을 찾아보겠습니다.`
            : `All that the list remembers is ${HEAD}, the address of its first node. Let us read node number 2.`,
          true,
        ),
        one(
          0,
          ko
            ? `맨 앞 노드입니다. 여기가 0번이고, 다음은 ${follow(0).next}번지라고 적혀 있습니다.`
            : `This is the first node, number 0. It says that the next one is at ${follow(0).next}.`,
        ),
        one(
          1,
          ko
            ? "한 걸음 걸어 1번입니다. 2번 노드의 주소는 이 노드에만 적혀 있습니다."
            : "One step on, this is number 1. The address of number 2 is written only here.",
        ),
        one(
          2,
          ko
            ? `두 걸음 만에 2번에 닿아 ${follow(2).value} 를 얻었습니다. 번호로는 이 자리를 계산할 수 없습니다.`
            : `After two steps, number 2 gives ${follow(2).value}. Its place could not be computed from the number.`,
        ),
        one(
          3,
          ko
            ? "마지막 노드에는 다음 주소가 없습니다. 이 표시를 보고 목록이 끝난 것을 압니다."
            : "The last node has no next address. That mark is how the end of the list is recognized.",
        ),
      ],
    },
    {
      label: ko ? "양쪽에서 걷기" : "From both ends",
      frames: [
        two(
          null,
          null,
          0,
          ko
            ? "이번 노드에는 앞 노드의 주소도 있습니다. 목록은 맨 앞과 맨 뒤를 모두 기억합니다."
            : "These nodes also hold the address of the one before. The list remembers both of its ends.",
        ),
        two(
          3,
          4,
          0,
          ko
            ? "3번 값을 찾습니다. 다섯 가운데 뒤쪽이니 맨 뒤에서 출발합니다."
            : "I want node number 3. It is in the back half of the five, so the walk starts at the back.",
        ),
        two(
          3,
          3,
          1,
          ko
            ? "앞 노드의 주소를 따라 한 걸음 만에 닿았습니다. 맨 앞에서 왔다면 세 걸음입니다."
            : "One step along the address of the one before, and we are there. From the front it takes three.",
        ),
        two(
          2,
          2,
          2,
          ko
            ? "가장 먼 곳은 한가운데입니다. 2번까지는 어느 쪽에서 와도 두 걸음입니다."
            : "The middle is the furthest place. Number 2 takes two steps from either end.",
        ),
      ],
    },
  ];
}

export function describe(s: LinkedState): string {
  if (s.kind === "one") {
    if (s.hops === null) return s.head ? `list remembers ${HEAD}` : "four nodes, not started";
    const n = follow(s.hops);
    return `${s.hops} steps from the first node: ${n.value} at ${n.at}, next ${n.next ?? "none"}`;
  }
  if (s.at === null) return "five nodes linked both ways";
  return `looking for ${s.want}, at ${s.at} (${BOTH[s.at]}) after ${s.hops} steps from the back`;
}
