// 뮤텍스: 열쇠가 하나뿐인 방 (레슨 mutex-basics). 세 시나리오:
//   guard  count = count + 1 을 r = count, r = r + 1, count = r 세 걸음으로 나누고 lock(m) 과 unlock(m) 사이에 둔다.
//          T2 는 lock(m) 에서 잠들었다가 T1 이 풀면 주인이 되어 1 을 읽고 2 를 쓴다.
//   line   T1, T2, T3 가 시각 0 에 함께 lock(m) 을 부르고 저마다 안에서 1 만큼 머문다. 기다림 0 + 1 + 2 = 3
//   long   같은 셋이 안에서 3 만큼 머문다. 기다림 0 + 3 + 6 = 9
// 풀 때 기다리던 스레드가 있으면 줄 선 차례로 넘겨 그렸다. 실제로 누가 얻을지는 스케줄링 정책이 정한다
// (POSIX pthread_mutex_unlock). guard() 는 한 줄씩 도는 작은 해석기다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Name = "T1" | "T2" | "T3";
export const NAMES: readonly Name[] = ["T1", "T2", "T3"];
/** 밖(시작 전이나 끝남), 줄(잠들어 기다림), 방(임계 구역, 주인) */
export type Place = "out" | "wait" | "room";

/** 보호하는 다섯 줄. 둘째부터 넷째 줄이 임계 구역이다 */
export const LINES = ["lock(m)", "r = count", "r = r + 1", "count = r", "unlock(m)"] as const;

export interface MutexState {
  mode: "guard" | "line";
  /** 이 시나리오에 나오는 스레드 */
  names: readonly Name[];
  place: Record<Name, Place>;
  done: Record<Name, boolean>;
  owner: Name | null;
  /** 줄 선 차례 */
  waiting: Name[];
  /** guard: 함께 쓰는 수와 스레드마다의 레지스터 r (아직 읽지 않았으면 null), 다음에 할 줄 */
  count: number;
  r: Record<Name, number | null>;
  pc: Record<Name, number>;
  /** line: 시각, 안에서 머무는 시간, 주인이 안에서 보낸 시간, 스레드마다 기다린 시간 */
  t: number;
  hold: number;
  inside: number;
  waited: Record<Name, number>;
  /** guard: 이 단계에 count 를 읽었나 썼나 */
  touch: "read" | "write" | null;
  summary: boolean;
}

const per = <T>(v: T): Record<Name, T> => ({ T1: v, T2: v, T3: v });

function start(mode: MutexState["mode"], names: readonly Name[], hold: number): MutexState {
  return {
    mode,
    names,
    place: per<Place>("out"),
    done: per(false),
    owner: null,
    waiting: [],
    count: 0,
    r: per<number | null>(null),
    pc: per(0),
    t: 0,
    hold,
    inside: 0,
    waited: per(0),
    touch: null,
    summary: false,
  };
}

/** 주인이 풀었다: 줄 맨 앞이 주인이 되어 방에 든다 (lock(m) 이 돌아온다) */
function handOff(s: MutexState) {
  const next = s.waiting.shift() ?? null;
  s.owner = next;
  if (next) {
    s.place[next] = "room";
    s.pc[next] = 1;
  }
}

/** guard: 차례표대로 한 줄씩 돌린다. 막힌 스레드는 줄로 간다 */
export function guard(schedule: readonly Name[]): MutexState[] {
  let s = start("guard", ["T1", "T2"], 0);
  const out = [structuredClone(s)];
  for (const who of schedule) {
    s = structuredClone(s);
    s.touch = null;
    const line = s.pc[who];
    if (line === 0) {
      if (s.owner === null) {
        s.owner = who;
        s.place[who] = "room";
        s.pc[who] = 1;
      } else if (s.owner !== who) {
        s.place[who] = "wait";
        s.waiting.push(who);
      }
    } else if (line === 1) {
      s.r[who] = s.count;
      s.touch = "read";
      s.pc[who] = 2;
    } else if (line === 2) {
      s.r[who] = (s.r[who] ?? 0) + 1;
      s.pc[who] = 3;
    } else if (line === 3) {
      s.count = s.r[who] ?? 0;
      s.touch = "write";
      s.pc[who] = 4;
    } else if (line === 4) {
      s.pc[who] = 5;
      s.place[who] = "out";
      s.done[who] = true;
      handOff(s);
    }
    out.push(s);
  }
  return out;
}

/** T1 이 읽은 뒤 T2 가 끼어드는 차례 */
export const GUARD_SCHEDULE: readonly Name[] = [
  "T1",
  "T1",
  "T2",
  "T1",
  "T1",
  "T1",
  "T2",
  "T2",
  "T2",
  "T2",
];

/** line: 셋이 시각 0 에 함께 lock(m) 을 부르고, 주인은 안에서 hold 만큼 머문 뒤 푼다. 시각마다 찍는다 */
export function line(hold: number): MutexState[] {
  let s = start("line", NAMES, hold);
  const out = [structuredClone(s)];
  s = structuredClone(s);
  s.owner = "T1";
  s.place.T1 = "room";
  s.place.T2 = "wait";
  s.place.T3 = "wait";
  s.waiting = ["T2", "T3"];
  out.push(s);
  while (s.owner) {
    s = structuredClone(s);
    s.t++;
    for (const w of s.waiting) s.waited[w]++;
    s.inside++;
    if (s.inside === hold) {
      const prev: Name = s.owner!;
      s.place[prev] = "out";
      s.done[prev] = true;
      s.inside = 0;
      handOff(s);
    }
    out.push(s);
  }
  return out;
}

export const totalWait = (s: MutexState) => NAMES.reduce((a, n) => a + s.waited[n], 0);

/** 이름 뒤 조사: T1(티원)은 이, T2(티투)와 T3(티쓰리)는 가 */
export const iGa = (n: Name) => (n === "T1" ? "이" : "가");

export const describe = (s: MutexState) => {
  const who = s.names
    .map(
      (n) =>
        `${n}:${s.place[n]}${s.done[n] ? "(done)" : ""}${s.mode === "guard" ? ` r=${s.r[n] ?? "-"}` : ` waited=${s.waited[n]}`}`,
    )
    .join(" ");
  const head =
    s.mode === "guard"
      ? `count ${s.count}${s.touch ? ` (${s.touch})` : ""}`
      : `t ${s.t} | inside ${s.inside}/${s.hold} | total wait ${totalWait(s)}`;
  return `${head} | owner ${s.owner ?? "-"} | waiting ${s.waiting.join(",") || "-"} | ${who}${s.summary ? " | summary" : ""}`;
};

export function scenarios(locale: Locale): Scenario<MutexState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const withSummary = (states: MutexState[], captions: string[], end: string) => {
    const frames: Frame<MutexState>[] = states.map((state, k) => ({ state, caption: captions[k] }));
    frames.push({
      state: { ...states[states.length - 1], touch: null, summary: true },
      caption: end,
    });
    return frames;
  };

  const guardStates = guard(GUARD_SCHEDULE);
  const guardFrames = withSummary(
    guardStates,
    [
      say(
        "count 는 0 입니다. 두 스레드가 m 을 잠그고 세 걸음으로 1 을 더한 뒤 풉니다.",
        "count is 0. Each thread locks m, adds 1 in three steps, and unlocks.",
      ),
      say(
        "T1 이 lock(m) 을 부릅니다. 비어 있어 T1 이 주인이 되어 방에 듭니다.",
        "T1 calls lock(m). It is free, so T1 becomes the owner and enters the room.",
      ),
      say("T1 이 count 를 읽어 r 에 0 을 담습니다.", "T1 reads count and keeps 0 in its r."),
      say(
        "이때 T2 가 lock(m) 을 부르지만 주인이 있어 줄에서 잠듭니다.",
        "Now T2 calls lock(m), but m has an owner, so T2 sleeps in the line.",
      ),
      say(
        "T1 이 r 을 1 로 만듭니다. 잠든 T2 는 CPU 를 쓰지 않습니다.",
        "T1 makes r 1. The sleeping T2 uses no CPU.",
      ),
      say("T1 이 count 에 1 을 씁니다.", "T1 writes 1 to count."),
      say(
        "T1 이 unlock(m) 으로 풀고 나갑니다. 깨어난 T2 가 주인이 됩니다.",
        "T1 calls unlock(m) and leaves. T2 wakes up and becomes the owner.",
      ),
      say(
        "T2 가 count 를 읽습니다. T1 이 쓴 1 이 보입니다.",
        "T2 reads count and sees the 1 that T1 wrote.",
      ),
      say("T2 가 r 을 2 로 만듭니다.", "T2 makes r 2."),
      say("T2 가 count 에 2 를 씁니다.", "T2 writes 2 to count."),
      say("T2 가 풀고 나갑니다. m 은 다시 비었습니다.", "T2 unlocks and leaves. m is free again."),
    ],
    say(
      "두 번 더한 것이 모두 남아 2 입니다. 대가는 T2 가 기다린 시간입니다.",
      "Both additions survive and count is 2. The price is the time T2 waited.",
    ),
  );

  const lineCaptions = (states: MutexState[], intro: string) =>
    states.map((s, k) => {
      if (k === 0) return intro;
      if (k === 1)
        return s.hold === 1
          ? say(
              "시각 0. 셋이 함께 lock(m) 을 부릅니다. T1 이 얻고 둘은 줄에서 잠듭니다.",
              "Time 0. All three call lock(m). T1 gets it; the other two sleep in the line.",
            )
          : say(
              "시각 0. 이번에도 T1 이 얻고 T2 와 T3 는 줄에서 잠듭니다.",
              "Time 0. Again T1 gets m, and T2 and T3 sleep in the line.",
            );
      const before = states[k - 1];
      if (!s.owner) return say(`시각 ${s.t}. 모두 끝났습니다.`, `Time ${s.t}. Everyone is done.`);
      if (before.owner !== s.owner) {
        const prev = before.owner!;
        return say(
          `시각 ${s.t}. ${prev} ${iGa(prev)} 풀고 나가자 ${s.owner} ${iGa(s.owner)} 주인이 됩니다.`,
          `Time ${s.t}. ${prev} unlocks and leaves, and ${s.owner} becomes the owner.`,
        );
      }
      return say(
        `시각 ${s.t}. ${s.owner} ${iGa(s.owner)} 안에 있는 동안 줄은 그대로 잠들어 있습니다.`,
        `Time ${s.t}. While ${s.owner} is inside, the line stays asleep.`,
      );
    });

  const short = line(1);
  const shortFrames = withSummary(
    short,
    lineCaptions(
      short,
      say(
        "T1, T2, T3 가 같은 m 을 쓰고, 저마다 안에서 1 만큼 머뭅니다.",
        "T1, T2 and T3 share m, and each stays inside for 1 time unit.",
      ),
    ),
    say(
      "안에서 1 씩 머물면 기다림의 합은 0 + 1 + 2 = 3 입니다.",
      "With 1 inside each, the waits add up to 0 + 1 + 2 = 3.",
    ),
  );

  const long = line(3);
  const longFrames = withSummary(
    long,
    lineCaptions(
      long,
      say(
        "이번에는 느린 일까지 안에서 하느라 저마다 3 만큼 머뭅니다.",
        "This time each thread also does slow work inside and stays for 3.",
      ),
    ),
    say(
      "3 씩 머물면 기다림의 합은 0 + 3 + 6 = 9, 세 배가 됩니다.",
      "With 3 inside each, the waits add up to 0 + 3 + 6 = 9: three times as much.",
    ),
  );

  return [
    { label: say("더하기 지키기", "Guarding an add"), frames: guardFrames },
    { label: say("셋이 줄 서기", "Three in line"), frames: shortFrames },
    { label: say("오래 쥐면", "Holding it long"), frames: longFrames },
  ];
}
