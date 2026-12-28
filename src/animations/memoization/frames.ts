// 답을 적어 두기 (DSA-008). 적어 둔 답을 꺼내 쓰기, 기다리는 물음이 쌓이는 높이, 답이 달린 조건을 빠뜨렸을 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TOP, asksWithNotes, isBase, ways } from "../repeated-subproblems/stairs";

export type MemoState =
  | {
      view: "notes";
      /** 지금까지 물은 물음의 길 */
      asked: readonly string[];
      /** 답을 얻은 물음 */
      answered: readonly string[];
      /** 적어 둔 답을 꺼내 끝낸 물음 */
      lookedUp: readonly string[];
      /** 적어 둔 칸 수와 이번에 적은 칸 수 */
      noted: readonly number[];
      fresh: number;
    }
  | {
      view: "wait";
      /** 기다리는 물음. 맨 뒤가 맨 위 */
      stack: readonly number[];
      /** 방금 답을 낸 물음 */
      answered: number;
      highest: number;
    }
  | {
      view: "limit";
      /** 종이에 남은 두 칸 걸음 수도 적나 */
      full: boolean;
      /** 물은 데까지: 0 이면 맨 위만, 1 이면 3칸 쪽, 2 면 모두 */
      upTo: 0 | 1 | 2;
      /** 종이에서 꺼낸 2칸의 답 */
      taken: number;
      total: number;
      wrong: boolean;
    };

/** 두 칸 걸음을 doubles 번까지만 쓸 때 n 칸을 오르는 방법의 수 */
export function waysWithLimit(n: number, doubles: number): number {
  if (n <= 1) return 1;
  return waysWithLimit(n - 1, doubles) + (doubles > 0 ? waysWithLimit(n - 2, doubles - 1) : 0);
}

/** 같은 문제를 풀되 칸 수만 적어 두면 나오는 (틀린) 답 */
export function waysWithBadNotes(n: number, doubles: number, notes = new Map<number, number>()) {
  if (n <= 1) return 1;
  const known = notes.get(n);
  if (known !== undefined) return known;
  const answer: number =
    waysWithBadNotes(n - 1, doubles, notes) +
    (doubles > 0 ? waysWithBadNotes(n - 2, doubles - 1, notes) : 0);
  notes.set(n, answer);
  return answer;
}

/** 물음이 쌓이고 빠지는 차례. 칸 수만 본다 */
export function waits(n: number): number[][] {
  const known = new Set<number>();
  const now: number[] = [];
  const seen: number[][] = [];
  const go = (m: number) => {
    now.push(m);
    seen.push([...now]);
    if (!isBase(m) && !known.has(m)) {
      go(m - 1);
      go(m - 2);
      known.add(m);
      seen.push([...now]);
    }
    now.pop();
  };
  go(n);
  return seen;
}

export const highest = (n: number) => Math.max(...waits(n).map((s) => s.length));

const RUN = asksWithNotes(TOP);
const PATHS = RUN.asked.map((a) => a.path);

export function scenarios(locale: Locale): Scenario<MemoState>[] {
  const ko = locale === "ko";
  const f = (state: MemoState, caption: string): Frame<MemoState> => ({ state, caption });
  /** count 번째 물음까지 물었고 noted 까지 적은 모습 */
  const notes = (count: number, noted: number, fresh = 0): MemoState => {
    const asked = PATHS.slice(0, count);
    const n = (path: string) => RUN.asked.find((a) => a.path === path)!.n;
    const lookedUp = RUN.lookedUp.map((a) => a.path).filter((p) => asked.includes(p));
    return {
      view: "notes",
      asked,
      answered: asked.filter((p) => n(p) <= noted),
      lookedUp,
      noted: Array.from({ length: noted }, (_, i) => i + 1),
      fresh,
    };
  };
  const wait = (stack: number[], answered = 0): MemoState => ({
    view: "wait",
    stack,
    answered,
    highest: highest(TOP),
  });
  return [
    {
      label: ko ? "적어 두고 꺼내기" : "Write it down",
      frames: [
        f(
          notes(1, 2),
          ko
            ? "종이를 한 장 둡니다. 1칸과 2칸의 답은 처음부터 적혀 있습니다. 이제 6칸을 묻습니다."
            : "This time we keep a sheet of notes. 1 and 2 are on it from the start. Now we ask about 6.",
        ),
        f(
          notes(6, 2),
          ko
            ? "6은 5를, 5는 4를, 4는 3을 묻습니다. 3에 필요한 2와 1의 답은 종이에 있습니다."
            : "6 asks 5, 5 asks 4, and 4 asks 3. The answers that 3 needs, 2 and 1, are on the sheet.",
        ),
        f(
          notes(6, 3, 3),
          ko
            ? "3칸의 답은 2 + 1 = 3 입니다. 답을 내면 돌아가기 전에 종이에 적습니다."
            : "The answer for 3 is 2 + 1 = 3. Before going back up, we write it on the sheet.",
        ),
        f(
          notes(7, 4, 4),
          ko
            ? "4는 2의 답도 물어 3 + 2 = 5 입니다. 이것도 적습니다."
            : "4 also asks about 2, so its answer is 3 + 2 = 5. We write that down too.",
        ),
        f(
          notes(8, 5, 5),
          ko
            ? "5는 3을 또 묻습니다. 종이에 3 이 있으니 꺼내기만 합니다. 5 + 3 = 8 을 적습니다."
            : "5 asks about 3 again. It is on the sheet, so we just read it. We write 5 + 3 = 8.",
        ),
        f(
          notes(9, 6, 6),
          ko
            ? "6이 묻는 4도 종이에 있습니다. 8 + 5 = 13 입니다. 점선 여섯은 묻지 않았습니다."
            : "The 4 that 6 asks about is there too. 8 + 5 = 13. The six dotted ones were never asked.",
        ),
      ],
    },
    {
      label: ko ? "기다리는 물음" : "Questions that wait",
      frames: [
        f(
          wait([6]),
          ko
            ? "같은 일을 기다리는 쪽에서 봅니다. 6칸을 물었습니다. 답이 아직 없습니다."
            : "The same work, seen from the waiting side. We asked about 6 and have no answer yet.",
        ),
        f(
          wait([6, 5, 4]),
          ko
            ? "6은 5의 답을, 5는 4의 답을 기다립니다. 기다리는 물음은 치우지 못하고 쌓입니다."
            : "6 waits for 5, and 5 waits for 4. A waiting question cannot be put away. They pile up.",
        ),
        f(
          wait([6, 5, 4, 3, 2]),
          ko
            ? "2칸에 닿은 때가 가장 높습니다. 다섯이 쌓였고 맨 위 하나만 일합니다."
            : "The pile is highest when we reach 2: five high. Only the one on top is at work.",
        ),
        f(
          wait([6, 5, 4], 4),
          ko
            ? "3이 답을 내고 빠지고, 이제 4가 5라는 답을 냅니다. 위에서부터 하나씩 빠집니다."
            : "3 has answered and left, and now 4 gives its answer, 5. They leave from the top.",
        ),
        f(
          wait([6], 6),
          ko
            ? "6까지 답을 냈습니다. 적어 두면 물음은 줄지만, 가장 높을 때의 높이는 그대로입니다."
            : "6 has its answer. Notes cut the number of questions, but the pile was just as high at its highest.",
        ),
      ],
    },
    {
      label: ko ? "조건을 빠뜨리면" : "A missing condition",
      frames: [
        f(
          { view: "limit", full: false, upTo: 0, taken: 0, total: 0, wrong: false },
          ko
            ? "이번에는 두 칸 걸음을 한 번까지만 씁니다. 작은 글자가 쓸 수 있는 횟수입니다. 4칸의 답은?"
            : "New rule: one double step at most. The small text says how many we may use. How many for 4?",
        ),
        f(
          { view: "limit", full: false, upTo: 1, taken: 0, total: 0, wrong: false },
          ko
            ? "마지막이 한 칸이면 3칸에서 옵니다. 2칸은 2, 1칸은 1 이라 3칸은 3 입니다. 적습니다."
            : "A single last step comes from 3. Stair 2 has 2 ways, stair 1 has 1, so 3 has 3. Noted.",
        ),
        f(
          {
            view: "limit",
            full: false,
            upTo: 2,
            taken: waysWithLimit(2, 1),
            total: waysWithBadNotes(4, 1),
            wrong: true,
          },
          ko
            ? "마지막이 두 칸이면 2칸에서 옵니다. 종이에서 2 를 꺼내 3 + 2 = 5 라고 답합니다."
            : "A double last step comes from 2. We read 2 from the sheet and answer 3 + 2 = 5.",
        ),
        f(
          {
            view: "limit",
            full: false,
            upTo: 2,
            taken: waysWithLimit(2, 0),
            total: waysWithBadNotes(4, 1),
            wrong: true,
          },
          ko
            ? "틀렸습니다. 두 칸 걸음을 끝에 썼으니, 그 앞의 2칸은 한 칸씩 오르는 1가지뿐입니다."
            : "Wrong. The double step is used at the end, so those 2 stairs can only be taken singly: 1.",
        ),
        f(
          {
            view: "limit",
            full: true,
            upTo: 2,
            taken: waysWithLimit(2, 0),
            total: waysWithLimit(4, 1),
            wrong: false,
          },
          ko
            ? "답이 쓸 수 있는 횟수에도 달렸으니 그것까지 함께 적습니다. 3 + 1 = 4 가 맞습니다."
            : "The answer also depends on the doubles left, so we note that too. 3 + 1 = 4 is right.",
        ),
      ],
    },
  ];
}

export function describe(s: MemoState): string {
  if (s.view === "notes")
    return `asked ${s.asked.length} | ${s.noted.map((n) => `${n}:${ways(n)}`).join(" ")}`;
  if (s.view === "wait") return `${s.stack.join(" ")} | answered ${s.answered || "-"}`;
  return `${s.full ? "full" : "short"} notes | up to ${s.upTo} | 2:${s.taken} -> ${s.total}`;
}
