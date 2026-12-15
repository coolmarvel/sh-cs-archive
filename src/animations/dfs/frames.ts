// DFS 애니메이션의 프레임 생성기 (DSA-002, CASE-038, CASE-039, CASE-040).
// 알고리즘을 실제로 돌리며 단계마다 스냅샷을 push 한다. 그래프는 BFS 레슨과 같다(A-B, A-C, B-D, C-D, D-E, 이웃은 이름 순서).
// 자바로 치면 재귀 메서드와 while 문 사이사이에 "지금 상태를 복사해 리스트에 add" 를 끼워 넣은 것과 같다.
// 코드 패널의 줄 번호는 아래 코드 배열(1부터)과 맞추고, 코드는 레슨 본문의 자바 코드와 같다.
import { EDGES, NAMES, adjacency, bfsFrames } from "@/animations/bfs/frames";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type DfsScenario = "recursive" | "stack" | "path";

export const RECURSIVE_CODE: readonly string[] = [
  "private void dfs(int v) {",
  "  marked[v] = true;",
  "  for (int w : adj.get(v)) {",
  "    if (!marked[w]) {",
  "      edgeTo[w] = v;",
  "      dfs(w);",
  "    }",
  "  }",
  "}",
];

export const STACK_CODE: readonly string[] = [
  "void dfsWithStack(List<List<Integer>> adj, int s) {",
  "  ArrayDeque<Integer> stack = new ArrayDeque<>();",
  "  stack.push(s);",
  "  while (!stack.isEmpty()) {",
  "    int v = stack.pop();",
  "    if (marked[v]) continue;",
  "    marked[v] = true;",
  "    for (int w : adj.get(v)) {",
  "      if (!marked[w]) {",
  "        edgeTo[w] = v;",
  "        stack.push(w);",
  "      }",
  "    }",
  "  }",
  "}",
];

export const PATH_CODE: readonly string[] = [
  "Iterable<Integer> pathTo(int v) {",
  "  ArrayDeque<Integer> path = new ArrayDeque<>();",
  "  for (int x = v; x != s; x = edgeTo[x])",
  "    path.push(x);",
  "  path.push(s);",
  "  return path;",
  "}",
];

export const CODE: Record<DfsScenario, readonly string[]> = {
  recursive: RECURSIVE_CODE,
  stack: STACK_CODE,
  path: PATH_CODE,
};

export const ADJ = adjacency(NAMES.length, EDGES);
const START = 0;
/** 길 비교의 목표: C. E 로 가는 길은 DFS 와 BFS 가 같아(A-B-D-E) 차이가 보이지 않는다 */
export const PATH_TARGET = 2;

export type DfsEvent =
  | "start"
  | "visit"
  | "skip"
  | "done"
  | "push"
  | "pop"
  | "popSkip"
  | "tree"
  | "walk"
  | "bfs"
  | "end";

export interface DfsState {
  scenario: DfsScenario;
  event: DfsEvent;
  marked: boolean[];
  edgeTo: (number | null)[];
  /** 호출 스택, 명시적 스택, 또는 pathTo 의 덱(앞이 왼쪽). 바닥(앞)부터 */
  strip: number[];
  /** 지금 방문하거나 꺼낸 정점 */
  current: number | null;
  /** 지금 살피는 이웃 */
  neighbor: number | null;
  /** 끝난 정점 (재귀: 돌아감, 스택: 이웃을 다 쌓음) */
  finished: boolean[];
  /** 방문(들어간) 순서 */
  order: number[];
  /** 끝난 순서 (재귀만) */
  post: number[];
  /** 이번 단계에 값이 바뀐 edgeTo 칸 */
  changed: number | null;
  /** edgeTo 를 덮어쓴 칸 */
  overwritten: number | null;
  /** 길 비교: 강조할 길 (정점 순서) */
  path: number[];
  /** 길 비교: BFS 의 edgeTo (보일 때만) */
  bfsEdgeTo: (number | null)[] | null;
}

const n = (v: number) => NAMES[v];

const TEXT = {
  ko: {
    recursive: {
      start: "dfs(A) 를 부른다. 재귀 호출 하나가 호출 스택의 칸 하나다",
      visit: (v: number, from: number | null) =>
        from === null
          ? `${n(v)} 에 들어가 표시한다. 호출 스택: ${n(v)}`
          : `${n(from)} 의 이웃 ${n(v)} 는 표시가 없다. edgeTo 에 ${n(from)} 를 적고 dfs(${n(v)}) 로 깊이 들어간다`,
      skip: (v: number, w: number) => `${n(v)} 의 이웃 ${n(w)} 는 이미 표시가 있다. 건너뛴다`,
      done: (v: number, back: number | null) =>
        back === null
          ? `${n(v)} 의 이웃을 다 봤다. dfs(A) 가 끝나 호출 스택이 비었다`
          : `${n(v)} 의 이웃을 다 봤다. dfs(${n(v)}) 가 끝나 ${n(back)} 로 돌아가 이어간다`,
      end: (order: string, post: string) =>
        `끝. 들어간 순서 ${order}, 끝난 순서 ${post}. 호출 스택은 가장 깊을 때 4칸이었다`,
    },
    stack: {
      start:
        "A 를 스택에 쌓는다. 이 반복문은 꺼낼 때 표시하고, 표시 없는 이웃을 이름 순서로 모두 쌓는다",
      pop: (v: number) => `${n(v)} 를 꺼내 표시한다. 방문 순서에 ${n(v)}`,
      push: (v: number, w: number, over: number | null) =>
        over === null
          ? `${n(v)} 의 이웃 ${n(w)} 를 쌓고 edgeTo 에 ${n(v)} 를 적는다`
          : `${n(v)} 의 이웃 ${n(w)} 는 아직 표시가 없어 또 쌓인다. edgeTo 의 ${n(over)} 를 ${n(v)} 로 덮어쓴다`,
      popSkip: (v: number) =>
        `${n(v)} 를 꺼냈지만 먼저 꺼낸 사본이 이미 방문했다. continue 로 건너뛴다`,
      end: (order: string) =>
        `끝. 방문 순서 ${order}. 마지막에 쌓은 이웃(C)부터 꺼내므로 재귀의 순서(A B D C E)와 다르다. 이웃을 거꾸로 쌓으면 같아진다`,
    },
    path: {
      tree: "재귀 DFS 가 끝난 뒤의 edgeTo 를 그대로 쓴다. 굵은 선이 edgeTo 가 만든 DFS 나무다",
      walk: (x: number, to: number) =>
        `x = ${n(x)}: 덱 앞에 ${n(x)} 를 넣고 edgeTo[${n(x)}] 로 거슬러 ${n(to)} 로 간다`,
      start: "x 가 출발점 A 에 닿아 반복이 끝났다. 마지막으로 A 를 넣는다. 길: A B D C, 간선 3개",
      bfs: "같은 그래프의 BFS edgeTo 로 C 까지 가면 A C, 간선 1개다. BFS 는 A 의 이웃을 먼저 모두 보기 때문이다",
      end: "DFS 는 길이 있는지와 길 하나를 알려 주지만, 간선 수가 가장 적은 길은 BFS 가 준다",
    },
  },
  en: {
    recursive: {
      start: "Call dfs(A). Each recursive call is one slot on the call stack",
      visit: (v: number, from: number | null) =>
        from === null
          ? `Enter ${n(v)} and mark it. Call stack: ${n(v)}`
          : `${n(from)}'s neighbor ${n(v)} is unmarked. Write ${n(from)} into edgeTo and go deeper with dfs(${n(v)})`,
      skip: (v: number, w: number) => `${n(v)}'s neighbor ${n(w)} is already marked. Skip it`,
      done: (v: number, back: number | null) =>
        back === null
          ? `All of ${n(v)}'s neighbors are seen. dfs(A) returns and the call stack is empty`
          : `All of ${n(v)}'s neighbors are seen. dfs(${n(v)}) returns to ${n(back)}, which carries on`,
      end: (order: string, post: string) =>
        `Done. Entry order ${order}, finish order ${post}. The call stack was 4 deep at most`,
    },
    stack: {
      start: "Push A. This loop marks on pop and pushes every unmarked neighbor in name order",
      pop: (v: number) => `Pop ${n(v)} and mark it. ${n(v)} joins the visit order`,
      push: (v: number, w: number, over: number | null) =>
        over === null
          ? `Push ${n(v)}'s neighbor ${n(w)} and write ${n(v)} into edgeTo`
          : `${n(v)}'s neighbor ${n(w)} is still unmarked, so it is pushed again. edgeTo changes from ${n(over)} to ${n(v)}`,
      popSkip: (v: number) =>
        `Pop ${n(v)}, but an earlier copy already visited it. continue skips it`,
      end: (order: string) =>
        `Done. Visit order ${order}. The last neighbor pushed (C) comes off first, so the order differs from the recursive one (A B D C E). Pushing neighbors in reverse makes them match`,
    },
    path: {
      tree: "Use edgeTo as the recursive DFS left it. The thick lines are the DFS tree that edgeTo forms",
      walk: (x: number, to: number) =>
        `x = ${n(x)}: put ${n(x)} at the front of the deque and follow edgeTo[${n(x)}] back to ${n(to)}`,
      start: "x reached the source A, so the loop ends. A goes in last. Path: A B D C, 3 edges",
      bfs: "Following the BFS edgeTo on the same graph gives A C, 1 edge. BFS looks at all of A's neighbors first",
      end: "DFS tells you whether a path exists and gives you one, but BFS gives the path with the fewest edges",
    },
  },
} as const;

function emptyState(scenario: DfsScenario): DfsState {
  const len = NAMES.length;
  return {
    scenario,
    event: "start",
    marked: Array(len).fill(false),
    edgeTo: Array(len).fill(null),
    strip: [],
    current: null,
    neighbor: null,
    finished: Array(len).fill(false),
    order: [],
    post: [],
    changed: null,
    overwritten: null,
    path: [],
    bfsEdgeTo: null,
  };
}

function recorder(s: DfsState, frames: Frame<DfsState>[]) {
  return (event: DfsEvent, caption: string, line?: number) => {
    s.event = event;
    frames.push({
      state: {
        ...s,
        marked: [...s.marked],
        edgeTo: [...s.edgeTo],
        strip: [...s.strip],
        finished: [...s.finished],
        order: [...s.order],
        post: [...s.post],
        path: [...s.path],
        bfsEdgeTo: s.bfsEdgeTo ? [...s.bfsEdgeTo] : null,
      },
      caption,
      line,
    });
    s.changed = null;
    s.overwritten = null;
  };
}

const names = (vs: number[]) => vs.map(n).join(" ");

function recursiveRun(s: DfsState, push: ReturnType<typeof recorder>, locale: Locale) {
  const t = TEXT[locale].recursive;
  const dfs = (v: number, from: number | null) => {
    s.marked[v] = true;
    s.strip.push(v);
    s.order.push(v);
    s.current = v;
    s.neighbor = null;
    if (from !== null) {
      s.edgeTo[v] = from;
      s.changed = v;
    }
    push("visit", t.visit(v, from), 2);
    for (const w of ADJ[v]) {
      if (s.marked[w]) {
        s.current = v;
        s.neighbor = w;
        push("skip", t.skip(v, w), 4);
        continue;
      }
      dfs(w, v);
      s.current = v;
    }
    s.strip.pop();
    s.finished[v] = true;
    s.post.push(v);
    s.neighbor = null;
    const back = s.strip.length ? s.strip[s.strip.length - 1] : null;
    push("done", t.done(v, back), 9);
    s.current = back;
  };
  dfs(START, null);
}

export function dfsFrames(scenario: DfsScenario, locale: Locale): Frame<DfsState>[] {
  const frames: Frame<DfsState>[] = [];
  const s = emptyState(scenario);
  const push = recorder(s, frames);

  if (scenario === "recursive") {
    const t = TEXT[locale].recursive;
    push("start", t.start, 1);
    recursiveRun(s, push, locale);
    s.current = null;
    push("end", t.end(names(s.order), names(s.post)));
    return frames;
  }

  if (scenario === "stack") {
    const t = TEXT[locale].stack;
    s.strip.push(START);
    push("start", t.start, 3);
    while (s.strip.length) {
      const v = s.strip.pop()!;
      s.current = v;
      s.neighbor = null;
      if (s.marked[v]) {
        push("popSkip", t.popSkip(v), 6);
        continue;
      }
      s.marked[v] = true;
      s.order.push(v);
      push("pop", t.pop(v), 7);
      for (const w of ADJ[v]) {
        if (s.marked[w]) continue;
        const over = s.edgeTo[w];
        s.edgeTo[w] = v;
        s.changed = w;
        s.overwritten = over === null ? null : w;
        s.neighbor = w;
        s.strip.push(w);
        push("push", t.push(v, w, over), 11);
      }
      s.finished[v] = true;
    }
    s.current = null;
    s.neighbor = null;
    push("end", t.end(names(s.order)));
    return frames;
  }

  // 길 비교: 재귀 DFS 의 결과로 pathTo(C), 그다음 BFS 의 길
  const t = TEXT[locale].path;
  const done = dfsFrames("recursive", locale).at(-1)!.state;
  s.marked = [...done.marked];
  s.edgeTo = [...done.edgeTo];
  s.finished = [...done.finished];
  s.order = [...done.order];
  push("tree", t.tree, 1);
  for (let x = PATH_TARGET; x !== START; x = s.edgeTo[x]!) {
    s.strip.unshift(x);
    s.current = x;
    push("walk", t.walk(x, s.edgeTo[x]!), 4);
  }
  s.strip.unshift(START);
  s.current = START;
  s.path = [...s.strip];
  push("walk", t.start, 5);
  const bfs = bfsFrames("basic", locale).at(-1)!.state;
  s.bfsEdgeTo = [...bfs.edgeTo];
  const bfsPath: number[] = [];
  for (let x: number | null = PATH_TARGET; x !== null; x = x === START ? null : bfs.edgeTo[x])
    bfsPath.unshift(x);
  s.path = bfsPath;
  s.strip = [...bfsPath];
  s.current = null;
  push("bfs", t.bfs);
  push("end", t.end);
  return frames;
}

/** 길 비교 장면에서 DFS 길(A B D C)과 BFS 길(A C) */
export function pathFrom(edgeTo: readonly (number | null)[], target: number): number[] {
  const out: number[] = [];
  for (let x = target; x !== START; x = edgeTo[x]!) out.unshift(x);
  out.unshift(START);
  return out;
}
