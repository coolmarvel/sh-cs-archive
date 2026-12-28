// 깊이 우선 탐색 (DSA-002). 갈 수 있는 데까지 가고, 막히면 온 길로 한 걸음 되돌아와 안 가 본 쪽을 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { EXIT, MAZE, START } from "../bfs-on-a-grid/frames";
import { around, type Cell } from "../bfs-on-a-grid/grid";
import { MAP } from "../graph-dots-and-lines/graph";
import { walk, walkFrom, type WalkStep } from "./walk";

export const STEPS = walk(MAP, "A");
export const OTHER = walk(MAP, "A", true);

/** 미로를 위, 오른쪽, 아래, 왼쪽 차례로 돌다가 E 에 들어가면 멈춘 걸음 */
export const MAZE_STEPS: WalkStep[] = (() => {
  const all = walkFrom((x) => around(MAZE, x), START);
  return all.slice(0, all.findIndex((s) => s.who === EXIT) + 1);
})();

export interface DownState {
  view: "graph" | "maze" | "other";
  /** 출발점에서 지금 서 있는 곳까지 */
  path: readonly (string | Cell)[];
  /** 다 보고 나온 곳 */
  left: readonly (string | Cell)[];
  /** 방금 되돌아왔다 */
  back: boolean;
}

/** 어느 곳에 들어간 걸음의 번호 */
export const at = (steps: readonly WalkStep[], who: string, kind: "in" | "out" = "in") =>
  steps.findIndex((s) => s.who === who && s.kind === kind);

export function scenarios(locale: Locale): Scenario<DownState>[] {
  const ko = locale === "ko";
  const f = (view: DownState["view"], s: WalkStep, caption: string): Frame<DownState> => ({
    state: { view, path: s.path, left: s.left, back: s.kind === "out" },
    caption,
  });
  const graph = (who: string, kind: "in" | "out", caption: string) =>
    f("graph", STEPS[at(STEPS, who, kind)], caption);
  const other = (who: string, caption: string) => f("other", OTHER[at(OTHER, who)], caption);
  const maze = (i: number, caption: string) => f("maze", MAZE_STEPS[i], caption);
  const firstDeadEnd = at(MAZE_STEPS, "3,0");
  const secondDeadEnd = at(MAZE_STEPS, "6,0");
  return [
    {
      label: ko ? "막힐 때까지" : "Until stuck",
      frames: [
        graph(
          "A",
          "in",
          ko
            ? "A 에서 시작합니다. 갈 곳이 여럿이면 이름이 앞선 곳으로 갑니다."
            : "We start at A. If there are several places to go, we take the first by name.",
        ),
        graph(
          "B",
          "in",
          ko
            ? "B 로 갑니다. C 도 갈 수 있지만 나중으로 미룹니다."
            : "Go to B. We could also go to C, but that has to wait.",
        ),
        graph(
          "D",
          "in",
          ko
            ? "D 로 더 들어갑니다. 여기서는 처음 보는 곳이 없습니다. 막혔습니다."
            : "Go on to D. There is nothing new from here. We are stuck.",
        ),
        graph(
          "D",
          "out",
          ko
            ? "온 길로 한 걸음 되돌아와 B 에 섭니다. 아직 안 가 본 E 가 있습니다."
            : "Take one step back along the way we came, to B. E is still new from here.",
        ),
        graph("E", "in", ko ? "E 로 들어갑니다." : "Go into E."),
        graph(
          "C",
          "in",
          ko
            ? "E 에서 C 로 갑니다. A 바로 옆의 C 에 세 걸음 만에 닿았습니다."
            : "From E, go to C. It is right next to A, but we got here in three steps.",
        ),
        graph("F", "in", ko ? "C 에서 F 로 갑니다." : "From C, go to F."),
        graph(
          "G",
          "in",
          ko
            ? "G 로 갑니다. 이웃 E 와 F 는 이미 가 본 곳이라 다시 막혔습니다."
            : "Go to G. Its neighbors, E and F, have been visited already. We are stuck again.",
        ),
        graph(
          "A",
          "out",
          ko
            ? "한 걸음씩 되돌아오며 봐도 새로운 곳이 없습니다. A 에서도 나오면 끝입니다."
            : "Stepping back one by one, we find nothing new. Once we leave A, it is over.",
        ),
      ],
    },
    {
      label: ko ? "실을 풀며" : "With a thread",
      frames: [
        maze(
          0,
          ko
            ? "미로에서도 똑같습니다. 온 길에 실을 풀며 갈 수 있는 데까지 갑니다."
            : "A maze works the same way. We unroll a thread behind us and go as far as we can.",
        ),
        maze(
          firstDeadEnd,
          ko
            ? "세 칸 만에 막혔습니다. 실을 감으며 갈림길까지 되돌아갑니다."
            : "Stuck after three cells. We wind the thread back up to the last fork.",
        ),
        maze(
          secondDeadEnd,
          ko
            ? "한 칸 되돌아와 다른 쪽으로 들어갔지만 또 막다른 곳입니다."
            : "One cell back, we took the other way in, but this is a dead end too.",
        ),
        maze(
          at(MAZE_STEPS, "5,1", "out"),
          ko
            ? "세 칸을 되돌아왔습니다. 회색으로 남은 쪽은 아직 안 가 본 곳입니다."
            : "Three cells back. The cells that are still gray have not been visited yet.",
        ),
        maze(
          MAZE_STEPS.length - 1,
          ko
            ? "E 에 닿았습니다. 풀려 있는 실이 곧 S 에서 온 길입니다."
            : "We have reached E. The thread on the floor is the way from S.",
        ),
      ],
    },
    {
      label: ko ? "차례를 바꾸면" : "Another order",
      frames: [
        other(
          "C",
          ko
            ? "이번에는 이름이 뒤인 곳부터 갑니다. A 에서 C 로 먼저 들어갑니다."
            : "This time we take the last by name first. From A we go into C.",
        ),
        other("G", ko ? "F, G 로 이어서 들어갑니다." : "On we go to F, and then to G."),
        other(
          "B",
          ko
            ? "G 에서 E 로, E 에서 B 로 갑니다. 아직 한 번도 막히지 않았습니다."
            : "From G to E, and from E to B. We have not been stuck even once.",
        ),
        other(
          "D",
          ko
            ? "D 까지 한 길로 일곱 곳을 지났습니다. 보는 차례만 바꿔도 길이 달라집니다."
            : "With D, one path has gone through all seven. The order alone changes the way we go.",
        ),
      ],
    },
  ];
}

export function describe(s: DownState): string {
  return `${s.view}: path ${s.path.join(" ") || "none"}${s.back ? " (stepped back)" : ""}, left ${
    s.left.join(" ") || "none"
  }`;
}
