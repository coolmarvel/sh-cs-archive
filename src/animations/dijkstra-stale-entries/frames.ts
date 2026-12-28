// 우선순위 큐와 낡은 항목 (DSA-003). 값이 줄 때 새로 넣고 낡은 것을 버리기, 버리지 않기, 넣어 둔 것을 고치기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import { TOWN, relax, roadsFrom, startNotes, type Notes } from "../weighted-paths/roads";

export type Way = "drop" | "keep" | "move";

export interface Entry {
  /** 넣은 차례. 같은 곳이 두 번 들어갈 수 있어 번호로 구별한다 */
  no: number;
  id: Id;
  cost: number;
}

export interface QueueState {
  view: Way;
  /** 작은 것부터 늘어놓은 큐 */
  queue: readonly Entry[];
  /** 방금 꺼낸 것 */
  out: Entry | null;
  /** 이미 확정한 곳의 낡은 것이었나 */
  stale: boolean;
  /** 이번에 새로 넣은 것과 제자리에서 고친 것의 번호 */
  added: readonly number[];
  moved: readonly number[];
  settled: readonly Id[];
  notes: Notes;
  /** 지금까지 넣은 수, 버린 수, 길을 본 수 */
  pushes: number;
  dropped: number;
  looks: number;
}

export function run(way: Way): QueueState[] {
  let s: QueueState = {
    view: way,
    queue: [{ no: 0, id: "A", cost: 0 }],
    out: null,
    stale: false,
    added: [0],
    moved: [],
    settled: [],
    notes: startNotes("A"),
    pushes: 1,
    dropped: 0,
    looks: 0,
  };
  const all = [s];
  while (s.queue.length) {
    const [out, ...rest] = s.queue;
    const stale = s.settled.includes(out.id);
    let { notes, pushes, looks } = s;
    let queue: Entry[] = rest;
    const added: number[] = [];
    const moved: number[] = [];
    // 낡은 것을 버리지 않으면 그곳의 길을 또 본다
    if (!stale || way === "keep")
      for (const { to } of roadsFrom(TOWN, out.id)) {
        looks++;
        const next = relax(notes, TOWN, out.id, to);
        if (next === notes) continue;
        notes = next;
        const old = way === "move" ? queue.find((e) => e.id === to) : undefined;
        if (old) {
          queue = queue.map((e) => (e === old ? { ...old, cost: next[to].cost } : e));
          moved.push(old.no);
        } else {
          queue = [...queue, { no: pushes, id: to, cost: next[to].cost }];
          added.push(pushes++);
        }
      }
    queue = [...queue].sort((a, b) => a.cost - b.cost || a.no - b.no);
    s = {
      view: way,
      queue,
      out,
      stale,
      added,
      moved,
      settled: stale ? s.settled : [...s.settled, out.id],
      notes,
      pushes,
      dropped: s.dropped + (stale && way === "drop" ? 1 : 0),
      looks,
    };
    all.push(s);
  }
  return all;
}

export const DROP = run("drop");
export const KEEP = run("keep");
export const MOVE = run("move");

export function scenarios(locale: Locale): Scenario<QueueState>[] {
  const ko = locale === "ko";
  const f = (state: QueueState, caption: string): Frame<QueueState> => ({ state, caption });
  return [
    {
      label: ko ? "새로 넣고 버리기" : "Push and discard",
      frames: [
        f(
          DROP[0],
          ko
            ? "가장 작은 것을 고르는 일을 우선순위 큐에 맡깁니다. 처음에는 A 0 하나입니다."
            : "A priority queue picks the smallest for us. It starts with just A 0.",
        ),
        f(
          DROP[1],
          ko
            ? "A 를 꺼내 확정하고, B 4 와 C 1 을 넣습니다. 맨 앞은 늘 가장 작은 것입니다."
            : "We take out A, settle it, and push B 4 and C 1. The front is always the smallest.",
        ),
        f(
          DROP[2],
          ko
            ? "C 를 확정하니 B 가 3 으로 줍니다. 큐 속의 B 4 는 그대로 두고 B 3 을 새로 넣습니다."
            : "With C settled, B drops to 3. We leave the old B 4 in the queue and push a new B 3.",
        ),
        f(
          DROP[3],
          ko
            ? "B 3 을 꺼내 확정합니다. D 도 8 로 줄어 새로 넣습니다. D 가 둘입니다."
            : "We take out B 3 and settle B. D drops to 8 and is pushed anew. Now there are two of D.",
        ),
        f(
          DROP[4],
          ko
            ? "B 4 가 나왔습니다. B 는 벌써 3 으로 확정했습니다. 낡은 것이니 버립니다."
            : "Out comes B 4. But B has been settled at 3. This entry is stale, so we discard it.",
        ),
        f(
          DROP[5],
          ko
            ? "D 8 을 꺼내 확정하고 E 11 을 넣습니다."
            : "We take out D 8, settle D, and push E 11.",
        ),
        f(DROP[6], ko ? "D 9 도 낡았습니다. 버립니다." : "D 9 is stale as well. We discard it."),
        f(
          DROP[7],
          ko
            ? "E 11 을 꺼내면 끝입니다. 일곱 번 넣고 일곱 번 꺼냈고, 그 가운데 둘은 버렸습니다."
            : "E 11 is the last one. Seven were pushed and seven taken out. Two of them were discarded.",
        ),
      ],
    },
    {
      label: ko ? "버리지 않으면" : "Without discarding",
      frames: [
        f(
          KEEP[3],
          ko
            ? "세 곳을 확정한 때입니다. 여기까지 길을 여덟 번 봤습니다. 이번에는 버리지 않아 봅니다."
            : "Three places are settled, after eight looks at roads. This time we discard nothing.",
        ),
        f(
          KEEP[4],
          ko
            ? "B 4 를 꺼내 B 에서 가는 길 셋을 또 봅니다. 고칠 것은 하나도 없습니다."
            : "We take out B 4 and look at the three roads of B again. There is nothing to fix.",
        ),
        f(
          KEEP[5],
          ko
            ? "D 8 을 꺼내 길 셋을 보고 E 11 을 넣습니다. 여기까지는 해야 할 일입니다."
            : "D 8 comes out. We look at its three roads and push E 11. This had to be done.",
        ),
        f(
          KEEP[6],
          ko
            ? "D 9 를 꺼내 D 의 길 셋을 또 봅니다. 이번에도 헛일입니다."
            : "D 9 comes out, and we look at the same three roads again. Another waste.",
        ),
        f(
          KEEP[7],
          ko
            ? "답은 같습니다. 그런데 열두 번이면 될 것을 열여덟 번 봤습니다."
            : "The answers are the same. But it took eighteen looks, and twelve would have done.",
        ),
      ],
    },
    {
      label: ko ? "넣어 둔 것을 고치면" : "Changing in place",
      frames: [
        f(
          MOVE[1],
          ko
            ? "이번에는 곳마다 하나씩만 넣습니다. A 를 확정하고 B 4 와 C 1 을 넣었습니다."
            : "Now each place gets only one entry. A is settled, and B 4 and C 1 have been pushed.",
        ),
        f(
          MOVE[2],
          ko
            ? "C 를 확정하니 B 가 3 으로 줍니다. 큐 속의 B 를 찾아 4 를 3 으로 고칩니다."
            : "With C settled, B drops to 3. We find B in the queue and change its 4 into a 3.",
        ),
        f(
          MOVE[3],
          ko
            ? "B 를 확정하고, 큐 속의 D 를 9 에서 8 로 고칩니다."
            : "We settle B and change the D in the queue from 9 to 8.",
        ),
        f(MOVE[4], ko ? "D 를 확정하고 E 11 을 넣습니다." : "We settle D and push E 11."),
        f(
          MOVE[5],
          ko
            ? "다섯 번 넣고 다섯 번 꺼냈습니다. 대신 누가 큐의 몇째 칸에 있는지 늘 알아야 합니다."
            : "Five pushed, five taken out. The price: we must always know who sits in which cell.",
        ),
      ],
    },
  ];
}

const entry = (e: Entry) => `${e.id} ${e.cost}`;

export function describe(s: QueueState): string {
  const parts = [`${s.view}: queue ${s.queue.map(entry).join(", ") || "empty"}`];
  if (s.out) parts.push(`out ${entry(s.out)}${s.stale ? " (stale)" : ""}`);
  parts.push(`settled ${s.settled.join(" ") || "none"}`);
  parts.push(`${s.pushes} pushed, ${s.dropped} discarded, ${s.looks} looks`);
  return parts.join("; ");
}
