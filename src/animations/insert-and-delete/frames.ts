// 넣기와 빼기: 배열은 밀고, 연결 리스트는 잇는다 (DSA-010). 같은 다섯 값의 같은 자리(2번)에 X 를 넣는다.
// 배열은 옮긴 수를, 목록은 걸은 수와 새로 적은 주소의 수를 실제로 돌리며 센다. 셋째는 주소를 적는 차례를 바꾼 경우다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const LETTERS = ["A", "B", "C", "D", "E"] as const;
export const NEW = "X";
/** 넣을 번호 */
export const PLACE = 2;

export interface ShiftState {
  kind: "shift";
  /** 칸에 든 것. 빈 칸은 null */
  cells: readonly (string | null)[];
  moves: number;
  /** 이번에 옮기거나 넣은 것 */
  now: string | null;
  /** X 가 아직 배열 밖에 있나 */
  waiting: boolean;
}

/** 배열의 at 번에 넣기: 맨 뒤부터 한 칸씩 민다. 단계마다 칸의 모습을 남긴다 */
export function shiftSteps(items: readonly string[], at: number, item: string) {
  const cells: (string | null)[] = [...items, null];
  const steps: { cells: (string | null)[]; now: string | null; moves: number }[] = [
    { cells: [...cells], now: null, moves: 0 },
  ];
  let moves = 0;
  for (let i = items.length; i > at; i--) {
    cells[i] = cells[i - 1];
    cells[i - 1] = null;
    moves++;
    steps.push({ cells: [...cells], now: cells[i], moves });
  }
  cells[at] = item;
  steps.push({ cells: [...cells], now: item, moves });
  return steps;
}

export interface LinkState {
  kind: "link";
  /** 노드마다 적힌 다음 노드. 비어 있으면 null, 아직 안 적었으면 undefined */
  next: Readonly<Record<string, string | null | undefined>>;
  /** 지금 서 있는 노드 */
  at: string | null;
  hops: number;
  /** 새로 적은 주소의 수 */
  writes: number;
  /** 이번에 다음 주소를 적은 노드 */
  now: string | null;
}

/** 다섯 노드를 차례로 이은 목록 */
export const chain = (): Record<string, string | null | undefined> =>
  Object.fromEntries(LETTERS.map((c, i) => [c, LETTERS[i + 1] ?? null]));

/** 맨 앞에서 닿을 수 있는 노드 */
export function reachable(next: LinkState["next"], from: string | null = LETTERS[0]): string[] {
  const out: string[] = [];
  for (let c = from; c; c = next[c] ?? null) out.push(c);
  return out;
}

export type EditState = ShiftState | LinkState;

export function scenarios(locale: Locale): Scenario<EditState>[] {
  const ko = locale === "ko";
  const shift = shiftSteps(LETTERS, PLACE, NEW);
  const shiftCaptions = ko
    ? [
        "다섯 개가 든 배열이고 뒤에 빈 칸이 하나 있습니다. 2번 자리에 X 를 넣으려 합니다.",
        "자리를 비우려고 뒤의 것을 한 칸씩 밉니다. 맨 뒤의 E 부터 옮깁니다.",
        "D 를 옮깁니다. 앞에서부터 밀었다면 뒤의 값을 덮어썼을 것입니다.",
        "C 까지 옮기자 2번 칸이 비었습니다. 모두 세 개를 옮겼습니다.",
        "빈 칸에 X 를 적습니다. 값이 백만 개였다면 옮길 것도 백만 개 가까이입니다.",
      ]
    : [
        "An array with five values and one free cell behind them. X is to go to place 2.",
        "To make room, everything behind moves over by one cell. The last value, E, goes first.",
        "Now D. Had we started from the front, each move would have overwritten the next value.",
        "Once C has moved, cell 2 is free. Three values were moved in all.",
        "X goes into the free cell. With a million values, close to a million of them would have to move.",
      ];
  const frame = (state: EditState, caption: string): Frame<EditState> => ({ state, caption });
  const link = (
    s: Partial<Omit<LinkState, "kind" | "next">> & { next: LinkState["next"] },
    caption: string,
  ) => frame({ kind: "link", at: null, hops: 0, writes: 0, now: null, ...s }, caption);

  // 제대로 잇기: 새 노드의 다음부터 적고 앞 노드를 고친다
  const before = LETTERS[PLACE - 1];
  const after = LETTERS[PLACE];
  const start: LinkState["next"] = { ...chain(), [NEW]: undefined };
  const first = { ...start, [NEW]: start[before] };
  const second = { ...first, [before]: NEW };
  const removed = { ...second, [before]: second[NEW] };
  // 차례를 바꾸기: 앞 노드를 먼저 덮어쓴다
  const lost = { ...start, [before]: NEW };
  return [
    {
      label: ko ? "배열: 밀기" : "Array: shifting",
      frames: shift.map((s, i) =>
        frame(
          {
            kind: "shift",
            cells: s.cells,
            moves: s.moves,
            now: s.now,
            waiting: i < shift.length - 1,
          },
          shiftCaptions[i],
        ),
      ),
    },
    {
      label: ko ? "목록: 잇기" : "List: linking",
      frames: [
        link(
          { next: start },
          ko
            ? "같은 다섯 개를 이은 연결 리스트입니다. 같은 자리인 B 와 C 사이에 X 를 넣으려 합니다."
            : "The same five values as a linked list. X is to go to the same place, between B and C.",
        ),
        link(
          { next: start, at: before, hops: PLACE - 1 },
          ko
            ? "고칠 노드는 앞의 B 입니다. 맨 앞에서 한 걸음 걸어 B 까지 갑니다."
            : "The node to change is the one before, B. Walking there takes one step from the front.",
        ),
        link(
          { next: first, at: before, hops: PLACE - 1, writes: 1, now: NEW },
          ko
            ? "X 의 다음에 C 를 적습니다. B 에 적힌 주소를 베끼면 됩니다."
            : "Write C as the next of X. That address can be copied from B.",
        ),
        link(
          { next: second, at: before, hops: PLACE - 1, writes: 2, now: before },
          ko
            ? "B 의 다음을 X 로 바꾸면 끝입니다. 주소 두 개를 적었고, 아무것도 옮기지 않았습니다."
            : "Change the next of B to X, and that is all. Two addresses written, and nothing was moved.",
        ),
        link(
          { next: removed, at: before, hops: PLACE - 1, writes: 1, now: before },
          ko
            ? "X 를 빼려면 B 의 다음을 다시 C 로 적습니다. 주소 하나만 고치면 목록에서 빠집니다."
            : "To take X out, make C the next of B again. Changing one address removes it from the list.",
        ),
      ],
    },
    {
      label: ko ? "차례를 바꾸면" : "Wrong order",
      frames: [
        link(
          { next: start, at: before, hops: PLACE - 1 },
          ko
            ? "이번에는 B 부터 고쳐 보겠습니다. C 의 주소는 B 에만 적혀 있습니다."
            : "This time B is changed first. The address of C is written only in B.",
        ),
        link(
          { next: lost, at: before, hops: PLACE - 1, writes: 1, now: before },
          ko
            ? "B 의 다음을 X 로 덮어썼습니다. C 의 주소가 사라졌습니다."
            : "The next of B is overwritten with X. The address of C is gone.",
        ),
        link(
          { next: lost, at: NEW, hops: PLACE, writes: 1 },
          ko
            ? "X 의 다음에 적을 주소를 이제 아무도 모릅니다. C, D, E 를 잃었습니다."
            : "Nobody knows any more what to write as the next of X. C, D and E are lost.",
        ),
        link(
          { next: second, at: before, hops: PLACE - 1, writes: 2, now: before },
          ko
            ? `그래서 새 노드의 다음을 먼저 적고, 그다음에 앞 노드를 고칩니다. ${after} 를 잃지 않습니다.`
            : `So write the next of the new node first, and change the node before it afterwards. ${after} is safe.`,
        ),
      ],
    },
  ];
}

export function describe(s: EditState): string {
  if (s.kind === "shift")
    return `cells ${s.cells.map((c) => c ?? "empty").join(" ")}, moved ${s.moves}${s.waiting ? ", X waiting" : ""}`;
  const lost = LETTERS.filter((c) => !reachable(s.next).includes(c));
  return `list ${reachable(s.next).join(" ")}, ${s.hops} steps, ${s.writes} addresses written${lost.length ? `, lost ${lost.join(" ")}` : ""}`;
}
