// 훑으면서 빼기 (DSA-010). 8 을 모두 빼는 세 가지 방법을 실제로 돌려 단계를 만든다.
// 앞에서부터 빼면 당겨진 값을 건너뛰고, 뒤에서부터 빼거나 남길 것만 옮겨 적으면 모두 빠진다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 값마다 이름표를 달아 옮겨 다니는 것을 알아본다 */
export interface Item {
  id: string;
  value: number;
}
export const START: readonly Item[] = [5, 8, 8, 3, 8, 1].map((value, i) => ({
  id: `v${i}`,
  value,
}));
/** 빼려는 값 */
export const TARGET = 8;

export interface SweepState {
  way: "front" | "back" | "copy";
  /** 칸에 든 것 */
  items: readonly Item[];
  /** 지금 보는 번호. 다 훑었으면 null */
  read: number | null;
  /** 남길 것을 적을 번호. copy 에서만 쓴다 */
  write: number | null;
  /** 쓰는 칸의 수. copy 는 끝에서야 줄인다 */
  length: number;
  /** 지금까지 한 칸씩 당기거나 옮겨 적은 수 */
  moves: number;
  /** 이번에 뺀 값의 이름표 */
  removed: string | null;
  /** 지금까지 보지 않고 건너뛴 값의 이름표 */
  skipped: readonly string[];
  done: boolean;
}

type Step = Omit<SweepState, "way">;

/** 앞에서부터: 빼고 나서도 번호를 하나 올린다 */
export function sweepFront(start: readonly Item[] = START): Step[] {
  const items = [...start];
  const steps: Step[] = [];
  const skipped: string[] = [];
  let moves = 0;
  let i = 0;
  while (i < items.length) {
    const base = { write: null, skipped: [...skipped], done: false };
    if (items[i].value !== TARGET) {
      steps.push({
        ...base,
        items: [...items],
        read: i,
        length: items.length,
        moves,
        removed: null,
      });
      i++;
      continue;
    }
    const gone = items[i].id;
    steps.push({ ...base, items: [...items], read: i, length: items.length, moves, removed: gone });
    items.splice(i, 1);
    moves += items.length - i;
    if (items[i]) skipped.push(items[i].id);
    i++;
    steps.push({
      ...base,
      items: [...items],
      read: i < items.length ? i : null,
      length: items.length,
      moves,
      removed: null,
      skipped: [...skipped],
    });
    if (i < items.length && items[i].value !== TARGET) i++;
  }
  steps.push({
    items: [...items],
    read: null,
    write: null,
    length: items.length,
    moves,
    removed: null,
    skipped,
    done: true,
  });
  return steps;
}

/** 뒤에서부터: 당겨지는 것은 이미 본 값뿐이다 */
export function sweepBack(start: readonly Item[] = START): Step[] {
  const items = [...start];
  const steps: Step[] = [];
  let moves = 0;
  const base = { write: null, skipped: [], done: false };
  for (let i = items.length - 1; i >= 0; i--) {
    const hit = items[i].value === TARGET;
    const gone = hit ? items[i].id : null;
    if (hit) {
      items.splice(i, 1);
      moves += items.length - i;
    }
    steps.push({ ...base, items: [...items], read: i, length: items.length, moves, removed: gone });
  }
  steps.push({
    ...base,
    items: [...items],
    read: null,
    length: items.length,
    moves,
    removed: null,
    done: true,
  });
  return steps;
}

/** 남길 것만 앞으로 옮겨 적기: 읽는 번호와 적는 번호를 따로 둔다 */
export function sweepCopy(start: readonly Item[] = START): Step[] {
  const items = [...start];
  const steps: Step[] = [];
  let write = 0;
  let moves = 0;
  for (let read = 0; read < items.length; read++) {
    const keep = items[read].value !== TARGET;
    if (keep) {
      if (write !== read) {
        items[write] = { ...items[read], id: `${items[read].id}c` };
        moves++;
      }
      write++;
    }
    steps.push({
      items: [...items],
      read,
      write,
      length: items.length,
      moves,
      removed: keep ? null : items[read].id,
      skipped: [],
      done: false,
    });
  }
  steps.push({
    items: items.slice(0, write),
    read: null,
    write: null,
    length: write,
    moves,
    removed: null,
    skipped: [],
    done: true,
  });
  return steps;
}

export function scenarios(locale: Locale): Scenario<SweepState>[] {
  const ko = locale === "ko";
  const frames = (
    way: SweepState["way"],
    steps: readonly Step[],
    captions: readonly string[],
  ): Frame<SweepState>[] => {
    if (steps.length !== captions.length)
      throw new Error(`${way}: ${steps.length} steps, ${captions.length} captions`);
    return steps.map((s, i) => ({ state: { way, ...s }, caption: captions[i] }));
  };
  return [
    {
      label: ko ? "앞에서부터 빼기" : "From the front",
      frames: frames(
        "front",
        sweepFront(),
        ko
          ? [
              "여섯 값에서 8 을 모두 빼려 합니다. 0번은 5 라서 남깁니다.",
              "1번이 8 입니다. 이것을 뺍니다.",
              "뒤가 한 칸씩 당겨져 둘째 8 이 1번에 왔는데, 보는 번호는 2번으로 갔습니다.",
              "3번이 8 입니다. 이것도 뺍니다.",
              "1 이 3번으로 당겨졌고, 보는 번호는 4번이라 배열이 끝났습니다. 1 도 보지 않았습니다.",
              "다 훑었는데 8 이 하나 남았습니다. 당겨진 값을 건너뛴 탓입니다.",
            ]
          : [
              "Every 8 is to be removed from these six values. Number 0 is a 5, so it stays.",
              "Number 1 is an 8. It goes out.",
              "The rest moved up, so the second 8 is now number 1. But we have gone on to number 2.",
              "Number 3 is an 8. It goes out as well.",
              "The 1 moved up to number 3, but we are at number 4, past the end. It was never looked at.",
              "The sweep is over, and one 8 is still here. Values that moved up were skipped.",
            ],
      ),
    },
    {
      label: ko ? "뒤에서부터 빼기" : "From the back",
      frames: frames(
        "back",
        sweepBack(),
        ko
          ? [
              "이번에는 맨 뒤의 5번부터 앞으로 갑니다. 1 이니 남깁니다.",
              "4번의 8 을 뺐습니다. 당겨진 것은 이미 본 1 뿐입니다.",
              "3번은 3 이니 남깁니다.",
              "2번의 8 을 뺐습니다. 뒤의 둘이 당겨졌지만 둘 다 이미 본 값입니다.",
              "1번의 8 도 뺐습니다. 아직 볼 0번은 움직이지 않았습니다.",
              "0번은 5 라서 남깁니다.",
              "8 이 모두 빠졌습니다. 다만 뺄 때마다 당기느라 모두 다섯 번을 옮겼습니다.",
            ]
          : [
              "This time we start at number 5, at the back, and go toward the front. It is a 1, so it stays.",
              "The 8 at number 4 went out. Only the 1 moved up, and that has been looked at already.",
              "Number 3 is a 3, so it stays.",
              "The 8 at number 2 went out. Two values moved up, both looked at already.",
              "The 8 at number 1 went out too. Number 0, which is still to come, has not moved.",
              "Number 0 is a 5, so it stays.",
              "Every 8 is gone. But each removal moved the rest up, five moves in all.",
            ],
      ),
    },
    {
      label: ko ? "남길 것만 적기" : "Keeping the rest",
      frames: frames(
        "copy",
        sweepCopy(),
        ko
          ? [
              "읽는 번호와 적는 번호를 따로 둡니다. 0번의 5 는 남기니 적는 번호가 1 로 갑니다.",
              "1번은 8 입니다. 아무것도 적지 않고 읽는 번호만 갑니다.",
              "2번도 8 입니다. 적는 번호는 그대로 1 입니다.",
              "3번의 3 은 남길 값입니다. 1번에 옮겨 적고, 적는 번호는 2 로 갑니다.",
              "4번은 8 이라 그냥 지나갑니다.",
              "5번의 1 을 2번에 옮겨 적습니다. 적는 번호는 3 이 되었습니다.",
              "적는 번호가 곧 남은 개수입니다. 길이를 3 으로 줄이면 끝이고, 옮긴 것은 둘뿐입니다.",
            ]
          : [
              "One number for reading, one for writing. The 5 at number 0 stays, so writing moves on to 1.",
              "Number 1 is an 8. Nothing is written, and only the reading number moves.",
              "Number 2 is an 8 too. The writing number is still 1.",
              "The 3 at number 3 is to stay. It is copied to number 1, and writing moves on to 2.",
              "Number 4 is an 8, so we just pass it.",
              "The 1 at number 5 is copied to number 2. The writing number is now 3.",
              "The writing number is the count of what is left. Cut the length to 3. Only two values moved.",
            ],
      ),
    },
  ];
}

export function describe(s: SweepState): string {
  const values = s.items.slice(0, s.length).map((x) => x.value);
  const at = s.read === null ? "sweep over" : `looking at ${s.read}`;
  return `${s.way}: ${values.join(" ")}, ${at}${s.write === null ? "" : `, writing at ${s.write}`}, ${s.moves} moves`;
}
