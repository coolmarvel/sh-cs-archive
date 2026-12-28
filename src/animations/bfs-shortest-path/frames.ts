// 길 되짚기 (DSA-001). 곳마다 처음 온 곳을 하나씩 적어 두고, 도착점에서 거꾸로 따라가면 가장 짧은 길이 나온다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MAP, bfs, neighbors, walkBack, type Graph, type Id } from "../graph-dots-and-lines/graph";

export interface PathState {
  view: "note" | "back" | "ties";
  /** 온 곳을 적어 둔 것 */
  from: Readonly<Record<Id, Id>>;
  /** 지금 둘러보는 곳, 또는 되짚는 곳 */
  at: Id | null;
  /** 방금 적은 곳 */
  added: readonly Id[];
  /** 아래 줄에 놓인 길. 되짚는 동안은 뒤에서부터 찬다 */
  path: readonly Id[];
  /** 길의 칸 수 */
  length: number;
  /** 몇째 길인가 */
  no: number;
}

const STEPS = bfs(MAP, ["A"]);
export const FROM = STEPS[STEPS.length - 1].from;
export const BACK = walkBack(FROM, "G");

/** a 에서 b 까지 가장 짧은 길을 모두 */
export function shortestPaths(g: Graph, a: Id, b: Id): Id[][] {
  const steps = bfs(g, [a]);
  const { dist } = steps[steps.length - 1];
  const grow = (path: Id[]): Id[][] => {
    const last = path[path.length - 1];
    if (last === b) return [path];
    return neighbors(g, last)
      .filter((w) => dist[w] === dist[last] + 1 && dist[w] <= dist[b])
      .flatMap((w) => grow([...path, w]));
  };
  return b in dist ? grow([a]) : [];
}

export const TIES = shortestPaths(MAP, "A", "G");
/** 이웃을 거꾸로 볼 때 나오는 길 */
export const REVERSED = walkBack(
  bfs({ ...MAP, dots: [...MAP.dots].reverse() }, ["A"]).slice(-1)[0].from,
  "G",
).reverse();

export function scenarios(locale: Locale): Scenario<PathState>[] {
  const ko = locale === "ko";
  const base: PathState = {
    view: "note",
    from: {},
    at: null,
    added: [],
    path: [],
    length: BACK.length,
    no: 0,
  };
  const f = (s: Partial<PathState>, caption: string): Frame<PathState> => ({
    state: { ...base, ...s },
    caption,
  });
  const note = (i: number, caption: string, added = STEPS[i].added) =>
    f({ from: STEPS[i].from, at: STEPS[i].out, added }, caption);
  const back = (n: number, caption: string) =>
    f({ view: "back", from: FROM, at: BACK[n], path: BACK.slice(0, n + 1) }, caption);
  const tie = (no: number, caption: string) =>
    f({ view: "ties", from: FROM, path: TIES[no], no: no + 1 }, caption);
  return [
    {
      label: ko ? "적어 두기" : "Taking notes",
      frames: [
        f(
          {},
          ko
            ? "이번에는 곳마다 어디에서 왔는지도 적습니다. 출발점 A 는 적을 것이 없습니다."
            : "This time we also note where we came from. A is the start, so it needs no note.",
        ),
        note(
          1,
          ko
            ? "A 를 둘러보다 찾은 B 와 C 에는 A 라고 적습니다."
            : "B and C were found while looking around A, so both get the note A.",
        ),
        note(
          2,
          ko
            ? "B 에서 찾은 D 와 E 에는 B 라고 적습니다."
            : "D and E were found from B, so they get the note B.",
        ),
        note(
          3,
          ko
            ? "C 에서도 E 가 보이지만 이미 적혀 있어 그대로 둡니다. F 에만 C 라고 적습니다."
            : "C can see E too, but E has its note already. Only F gets the note C.",
        ),
        note(
          5,
          ko
            ? "G 는 E 에서 처음 찾았습니다. 곳마다 적은 것은 하나뿐입니다."
            : "G was first found from E. Every place has just one note.",
        ),
      ],
    },
    {
      label: ko ? "되짚기" : "Going back",
      frames: [
        back(
          0,
          ko
            ? "G 까지 어떻게 갈까요? 도착점 G 에서 시작해 적어 둔 것을 봅니다."
            : "How do we get to G? Start at G itself and look at its note.",
        ),
        back(
          1,
          ko
            ? "G 에는 E 라고 적혀 있습니다. 길의 뒤에서부터 채웁니다."
            : "The note at G says E. We fill in the path from its end.",
        ),
        back(2, ko ? "E 에는 B 라고 적혀 있습니다." : "The note at E says B."),
        back(
          3,
          ko
            ? "B 에는 A 라고 적혀 있고, A 가 출발점입니다. 길은 A, B, E, G 세 걸음입니다."
            : "The note at B says A, and A is the start. The path is A, B, E, G: three steps.",
        ),
      ],
    },
    {
      label: ko ? "길이 여럿이면" : "Several paths",
      frames: [
        tie(
          0,
          ko
            ? "G 까지 세 걸음인 길은 하나가 아닙니다. 방금 찾은 길이 첫째입니다."
            : "There is more than one way to G in three steps. The one we just found is the first.",
        ),
        tie(
          1,
          ko ? "C 와 E 를 거쳐도 세 걸음입니다." : "Going through C and E also takes three steps.",
        ),
        tie(
          2,
          ko
            ? "C 와 F 를 거쳐도 세 걸음입니다. 가장 짧은 길이 모두 셋입니다."
            : "So does going through C and F. That makes three shortest paths in all.",
        ),
        f(
          { view: "ties", from: FROM, path: BACK.slice().reverse(), no: 0 },
          ko
            ? "적어 둔 것은 하나씩이라 길도 하나만 나옵니다. 어느 것이든 세 걸음입니다."
            : "With one note per place, only one of them comes out. Any of them is three steps long.",
        ),
      ],
    },
  ];
}

export function describe(s: PathState): string {
  const notes = Object.entries(s.from)
    .map(([to, from]) => `${to} from ${from}`)
    .join(", ");
  if (s.view === "note")
    return `notes: ${notes || "none yet"}${s.at ? `; looking around ${s.at}` : ""}${s.added.length ? `; new ${s.added.join(" ")}` : ""}`;
  if (s.view === "back") return `reading back: ${s.path.join(" <- ")}`;
  return `path ${s.no || "found"}: ${s.path.join(" ")}`;
}
