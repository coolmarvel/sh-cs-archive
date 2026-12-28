// 너비 우선 탐색 (DSA-001). 가까운 곳부터 한 겹씩 찾는다. 찾은 곳을 줄에 세우고 앞에서부터 꺼내면 저절로 그렇게 된다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MAP, bfs, type Id } from "../graph-dots-and-lines/graph";

export interface RingState {
  view: "rings" | "queue" | "inside";
  /** 찾은 점과 거리 */
  dist: Readonly<Record<Id, number>>;
  /** 지금 둘러보는 점들 */
  at: readonly Id[];
  /** 방금 찾은 점 */
  added: readonly Id[];
  /** 줄. 맨 앞이 다음에 나간다 */
  queue: readonly Id[];
  /** 꺼내기를 마친 점 */
  gone: readonly Id[];
}

export const STEPS = bfs(MAP, ["A"]);
export const DIST = STEPS[STEPS.length - 1].dist;
/** 거리마다 모은 점 */
export const RINGS = [0, 1, 2, 3].map((d) => MAP.dots.filter((id) => DIST[id] === d));

export function scenarios(locale: Locale): Scenario<RingState>[] {
  const ko = locale === "ko";
  /** 거리가 d 까지인 겹을 찾은 모습 */
  const ring = (d: number, caption: string): Frame<RingState> => ({
    state: {
      view: "rings",
      dist: Object.fromEntries(MAP.dots.filter((id) => DIST[id] <= d).map((id) => [id, DIST[id]])),
      at: d > 0 ? RINGS[d - 1] : [],
      added: RINGS[d],
      queue: [],
      gone: [],
    },
    caption,
  });
  const step = (view: "queue" | "inside", i: number, caption: string): Frame<RingState> => ({
    state: {
      view,
      dist: STEPS[i].dist,
      at: STEPS[i].out ? [STEPS[i].out as Id] : [],
      added: STEPS[i].added,
      queue: STEPS[i].queue,
      gone: STEPS.slice(1, i + 1).map((x) => x.out as Id),
    },
    caption,
  });
  return [
    {
      label: ko ? "한 겹씩" : "Ring by ring",
      frames: [
        ring(
          0,
          ko
            ? "A 에서 시작합니다. 곳마다 A 에서 몇 걸음인지 알고 싶습니다."
            : "We start at A and want to know how many steps away each place is.",
        ),
        ring(
          1,
          ko
            ? "A 의 이웃은 B 와 C 입니다. 한 걸음 거리이고, 첫째 겹입니다."
            : "The neighbors of A are B and C. They are one step away: the first ring.",
        ),
        ring(
          2,
          ko
            ? "B 와 C 의 이웃 가운데 처음 보는 곳은 D, E, F 입니다. 두 걸음 거리입니다."
            : "Around B and C, the places not seen yet are D, E and F. They are two steps away.",
        ),
        ring(
          3,
          ko
            ? "E 와 F 에서 G 를 찾습니다. 세 걸음이고, 더 찾을 곳이 없습니다."
            : "From E and F we find G, three steps away. There is nothing left to find.",
        ),
      ],
    },
    {
      label: ko ? "줄로 하기" : "With a queue",
      frames: [
        step(
          "queue",
          0,
          ko
            ? "찾았지만 아직 둘러보지 않은 곳을 줄에 세웁니다. 처음에는 A 뿐입니다."
            : "Places found but not yet looked around wait in a queue. At first that is only A.",
        ),
        step(
          "queue",
          1,
          ko
            ? "맨 앞의 A 를 꺼내 둘러봅니다. 이웃 B 와 C 가 줄에 섭니다."
            : "Take A from the front and look around. Its neighbors B and C join the queue.",
        ),
        step(
          "queue",
          2,
          ko
            ? "B 를 꺼냅니다. 새로 찾은 D 와 E 는 C 의 뒤에 섭니다."
            : "Take B. The newly found D and E line up behind C.",
        ),
        step(
          "queue",
          3,
          ko
            ? "C 를 꺼냅니다. E 는 이미 찾은 곳이라 지나치고 F 만 세웁니다."
            : "Take C. E has already been found, so skip it. Only F joins.",
        ),
        step(
          "queue",
          4,
          ko
            ? "D 를 꺼냅니다. 이웃은 B 뿐이고 이미 찾았으니 아무도 서지 않습니다."
            : "Take D. Its only neighbor is B, already found, so nobody joins.",
        ),
        step(
          "queue",
          5,
          ko
            ? "E 를 꺼내니 처음 보는 G 가 있습니다. F 뒤에 세웁니다."
            : "Take E, and there is G, not seen before. It lines up behind F.",
        ),
        step(
          "queue",
          6,
          ko
            ? "F 를 꺼냅니다. C 와 G 모두 이미 찾은 곳입니다."
            : "Take F. Both of its neighbors, C and G, have already been found.",
        ),
        step(
          "queue",
          7,
          ko
            ? "G 를 꺼내면 줄이 비고 끝납니다. 일곱 곳을 한 번씩 꺼냈습니다."
            : "After G the queue is empty, and we are done. All seven came out exactly once.",
        ),
      ],
    },
    {
      label: ko ? "줄 속의 거리" : "In the queue",
      frames: [
        step(
          "inside",
          1,
          ko
            ? "줄에 선 곳의 거리를 봅니다. A 를 꺼낸 뒤에는 1, 1 입니다."
            : "Look at the distances in the queue. After A comes out, they are 1 and 1.",
        ),
        step(
          "inside",
          2,
          ko
            ? "B 를 꺼낸 뒤에는 1, 2, 2 입니다. 새로 서는 곳은 B 보다 한 걸음 멉니다."
            : "After B they are 1, 2, 2. The ones that join are one step farther than B.",
        ),
        step(
          "inside",
          3,
          ko
            ? "C 를 꺼내면 2, 2, 2 입니다. 첫째 겹이 다 나가고 둘째 겹만 남았습니다."
            : "After C they are 2, 2, 2. The first ring is all out, and only the second is left.",
        ),
        step(
          "inside",
          5,
          ko
            ? "E 까지 꺼내면 2, 3 입니다. 줄에는 많아야 이웃한 두 겹만 섭니다."
            : "After E they are 2 and 3. The queue never holds more than two rings, side by side.",
        ),
      ],
    },
  ];
}

export function describe(s: RingState): string {
  const found = Object.entries(s.dist)
    .map(([id, d]) => `${id}${d}`)
    .join(" ");
  if (s.view === "rings") return `rings: found ${found}, new ${s.added.join(" ")}`;
  return `${s.view}: out ${s.at.join(" ") || "nothing"}, new ${s.added.join(" ") || "none"}, queue ${
    s.queue.map((id) => `${id}${s.dist[id]}`).join(" ") || "empty"
  }, found ${found}`;
}
