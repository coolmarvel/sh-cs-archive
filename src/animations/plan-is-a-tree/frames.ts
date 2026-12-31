// 실행 계획은 나무다 (DB-011): 들여 쓴 글을 나무로 옮기고, 위에서 한 줄씩 달라고 하는 모습과, 다 받아야 시작하는 정렬을 본다.
// 부모는 들여 쓴 깊이로 찾고, 읽은 줄과 버린 줄은 조건을 실제로 견주어 센다. 값은 표의 처음 일곱 줄에 든 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

/** EXPLAIN 이 보여 준 할 일. 조건과 비용은 덜어 냈다 */
export const LINES = [
  { id: "limit", depth: 0, text: "Limit" },
  { id: "sort", depth: 1, text: "Sort" },
  { id: "join", depth: 2, text: "Hash Join" },
  { id: "orders", depth: 3, text: "Seq Scan on orders" },
  { id: "hash", depth: 3, text: "Hash" },
  { id: "customers", depth: 4, text: "Seq Scan on customers" },
] as const;
/** 줄 앞의 빈칸. 뿌리의 아래는 두 칸, 그 아래부터 여섯 칸씩 더 들어간다 */
export const indent = (depth: number) => (depth ? 2 + 6 * (depth - 1) : 0);
export const written = (i: number) => (LINES[i].depth ? "->  " : "") + LINES[i].text;
/** 위로 거슬러 처음 만나는, 덜 들여 쓴 줄 */
export function parentOf(i: number): number | undefined {
  for (let k = i - 1; k >= 0; k--) if (LINES[k].depth < LINES[i].depth) return k;
}

export const AMOUNTS = [37052, 33527, 28489, 62163, 48201, 75298, 29675];
export const ROWS = 1_000_000;
export const OVER = 50_000;
export const WANTED = 2;

export interface TextState {
  kind: "text";
  /** 나무로 옮긴 줄의 수 */
  read: number;
  flow: boolean;
}
export interface PullState {
  kind: "pull";
  /** 스캔이 읽은 줄의 수 */
  read: number;
  /** 위로 올린 줄의 번호 */
  sent: number[];
  /** 위에서 다음 줄을 달라고 했나 */
  asking: boolean;
  /** 더 달라고 하지 않아 끝났나 */
  stopped: boolean;
}
export interface SortState {
  kind: "sort";
  /** 정렬이 받은 값. 다 받으면 큰 차례로 놓는다 */
  held: number[];
  sorted: boolean;
  /** 위로 올린 값의 수 */
  out: number;
}
export type TreeState = TextState | PullState | SortState;

export const SORTED = AMOUNTS.slice(0, 6);

export function describe(s: TreeState): string {
  if (s.kind === "text")
    return LINES.slice(0, s.read)
      .map(({ id }, i) => {
        const up = parentOf(i);
        return up === undefined ? id : `${id} under ${LINES[up].id}`;
      })
      .concat(s.flow ? "rows flow up" : [], s.read ? [] : "text only")
      .join(", ");
  if (s.kind === "pull")
    return `read ${s.read}, passed ${s.sent.map((i) => AMOUNTS[i]).join(" ") || "none"}${s.asking ? ", next?" : s.stopped ? ", stopped" : ""}`;
  return `held ${s.held.join(" ") || "none"}${s.sorted ? ", sorted" : ""}, out ${s.out}`;
}

export function scenarios(locale: Locale): Scenario<TreeState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const text = (read: number, caption: string, flow = false): Frame<TreeState> => ({
    state: { kind: "text", read, flow },
    caption,
  });
  const texts = [
    text(
      0,
      say(
        "실행 계획은 들여 쓴 글로 나옵니다. 한 줄에 할 일이 하나씩 적혀 있습니다.",
        "A plan comes as indented text. Each line names one job to do.",
      ),
    ),
    text(
      1,
      say(
        "맨 위에 적힌 일이 뿌리입니다. 결과를 내보내는 마지막 일입니다.",
        "The top line is the root. It is the last job, the one that hands out the result.",
      ),
    ),
    text(
      2,
      say(
        "더 들여 쓴 일은 그 위에 적힌 일의 아래로 갑니다. 정렬이 Limit 에 줄을 건넵니다.",
        "A line indented further goes under the job above it. Sort hands its rows to Limit.",
      ),
    ),
    text(
      3,
      say(
        "조인은 정렬보다 더 들어갔으니 정렬의 아래입니다.",
        "The join is indented further than the sort, so it goes under the sort.",
      ),
    ),
    text(
      4,
      say(
        "주문 표를 읽는 일은 조인의 아래에 달립니다.",
        "Reading the orders table hangs under the join.",
      ),
    ),
    text(
      5,
      say(
        "앞의 일과 똑같이 들여 썼으니 형제입니다. 조인은 두 곳에서 줄을 받습니다.",
        "This line has the same indent as the one before, so they are siblings. The join has two sources.",
      ),
    ),
    text(
      6,
      say(
        "아래에 아무것도 없는 일이 잎입니다. 표를 읽는 일은 잎에서 합니다.",
        "A job with nothing under it is a leaf. Tables are read at the leaves.",
      ),
    ),
    text(
      6,
      say(
        "줄은 잎에서 뿌리로 올라갑니다. 그래서 계획은 안쪽부터 바깥으로 읽습니다.",
        "Rows climb from the leaves to the root, so read a plan from the inside out.",
      ),
      true,
    ),
  ];

  const pulls: Frame<TreeState>[] = [];
  const sent: number[] = [];
  let read = 0;
  const pull = (asking: boolean, caption: string, stopped = false) =>
    pulls.push({ state: { kind: "pull", read, sent: [...sent], asking, stopped }, caption });
  /** 조건에 맞는 줄이 나올 때까지 읽는다 */
  const next = () => {
    while (AMOUNTS[read++] <= OVER);
    sent.push(read - 1);
  };
  pull(
    false,
    say(
      "금액이 50,000보다 큰 주문을 두 줄만 달라는 질의입니다. 할 일은 둘입니다.",
      "The query wants just two orders with an amount over 50,000. There are two jobs.",
    ),
  );
  pull(
    true,
    say(
      "위에 있는 Limit 이 먼저 한 줄을 달라고 합니다. 부탁은 위에서 아래로 갑니다.",
      "Limit, on top, asks for one row first. Requests travel from top to bottom.",
    ),
  );
  next();
  pull(
    false,
    say(
      "스캔은 맞는 줄이 나올 때까지 읽습니다. 셋을 버리고 넷째 줄을 올립니다.",
      "The scan reads until a row matches. It drops three and passes the fourth up.",
    ),
  );
  pull(
    true,
    say(
      "한 줄을 받은 Limit 이 다음 줄을 달라고 합니다. 스캔은 멈춘 곳에서 이어 읽습니다.",
      "With one row in hand, Limit asks for the next. The scan goes on from where it stopped.",
    ),
  );
  next();
  pull(
    false,
    say(
      "한 줄을 더 버리고 여섯째 줄을 올립니다. 두 줄이 다 찼습니다.",
      "It drops one more and passes the sixth row up. That makes two.",
    ),
  );
  pull(
    false,
    say(
      "Limit 이 더 달라고 하지 않으니 스캔도 여섯 줄에서 끝납니다. 표는 100만 줄입니다.",
      "Limit asks for no more, so the scan ends after six rows. The table has 1,000,000.",
    ),
    true,
  );

  const sort = (held: number, out: number, caption: string): Frame<TreeState> => {
    const got = SORTED.slice(0, held);
    const sorted = held === SORTED.length;
    return {
      state: { kind: "sort", held: sorted ? got.sort((a, b) => b - a) : got, sorted, out },
      caption,
    };
  };
  const sorts = [
    sort(
      0,
      0,
      say(
        "큰 값부터 달라고 하면 정렬이 끼어듭니다. 여섯 줄로 줄여서 봅니다.",
        "Ask for the largest first, and a sort steps in. Here it is with just six rows.",
      ),
    ),
    sort(
      3,
      0,
      say(
        "세 줄을 받았지만 위로는 하나도 보내지 못합니다. 뒤에 더 큰 값이 있을지 모릅니다.",
        "It has three rows but can pass none up. A larger value may still be coming.",
      ),
    ),
    sort(
      6,
      0,
      say(
        "마지막 줄까지 받고 나서야 큰 값부터 늘어놓습니다.",
        "Only after the last row arrives can it line them up, largest first.",
      ),
    ),
    sort(
      6,
      1,
      say(
        "이제야 첫 줄이 올라갑니다. 한 줄만 필요해도 아래는 끝까지 읽었습니다.",
        "Now the first row goes up. Even if one row was enough, everything below was read.",
      ),
    ),
    sort(
      6,
      3,
      say(
        "다음 줄부터는 기다릴 것이 없습니다. 모두 모아야 하는 일은 첫 줄이 늦습니다.",
        "The next rows need no waiting. A job that must gather everything is late with its first row.",
      ),
    ),
  ];

  return [
    { label: say("글을 나무로", "From text to a tree"), frames: texts },
    { label: say("한 줄씩 달라고 하기", "Asking row by row"), frames: pulls },
    { label: say("다 모아야 하는 일", "A job that gathers everything"), frames: sorts },
  ];
}
