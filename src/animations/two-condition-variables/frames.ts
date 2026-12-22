// 조건 변수 둘: 맞는 쪽만 깨우기 (레슨 two-condition-variables). 세 시나리오:
//   one-cv     OSTEP 그림 30.11. 버퍼 1칸, 조건 변수 하나 + signal. C1 이 깨운 쪽이 P 가 아니라 C2 라서 셋 모두 잠듦.
//   two-cv     OSTEP 그림 30.12. not_full 과 not_empty 둘로 나눠 소비자는 생산자만, 생산자는 소비자만 깨움.
//   broadcast  조건 변수 하나 + broadcast(covering condition). 모두 깨워 P 도 진행하지만 C2 가 헛깨어나 다시 잠듦.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type Who = "P" | "C1" | "C2";
export const WHOS: readonly Who[] = ["P", "C1", "C2"];
/** ready: 실행 대기, room: 잠금 m 보유, cv: 단일 대기열, notFull/notEmpty: 나눈 대기열 */
export type Place = "ready" | "room" | "cv" | "notFull" | "notEmpty";

export interface TwoCvState {
  mode: "one-cv" | "two-cv" | "broadcast";
  place: Record<Who, Place>;
  owner: Who | null;
  buf: string | null;
  bufTouch: "put" | "take" | null;
  /** 단일 대기열 또는 두 대기열의 줄 순서 */
  cvQueue: Who[];
  notFullQueue: Who[];
  notEmptyQueue: Who[];
  active: readonly Who[];
  wastedWakeups: number;
  allAsleep: boolean;
  summary: boolean;
}

const clone = (s: TwoCvState): TwoCvState => structuredClone(s);

function init(mode: TwoCvState["mode"]): TwoCvState {
  return {
    mode,
    place: { P: "ready", C1: "ready", C2: "ready" },
    owner: null,
    buf: null,
    bufTouch: null,
    cvQueue: [],
    notFullQueue: [],
    notEmptyQueue: [],
    active: [],
    wastedWakeups: 0,
    allAsleep: false,
    summary: false,
  };
}

export function runOneCv(): TwoCvState[] {
  const out: TwoCvState[] = [init("one-cv")];
  const step = (fn: (s: TwoCvState) => void) => {
    const next = clone(out[out.length - 1]);
    next.bufTouch = null;
    fn(next);
    out.push(next);
  };

  // 1: C1 이 빈 버퍼 보고 cv 에 잠듦
  step((s) => {
    s.place.C1 = "cv";
    s.cvQueue = ["C1"];
    s.active = ["C1"];
  });
  // 2: C2 도 빈 버퍼 보고 cv 에 잠듦
  step((s) => {
    s.place.C2 = "cv";
    s.cvQueue = ["C1", "C2"];
    s.active = ["C2"];
  });
  // 3: P 가 A 를 넣고 signal(cv) -> C1 깨움
  step((s) => {
    s.owner = "P";
    s.place.P = "room";
    s.buf = "A";
    s.bufTouch = "put";
    s.cvQueue = ["C2"];
    s.place.C1 = "ready";
    s.active = ["P", "C1"];
  });
  // 4: P 가 두 번째 값을 넣으려다 가득 찬 [A] 를 보고 cv 에 잠듦
  step((s) => {
    s.owner = null;
    s.place.P = "cv";
    s.cvQueue = ["C2", "P"];
    s.active = ["P"];
  });
  // 5: C1 이 A 를 꺼내고 signal(cv) -> 앞의 C2 를 깨움! (P 가 아님!)
  step((s) => {
    s.owner = "C1";
    s.place.C1 = "room";
    s.buf = null;
    s.bufTouch = "take";
    s.cvQueue = ["P"];
    s.place.C2 = "ready";
    s.active = ["C1", "C2"];
  });
  // 6: C1 이 다음 값을 꺼내려다 빈 버퍼를 보고 cv 에 잠듦
  step((s) => {
    s.owner = null;
    s.place.C1 = "cv";
    s.cvQueue = ["P", "C1"];
    s.active = ["C1"];
  });
  // 7: 깨어난 C2 가 while 로 보니 버퍼가 비었음 -> 도로 cv 에 잠듦! 셋 다 잠듦!
  step((s) => {
    s.place.C2 = "cv";
    s.cvQueue = ["P", "C1", "C2"];
    s.wastedWakeups = 1;
    s.allAsleep = true;
    s.active = ["C2"];
  });
  // 8: 정리
  step((s) => {
    s.active = [];
    s.summary = true;
  });
  return out;
}

export function runTwoCv(): TwoCvState[] {
  const out: TwoCvState[] = [init("two-cv")];
  const step = (fn: (s: TwoCvState) => void) => {
    const next = clone(out[out.length - 1]);
    next.bufTouch = null;
    fn(next);
    out.push(next);
  };

  // 1: C1 과 C2 가 빈 버퍼 보고 not_empty 에 잠듦
  step((s) => {
    s.place.C1 = "notEmpty";
    s.place.C2 = "notEmpty";
    s.notEmptyQueue = ["C1", "C2"];
    s.active = ["C1", "C2"];
  });
  // 2: P 가 A 를 넣고 signal(not_empty) -> C1 깨움
  step((s) => {
    s.owner = "P";
    s.place.P = "room";
    s.buf = "A";
    s.bufTouch = "put";
    s.notEmptyQueue = ["C2"];
    s.place.C1 = "ready";
    s.active = ["P", "C1"];
  });
  // 3: P 가 두 번째 값을 넣으려다 가득 차서 not_full 에 잠듦
  step((s) => {
    s.owner = null;
    s.place.P = "notFull";
    s.notFullQueue = ["P"];
    s.active = ["P"];
  });
  // 4: C1 이 A 를 꺼내고 signal(not_full) -> 반드시 P 가 깨어남! (C2 는 not_empty 에 그대로)
  step((s) => {
    s.owner = "C1";
    s.place.C1 = "room";
    s.buf = null;
    s.bufTouch = "take";
    s.notFullQueue = [];
    s.place.P = "ready";
    s.active = ["C1", "P"];
  });
  // 5: C1 이 빈 버퍼 보고 not_empty 에 잠들고, P 가 B 를 넣고 signal(not_empty) -> C2 깨움
  step((s) => {
    s.owner = "P";
    s.place.P = "room";
    s.place.C1 = "notEmpty";
    s.buf = "B";
    s.bufTouch = "put";
    s.notEmptyQueue = ["C1"];
    s.place.C2 = "ready";
    s.active = ["P", "C2"];
  });
  // 6: C2 가 B 를 꺼내고 signal(not_full). 헛깨어남 없이 계속 진행
  step((s) => {
    s.owner = "C2";
    s.place.C2 = "room";
    s.place.P = "ready";
    s.buf = null;
    s.bufTouch = "take";
    s.active = ["C2"];
  });
  // 7: 정리
  step((s) => {
    s.owner = null;
    s.place.C2 = "ready";
    s.active = [];
    s.summary = true;
  });
  return out;
}

export function runBroadcast(): TwoCvState[] {
  const start = init("broadcast");
  // 멈추기 직전 상태에서 시작: buf=[A], C1 실행 준비, cv=[C2, P]
  start.buf = "A";
  start.place = { P: "cv", C1: "ready", C2: "cv" };
  start.cvQueue = ["C2", "P"];
  const out: TwoCvState[] = [start];
  const step = (fn: (s: TwoCvState) => void) => {
    const next = clone(out[out.length - 1]);
    next.bufTouch = null;
    fn(next);
    out.push(next);
  };

  // 1: C1 이 A 를 꺼내고 broadcast(cv) -> C2 와 P 모두 깨어남!
  step((s) => {
    s.owner = "C1";
    s.place.C1 = "room";
    s.buf = null;
    s.bufTouch = "take";
    s.cvQueue = [];
    s.place.C2 = "ready";
    s.place.P = "ready";
    s.active = ["C1", "C2", "P"];
  });
  // 2: C1 이 잠금을 놓자 C2 가 먼저 m 을 얻지만 빈 버퍼 -> 헛깨어남! 다시 cv 로
  step((s) => {
    s.owner = null;
    s.place.C1 = "ready";
    s.place.C2 = "cv";
    s.cvQueue = ["C2"];
    s.wastedWakeups = 1;
    s.active = ["C2"];
  });
  // 3: 이어서 P 가 m 을 얻어 B 를 넣고 broadcast(cv) -> C2 깨어남
  step((s) => {
    s.owner = "P";
    s.place.P = "room";
    s.buf = "B";
    s.bufTouch = "put";
    s.cvQueue = [];
    s.place.C2 = "ready";
    s.active = ["P", "C2"];
  });
  // 4: C2 가 B 를 꺼냄. 멈추지는 않지만 매번 필요 없는 스레드까지 깨움
  step((s) => {
    s.owner = "C2";
    s.place.C2 = "room";
    s.place.P = "ready";
    s.buf = null;
    s.bufTouch = "take";
    s.active = ["C2"];
  });
  // 5: 정리
  step((s) => {
    s.owner = null;
    s.place.C2 = "ready";
    s.active = [];
    s.summary = true;
  });
  return out;
}

export const describe = (s: TwoCvState): string =>
  `mode ${s.mode} | owner ${s.owner ?? "-"} | buf ${s.buf ?? "-"} | cv [${s.cvQueue.join(",")}] nf [${s.notFullQueue.join(",")}] ne [${s.notEmptyQueue.join(",")}] | wasted ${s.wastedWakeups}${s.allAsleep ? " | all-asleep" : ""}${s.summary ? " | summary" : ""}`;

export function scenarios(locale: Locale): Scenario<TwoCvState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const s1 = runOneCv();
  const c1 = [
    say(
      "한 칸짜리 버퍼에 조건 변수 cv 하나뿐입니다. 생산자 P 와 소비자 C1, C2 가 씁니다.",
      "A one-slot buffer shares a single condition variable cv across P, C1 and C2.",
    ),
    say("C1 이 빈 버퍼를 보고 cv 에서 잠듭니다.", "C1 sees the empty buffer and sleeps in cv."),
    say(
      "C2 도 빈 버퍼를 보고 cv 에서 C1 뒤에 잠듭니다.",
      "C2 also sees the empty buffer and sleeps behind C1 in cv.",
    ),
    say(
      "P 가 A 를 넣고 signal(cv) 로 C1 을 깨웁니다.",
      "P puts A in the buffer and calls signal(cv), waking C1.",
    ),
    say(
      "P 가 다음 값을 넣으려다 가득 찬 버퍼를 보고 cv 에 잠듭니다. 줄은 [C2, P] 입니다.",
      "P tries a second item, sees the buffer is full, and sleeps in cv behind C2.",
    ),
    say(
      "C1 이 A 를 꺼내고 signal(cv) 를 부릅니다. 같은 줄 앞쪽의 C2 가 깨어납니다.",
      "C1 takes A and calls signal(cv), waking C2 instead of P from the shared queue.",
    ),
    say(
      "C1 은 다음 값을 기다리려 빈 버퍼를 보고 cv 에서 잠듭니다.",
      "C1 loops for another item, sees the buffer is empty, and sleeps in cv.",
    ),
    say(
      "깨어난 C2 도 빈 버퍼를 보고 도로 cv 에서 잠듭니다. 셋 모두 잠들어 멈췄습니다.",
      "Woken C2 sees the empty buffer and sleeps again. All three threads are now asleep.",
    ),
    say(
      "한 대기열에 섞여 자면 소비자가 다른 소비자를 깨워 모두 잠들 수 있습니다.",
      "In one shared queue a consumer can wake another consumer and leave everyone asleep.",
    ),
  ];

  const s2 = runTwoCv();
  const c2 = [
    say(
      "대기열을 둘로 나눕니다. 생산자는 not_full 에서, 소비자는 not_empty 에서 잡니다.",
      "Split into two queues: producers sleep in not_full, consumers sleep in not_empty.",
    ),
    say(
      "C1 과 C2 가 빈 버퍼를 보고 not_empty 에서 잠듭니다.",
      "C1 and C2 see the empty buffer and sleep in not_empty.",
    ),
    say(
      "P 가 A 를 넣고 signal(not_empty) 를 부릅니다. 소비자 C1 이 깨어납니다.",
      "P puts A and calls signal(not_empty), waking consumer C1.",
    ),
    say(
      "P 가 다음 값을 넣으려다 가득 차서 not_full 에서 잠듭니다.",
      "P tries another item, sees it is full, and sleeps in not_full.",
    ),
    say(
      "C1 이 A 를 꺼내고 signal(not_full) 을 부릅니다. 생산자 P 만 정확히 깨어납니다.",
      "C1 takes A and calls signal(not_full). Only producer P wakes up; C2 stays asleep.",
    ),
    say(
      "P 가 B 를 넣고 signal(not_empty) 로 C2 를 깨웁니다.",
      "P puts B and calls signal(not_empty) to wake C2.",
    ),
    say(
      "C2 가 B 를 꺼냅니다. 헛깨어남 없이 생산자와 소비자가 번갈아 나아갑니다.",
      "C2 takes B. Producers and consumers keep flowing with zero wasted wakeups.",
    ),
    say(
      "조건 변수 둘을 쓰면 소비자는 생산자만, 생산자는 소비자만 깨웁니다.",
      "With two condition variables, consumers wake only producers and vice versa.",
    ),
  ];

  const s3 = runBroadcast();
  const c3 = [
    say(
      "조건 변수 하나에서 멈추기 직전 모습입니다. cv 줄에 C2 와 P 가 함께 잡니다.",
      "Starting right before the stall on one cv: both C2 and P sleep in cv.",
    ),
    say(
      "C1 이 A 를 꺼내고 signal 대신 broadcast(cv) 로 C2 와 P 를 모두 깨웁니다.",
      "C1 takes A and calls broadcast(cv), waking both C2 and P at once.",
    ),
    say(
      "C2 가 먼저 확인하지만 빈 버퍼라 도로 잠듭니다. 헛깨어남이 한 번 생겼습니다.",
      "C2 checks first, sees the empty buffer, and sleeps again: one wasted wakeup.",
    ),
    say(
      "함께 깨어난 P 도 차례를 얻어 B 를 넣고 broadcast(cv) 를 부릅니다.",
      "P was also woken, so it puts B and calls broadcast(cv).",
    ),
    say(
      "C2 가 B 를 꺼내며 진행이 이어집니다. 모두 깨워 멈춤은 막았습니다.",
      "C2 takes B and progress continues. Waking everyone prevents the stall.",
    ),
    say(
      "broadcast 는 안전하지만 깨어날 필요 없는 스레드까지 깨우는 대가가 따릅니다.",
      "broadcast is safe (a covering condition), but pays for waking threads needlessly.",
    ),
  ];

  const toFrames = (states: TwoCvState[], captions: string[]): Frame<TwoCvState>[] =>
    states.map((state, i) => ({ state, caption: captions[i] }));

  return [
    { label: say("조건 변수 하나", "One CV + signal"), frames: toFrames(s1, c1) },
    { label: say("조건 변수 둘", "Two CVs + signal"), frames: toFrames(s2, c2) },
    { label: say("모두 깨우기", "Broadcast all"), frames: toFrames(s3, c3) },
  ];
}
