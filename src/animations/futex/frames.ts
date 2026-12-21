// 다툴 때만 커널로: futex (레슨 futex). glibc 2.41 의 낮은 수준 잠금(nptl/lowlevellock.c, sysdeps/nptl/lowlevellock.h)을
// 한 명령씩 돌리는 모형이다. 낱말 값의 뜻은 glibc 의 약속: 0 비어 있음, 1 잠김(기다리는 이 없음), 2 잠김(기다리는 이가 있을 수 있음).
//   잠그기: cmpxchg 로 0 을 1 로. 실패하면 xchg 로 2 를 쓰고, 옛 값이 0 이 아니면 FUTEX_WAIT(2) 로 잠든다. 깨면 다시 xchg 2.
//   풀기:   xchg 로 0 을 쓴다. 옛 값이 1 보다 크면 FUTEX_WAKE(1) 로 하나를 깨운다.
// 세 시나리오: 다툼 없음(호출 0 번), 다툼(실험의 strace 와 같은 WAIT 1, WAKE 2), 깨우기를 놓치지 않기(WAIT 가 EAGAIN).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2";

/** 이 단계에 한 일 하나 */
export type Act =
  | { kind: "cas"; who: Who; ok: boolean; saw: number }
  | { kind: "xchg"; who: Who; put: number; old: number }
  | { kind: "wait"; who: Who; slept: boolean }
  | { kind: "wake"; who: Who; woke: number };

export interface FutexState {
  /** futex 낱말 (사용자 공간의 32 비트 정수) */
  word: number;
  owner: Who | null;
  /** 커널의 기다림 줄 */
  queue: Who[];
  /** 스레드마다 마지막으로 한 일 */
  last: Record<Who, Act | null>;
  /** 이 단계에 한 스레드 */
  turn: Who | null;
  /** 시스템 호출 횟수 */
  waits: number;
  wakes: number;
  summary: boolean;
}

const start = (): FutexState => ({
  word: 0,
  owner: null,
  queue: [],
  last: { T1: null, T2: null },
  turn: null,
  waits: 0,
  wakes: 0,
  summary: false,
});

type Op = "cas" | "xchg2" | "wait" | "unlock" | "wake";

/** 명령 하나. 낱말과 커널 줄을 실제로 바꾼다 */
export function step(prev: FutexState, who: Who, op: Op): FutexState {
  const s = structuredClone(prev);
  s.turn = who;
  let act: Act;
  if (op === "cas") {
    const ok = s.word === 0;
    act = { kind: "cas", who, ok, saw: s.word };
    if (ok) {
      s.word = 1;
      s.owner = who;
    }
  } else if (op === "xchg2") {
    const old = s.word;
    s.word = 2;
    if (old === 0) s.owner = who;
    act = { kind: "xchg", who, put: 2, old };
  } else if (op === "wait") {
    // 커널은 낱말이 아직 2 인지 보고, 그때만 재운다. 비교와 잠들기는 한 덩어리다
    s.waits += 1;
    const slept = s.word === 2;
    if (slept) s.queue.push(who);
    act = { kind: "wait", who, slept };
  } else if (op === "unlock") {
    const old = s.word;
    s.word = 0;
    s.owner = null;
    act = { kind: "xchg", who, put: 0, old };
  } else {
    s.wakes += 1;
    const woken = s.queue.shift();
    act = { kind: "wake", who, woke: woken ? 1 : 0 };
  }
  s.last[who] = act;
  return s;
}

/** 시나리오마다 명령의 차례. 앞 명령의 결과를 보고 glibc 가 고르는 다음 명령을 그대로 적었다 (frames.test.ts 가 확인) */
export const PLANS: Record<"free" | "contended" | "race", readonly (readonly [Who, Op])[]> = {
  free: [
    ["T1", "cas"],
    ["T1", "unlock"],
    ["T2", "cas"],
    ["T2", "unlock"],
  ],
  contended: [
    ["T1", "cas"],
    ["T2", "cas"],
    ["T2", "xchg2"],
    ["T2", "wait"],
    ["T1", "unlock"],
    ["T1", "wake"],
    ["T2", "xchg2"],
    ["T2", "unlock"],
    ["T2", "wake"],
  ],
  race: [
    ["T2", "cas"],
    ["T2", "xchg2"],
    ["T1", "unlock"],
    ["T1", "wake"],
    ["T2", "wait"],
    ["T2", "xchg2"],
    ["T2", "unlock"],
    ["T2", "wake"],
  ],
};

export function run(plan: keyof typeof PLANS): FutexState[] {
  let s = start();
  if (plan === "race") {
    // T1 이 이미 쥐고 있다 (cmpxchg 0 -> 1 을 마친 뒤)
    s = { ...step(s, "T1", "cas"), turn: null };
  }
  const out = [s];
  for (const [who, op] of PLANS[plan]) {
    s = step(s, who, op);
    out.push(s);
  }
  return out;
}

// queued: 이 스레드가 아직 커널 줄에 있는가. 잠들었다 깨어난 뒤에는 woken 으로 적는다
const actText = (a: Act | null, queued: boolean) => {
  if (!a) return "-";
  if (a.kind === "cas") return `cmpxchg 0->1 ${a.ok ? "ok" : `failed (saw ${a.saw})`}`;
  if (a.kind === "xchg") return `xchg ${a.put} (old ${a.old})`;
  if (a.kind === "wait")
    return `FUTEX_WAIT(2) ${a.slept ? (queued ? "sleeps" : "woken") : "EAGAIN"}`;
  return `FUTEX_WAKE(1) = ${a.woke}`;
};

export const describe = (s: FutexState) =>
  `word ${s.word} | owner ${s.owner ?? "-"} | kernel queue ${s.queue.join(",") || "-"} | FUTEX_WAIT ${s.waits} | FUTEX_WAKE ${s.wakes} | T1 ${actText(
    s.last.T1,
    s.queue.includes("T1"),
  )} | T2 ${actText(s.last.T2, s.queue.includes("T2"))}${s.turn ? ` | turn ${s.turn}` : ""}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<FutexState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (plan: keyof typeof PLANS, captions: [string, string][], end: [string, string]) => {
    const states = run(plan);
    const frames: Frame<FutexState>[] = states.map((state, k) => ({
      state,
      caption: say(...captions[k]),
    }));
    frames.push({
      state: { ...states[states.length - 1], turn: null, summary: true },
      caption: say(...end),
    });
    return frames;
  };

  const free = build(
    "free",
    [
      [
        "낱말은 0, 비어 있습니다. 커널 줄도 비었고 호출은 0 번입니다.",
        "The word is 0: free. The kernel queue is empty and no calls have been made.",
      ],
      [
        "T1 이 cmpxchg 로 0 을 1 로 바꿉니다. 커널에 가지 않고 잠갔습니다.",
        "T1 uses cmpxchg to turn 0 into 1. It locked without entering the kernel.",
      ],
      [
        "T1 이 xchg 로 0 을 씁니다. 옛 값이 1 이라 깨울 이가 없습니다.",
        "T1 writes 0 with xchg. The old value was 1, so there is no one to wake.",
      ],
      ["T2 도 0 을 1 로 바꿔 잠급니다.", "T2 also turns 0 into 1 and locks."],
      [
        "T2 가 풉니다. 옛 값 1, 이번에도 커널 호출은 없습니다.",
        "T2 unlocks. Old value 1, and again no kernel call.",
      ],
    ],
    [
      "다툼이 없으면 잠그고 풀기가 모두 사용자 공간에서 끝납니다. 호출 0 번.",
      "Without contention, locking and unlocking finish in user space. Zero calls.",
    ],
  );

  const contended = build(
    "contended",
    [
      [
        "이번에는 T1 이 쥔 동안 T2 가 잠그려 합니다.",
        "This time T2 tries to lock while T1 holds the lock.",
      ],
      ["T1 이 0 을 1 로 바꿔 잠급니다.", "T1 turns 0 into 1 and locks."],
      [
        "T2 의 cmpxchg 는 실패합니다. 낱말이 0 이 아니라 1 이었습니다.",
        "T2's cmpxchg fails. The word was 1, not 0.",
      ],
      [
        "T2 가 xchg 로 2 를 씁니다. 옛 값이 1 이라 아직 얻지 못했습니다.",
        "T2 writes 2 with xchg. The old value was 1, so it still lacks the lock.",
      ],
      [
        "T2 가 FUTEX_WAIT(2) 를 부릅니다. 낱말이 2 라서 커널 줄에서 잠듭니다.",
        "T2 calls FUTEX_WAIT(2). The word is 2, so it sleeps in the kernel queue.",
      ],
      [
        "T1 이 xchg 로 0 을 씁니다. 옛 값이 2 라 누가 기다릴 수 있습니다.",
        "T1 writes 0 with xchg. The old value was 2, so someone may be waiting.",
      ],
      [
        "T1 이 FUTEX_WAKE(1) 을 부릅니다. 커널이 T2 를 깨우고 1 을 돌려줍니다.",
        "T1 calls FUTEX_WAKE(1). The kernel wakes T2 and returns 1.",
      ],
      [
        "깬 T2 가 xchg 로 2 를 씁니다. 옛 값 0, 이제 T2 가 쥐었습니다.",
        "The woken T2 writes 2 with xchg. Old value 0: now T2 holds the lock.",
      ],
      [
        "T2 가 풉니다. 낱말이 2 였으니 옛 값도 2 입니다.",
        "T2 unlocks. The word was 2, so the old value is 2.",
      ],
      [
        "그래서 FUTEX_WAKE(1) 을 한 번 더 부르지만 깨울 이가 없어 0 입니다.",
        "So it calls FUTEX_WAKE(1) once more, but there is no one to wake: 0.",
      ],
    ],
    [
      "다툼 한 번에 호출 셋: WAIT 하나, WAKE 둘. 그중 하나는 헛걸음입니다.",
      "One contention, three calls: one WAIT and two WAKEs, one of which woke no one.",
    ],
  );

  const race = build(
    "race",
    [
      [
        "T1 이 이미 쥐고 있어 낱말은 1 입니다. T2 가 잠그려 합니다.",
        "T1 already holds the lock, so the word is 1. T2 tries to lock.",
      ],
      ["T2 의 cmpxchg 는 1 을 보고 실패합니다.", "T2's cmpxchg sees 1 and fails."],
      [
        "T2 가 xchg 로 2 를 씁니다. 옛 값 1, 이제 잠들 생각입니다.",
        "T2 writes 2 with xchg. Old value 1, so it plans to sleep.",
      ],
      [
        "그 틈에 T1 이 풉니다. xchg 로 0, 옛 값 2 입니다.",
        "In that gap T1 unlocks: xchg 0, old value 2.",
      ],
      [
        "T1 의 FUTEX_WAKE(1) 은 0 입니다. T2 가 아직 커널 줄에 없습니다.",
        "T1's FUTEX_WAKE(1) returns 0. T2 is not in the kernel queue yet.",
      ],
      [
        "T2 의 FUTEX_WAIT(2) 는 낱말이 0 이라 EAGAIN 으로 바로 돌아옵니다.",
        "T2's FUTEX_WAIT(2) sees 0 instead of 2 and returns EAGAIN at once.",
      ],
      [
        "T2 가 다시 xchg 로 2 를 씁니다. 옛 값 0, T2 가 쥐었습니다.",
        "T2 writes 2 with xchg again. Old value 0: T2 holds the lock.",
      ],
      ["T2 가 풉니다. 옛 값 2 입니다.", "T2 unlocks. The old value is 2."],
      [
        "FUTEX_WAKE(1) 을 부르지만 깨울 이가 없어 0 입니다.",
        "It calls FUTEX_WAKE(1), but there is no one to wake: 0.",
      ],
    ],
    [
      "커널이 값을 보고 재우므로 깨우기가 먼저 와도 T2 는 잠들지 않습니다.",
      "The kernel checks the value before sleeping, so an early wake-up is never lost.",
    ],
  );

  return [
    { label: say("다툼 없음", "No contention"), frames: free },
    { label: say("다툼", "Contention"), frames: contended },
    { label: say("먼저 온 깨우기", "Early wake-up"), frames: race },
  ];
}
