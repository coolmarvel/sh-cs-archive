// 벨만-포드 (DSA-003). 길을 적힌 차례대로 모두 보는 일을 바뀌는 것이 없을 때까지 되풀이한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import { SLOPE } from "../negative-edges/frames";
import { relax, startNotes, type Notes, type Road, type Roads } from "../weighted-paths/roads";

export type Map = "chain" | "slope" | "loop";

/** 한 줄로 이어진 다섯 곳. 길은 뒤쪽부터 적혀 있다 */
export const CHAIN: Roads = {
  dots: ["A", "B", "C", "D", "E"],
  roads: [
    ["D", "E", 4],
    ["C", "D", -1],
    ["B", "C", 3],
    ["A", "B", 2],
  ],
  oneWay: true,
};

const slope = (a: Id, b: Id): Road => SLOPE.roads.find((r) => r[0] === a && r[1] === b)!;
/** 앞 레슨의 지도. 길을 보는 차례만 정한다 */
export const LATE: Roads = {
  ...SLOPE,
  roads: [slope("A", "B"), slope("B", "D"), slope("A", "C"), slope("C", "B")],
};

/** B, C, D 를 한 바퀴 돌면 1 이 줄어드는 지도 */
export const LOOP: Roads = {
  dots: ["A", "B", "C", "D"],
  roads: [
    ["A", "B", 2],
    ["B", "C", 1],
    ["C", "D", 2],
    ["D", "B", -4],
  ],
  oneWay: true,
};

export const MAPS: Readonly<Record<Map, Roads>> = { chain: CHAIN, slope: LATE, loop: LOOP };

/** 길 하나를 본 결과: 새로 적은 값, 그대로, 떠날 곳을 아직 몰라 지나침 */
export type Seen = number | "same" | "skip";

export interface RoundState {
  map: Map;
  notes: Notes;
  /** 몇째 바퀴인가. 0 이면 아직 돌기 전 */
  round: number;
  /** 이번 바퀴에서 지금까지 본 길마다의 결과 */
  seen: readonly Seen[];
  /** 이번 단계에 본 첫 길의 번호 */
  since: number;
}

/** 길을 하나씩 보며 한 바퀴 돈다 */
export function lap(s: RoundState): RoundState[] {
  const g = MAPS[s.map];
  let { notes } = s;
  const seen: Seen[] = [];
  return g.roads.map(([a, b]) => {
    const next = relax(notes, g, a, b);
    seen.push(!(a in notes) ? "skip" : next === notes ? "same" : next[b].cost);
    notes = next;
    return { map: s.map, notes, round: s.round + 1, seen: [...seen], since: 0 };
  });
}

export const begin = (map: Map): RoundState => ({
  map,
  notes: startNotes("A"),
  round: 0,
  seen: [],
  since: 0,
});

/** 돌기 전과, 한 바퀴를 다 돈 때들 */
export function laps(map: Map, count: number): RoundState[] {
  const all = [begin(map)];
  for (let i = 0; i < count; i++) all.push(lap(all[i]).at(-1)!);
  return all;
}

export function scenarios(locale: Locale): Scenario<RoundState>[] {
  const ko = locale === "ko";
  const f = (state: RoundState, caption: string): Frame<RoundState> => ({ state, caption });
  const chain = laps("chain", 5);
  const slow = laps("slope", 3);
  const loop = laps("loop", 4);
  return [
    {
      label: ko ? "한 바퀴에 하나씩" : "One place a round",
      frames: [
        f(
          chain[0],
          ko
            ? "길을 적힌 차례대로 모두 봅니다. 하필이면 뒤쪽 길부터 적혀 있습니다."
            : "We look at every road in the listed order. As luck has it, the last ones come first.",
        ),
        f(
          chain[1],
          ko
            ? "첫 바퀴입니다. 떠날 곳의 값을 모르면 그냥 지나칩니다. 마지막 길에서야 B 에 2 를 적습니다."
            : "Round one. A road from an unknown place is skipped. Only the last one writes 2 at B.",
        ),
        f(
          chain[2],
          ko
            ? "둘째 바퀴입니다. 이제 B 를 알아서 C 에 5 를 적습니다."
            : "Round two. B is known now, so C gets a 5.",
        ),
        f(
          chain[3],
          ko ? "셋째 바퀴입니다. D 에 5 - 1 = 4 를 적습니다." : "Round three. D gets 5 - 1 = 4.",
        ),
        f(
          chain[4],
          ko
            ? "넷째 바퀴에서 E 에 8 을 적습니다. 한 바퀴에 한 곳씩 나아갔습니다."
            : "Round four writes 8 at E. Each round moved on by one place.",
        ),
        f(
          chain[5],
          ko
            ? "다섯째 바퀴에는 바뀐 것이 없습니다. 끝입니다. 다섯 곳이면 많아야 길 넷을 건넙니다."
            : "Round five changes nothing, so we stop. Five places never need more than four roads.",
        ),
      ],
    },
    {
      label: ko ? "음수가 있어도" : "With a minus",
      frames: [
        f(
          slow[0],
          ko
            ? "확정하는 방식이 틀렸던 지도입니다. 이번에는 확정하지 않고 길 넷을 차례로 봅니다."
            : "This map fooled the settling method. Now we settle nothing and go through four roads.",
        ),
        f(
          lap(slow[0])[1],
          ko
            ? "앞의 두 길을 봐서 B 에 2, D 에 3 을 적습니다."
            : "The first two roads write 2 at B and 3 at D.",
        ),
        f(
          { ...slow[1], since: 2 },
          ko
            ? "뒤의 두 길을 봐서 C 에 4 를 적고, B 를 1 로 고칩니다. 늦게 와도 고칠 수 있습니다."
            : "The other two write 4 at C and change B to 4 - 3 = 1. Late news still counts.",
        ),
        f(
          slow[2],
          ko
            ? "둘째 바퀴에서 D 를 1 + 1 = 2 로 고칩니다. 이제 다 맞습니다."
            : "Round two changes D to 1 + 1 = 2. Now everything is right.",
        ),
        f(
          slow[3],
          ko
            ? "셋째 바퀴에는 바뀐 것이 없습니다. 끝입니다."
            : "Round three changes nothing, so we stop.",
        ),
      ],
    },
    {
      label: ko ? "돌수록 싸지면" : "An ever cheaper loop",
      frames: [
        f(
          loop[0],
          ko
            ? "B, C, D 를 한 바퀴 돌면 1 + 2 - 4 = -1 입니다. 돌 때마다 1 씩 싸집니다."
            : "Once around B, C and D makes 1 + 2 - 4 = -1. Each trip around is 1 cheaper.",
        ),
        f(
          loop[1],
          ko
            ? "첫 바퀴입니다. B 에 2 를 적었는데, D 에서 돌아오니 1 이 되었습니다."
            : "Round one. B got a 2, and coming back from D made it a 1.",
        ),
        f(
          loop[2],
          ko
            ? "둘째 바퀴에서 셋 다 1 씩 줄었습니다. 고리를 한 번 더 돈 만큼입니다."
            : "In round two, all three drop by 1. That is what one more trip around the loop takes off.",
        ),
        f(
          loop[3],
          ko
            ? "셋째 바퀴도 마찬가지입니다. 네 곳이면 여기서 끝나야 합니다."
            : "Round three is no different. With four places, it should be over by now.",
        ),
        f(
          loop[4],
          ko
            ? "넷째 바퀴에도 바뀌었습니다. 돌수록 싸지는 고리가 있다는 뜻입니다. 가장 싼 경로는 없습니다."
            : "Round four still changes things. That proves an ever cheaper loop. No cheapest path exists.",
        ),
      ],
    },
  ];
}

export const changes = (s: RoundState) => s.seen.filter((x) => typeof x === "number").length;

export function describe(s: RoundState): string {
  const g = MAPS[s.map];
  const notes = g.dots.map((id) => `${id} ${s.notes[id]?.cost ?? "?"}`).join(", ");
  const seen = s.seen.map(
    (x, i) => `${g.roads[i][0]} to ${g.roads[i][1]} ${typeof x === "number" ? `wrote ${x}` : x}`,
  );
  return [`${s.map}: ${notes}`, s.round ? `round ${s.round}` : "before round 1", ...seen].join(
    "; ",
  );
}
